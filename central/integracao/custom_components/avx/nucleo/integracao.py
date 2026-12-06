"""O caminho de cada pedido do App AVX (docs/fluxo/integracao.md, seção 3; o contrato é o app/js/central.js).

Cada pedido chega com a chave da entrada do celular. A Integracao confere a chave e o papel, faz o pedido à casa do
Home Assistant (nucleo/casa.py) ou ao que ela guarda (nucleo/armazem.py) e responde { ok: True } ou
{ ok: False, motivo }, como o contrato. Os motivos são frases que o App AVX mostra à pessoa.

Os pedidos que chegam do servidor da AVX pelo túnel (a mensalidade, os códigos do administrador, o fim do acesso do
instalador, o entregar a casa e o papel de uma chave) são métodos à parte, que a camada da porta só chama
para o servidor (porta.py).
"""

import asyncio
import inspect
import logging
import math
import re
import secrets
import unicodedata
from copy import deepcopy

from . import regras
from .entrada import Entradas, Sessao, so_digitos
from .mordomo import Mordomo
from .papeis import (INSTALADOR, LIMITES, MORADOR, PODE, PODE_AJUSTE, PODE_DE_FORA, TITULAR, pode,
                     pode_mudar_cena)

COMANDOS = ("ligado", "aberta", "brilho", "temperatura")
AINDA_NAO = "Isso ainda não está ligado nesta Central."
INCOMPLETO = "O pedido veio incompleto."
NOME_MAX = 60                     # um nome de cena, de ambiente ou de aparelho
_LOGGER = logging.getLogger(__name__)
APP = "https://app.avxautomacao.com.br"   # o endereço do App AVX (DEC-137)
CODIGO_CENTRAL = re.compile(r"^AVX-[0-9]{4,6}$")   # o código da Central (DEC-132): "AVX-" e os algarismos


def link_de_entrada(tipo, central, codigo):
    """O link da mensagem (DEC-198, DEC-201): o tipo, o código da Central e o código de entrada depois do "#", que o
    navegador não manda a nenhum servidor. Sem o código da Central (só na bancada), não há link."""
    if not CODIGO_CENTRAL.match(central or ""):
        return ""
    return f"{APP}/#/entrar/{tipo}/{central}/{codigo}"


def _nao(motivo, **mais):
    return {"ok": False, "motivo": motivo, **mais}


def _sim(**mais):
    return {"ok": True, **mais}


def _comando_valido(comando):
    """{ ligado } | { aberta } com sim ou não; { brilho } de 0 a 100; { temperatura } com um número."""
    if not isinstance(comando, dict) or not comando:
        return False
    for k, v in comando.items():
        if k in ("ligado", "aberta"):
            if not isinstance(v, bool):
                return False
        elif k == "brilho":
            if isinstance(v, bool) or not isinstance(v, int) or not 0 <= v <= 100:
                return False
        elif k == "temperatura":
            if isinstance(v, bool) or not isinstance(v, (int, float)) or not math.isfinite(v) or not 5 <= v <= 40:
                return False
        else:
            return False
    return True


def _nome(valor):
    """Um nome escrito pela pessoa: texto, sem espaço nas pontas, até NOME_MAX letras; "" quando não serve."""
    nome = valor.strip() if isinstance(valor, str) else ""
    return nome if len(nome) <= NOME_MAX else ""


def _id_de(nome):
    base = unicodedata.normalize("NFD", nome.lower())
    base = re.sub(r"[^a-z0-9]+", "-", base.encode("ascii", "ignore").decode()).strip("-")
    return base or "cena"


class Integracao:
    @property
    def internet(self):
        return self._internet

    @internet.setter
    def internet(self, ligada):
        """O servidor avisa; a Central guarda desde quando está sem, para o titular ver em J7."""
        if self._internet and not ligada:
            self.sem_internet_desde = self.relogio.agora()
        elif ligada:
            self.sem_internet_desde = None
        self._internet = ligada

    def __init__(self, casa, armazem, relogio, nome_casa="", nome_mordomo="", codigo_central=""):
        self.casa = casa
        self.codigo_central = codigo_central   # o código desta Central, para o link da mensagem (DEC-201)
        self.armazem = armazem
        self.relogio = relogio
        self.entradas = Entradas(armazem, relogio)
        self.nome_casa = nome_casa
        self.nome_mordomo = nome_mordomo
        self.mensalidade = False      # o que o servidor avisou por último (DEC-011); sem aviso, sem mensalidade
        self._internet = True         # se a Central alcança o servidor
        self.sem_internet_desde = None
        self._ouvintes = []
        self._pedidos = {
            "estado": self._estado, "aparelho": self._aparelho, "ligarCena": self._ligar_cena,
            "salvarCena": self._salvar_cena, "apagarCena": self._apagar_cena, "favorita": self._favorita,
            "sozinha": self._sozinha, "porta": self._porta, "alarme": self._alarme, "sirene": self._sirene,
            "testar": self._testar, "renomear": self._renomear, "ajustar": self._ajustar,
            "desfazer": self._desfazer, "pedir": self._pedir, "responderMordomo": self._responder_mordomo,
            "consentirMordomo": self._consentir_mordomo, "apagarConversa": self._apagar_conversa,
            "pedirFoto": self._pedir_foto,
        }
        self.mordomo = Mordomo(self)  # sem a chave da casa (DEC-146), o cérebro fica vazio e o mordomo não atende

    # A entrada e o pedido
    async def entrar(self, celular, codigo, via="casa"):
        """A entrada do celular. Pelo portão (via "fora"), só com a mensalidade e só para os adultos (DEC-032)."""
        if via != "fora":
            return await self.entradas.entrar(celular, codigo)
        if not self.mensalidade:
            return _nao("O acesso de fora precisa da mensalidade. Entre de dentro de casa.", por="mensalidade")

        def aceitar(pessoa):
            if pessoa.get("papel") not in PODE_DE_FORA:
                return "Esta entrada é feita dentro de casa, na rede da casa."
            return None
        return await self.entradas.entrar(celular, codigo, aceitar)

    def pode_ouvir(self, papel, via):
        """Quem ouve a casa pela porta continua podendo? De fora, só os adultos, com a mensalidade."""
        return bool(papel) and (via != "fora" or (papel in PODE_DE_FORA and self.mensalidade))

    async def pedido(self, chave, metodo, args=(), via="casa"):
        """Um pedido do contrato. via: "casa" (direto, pela rede da casa) ou "fora" (pelo portão)."""
        sessao = await self.entradas.conferir(chave)
        if not sessao:
            return _nao("Entre de novo com o seu celular.", entrar=True)
        if not isinstance(metodo, str) or metodo not in PODE:
            return _nao("Esse pedido não existe.")
        if via == "fora":
            if sessao.papel not in PODE_DE_FORA:
                return _nao("O acesso de fora é só dos adultos da casa.", por="fora")
            if not self.mensalidade:
                if metodo == "estado":
                    return self._estado_de_fora(sessao)
                return _nao("O acesso de fora precisa da mensalidade.", por="fora")
            # "fora": a entrada continua valendo; o App AVX tenta o caminho de dentro de casa (DEC-201)
        if not pode(sessao.papel, metodo):
            return _nao("Isso não é liberado para você nesta casa.")
        fazer = self._pedidos.get(metodo)
        if not fazer:
            return _nao(AINDA_NAO)
        if not isinstance(args, (list, tuple)):
            return _nao(INCOMPLETO)
        if metodo == "estado":
            return await fazer(sessao, via)
        try:
            inspect.signature(fazer).bind(sessao, *args)
        except TypeError:
            return _nao(INCOMPLETO)
        # Cada pedido confere os tipos do que recebe; esta rede só segura o que escapar, sem derrubar a integração.
        try:
            return await fazer(sessao, *args)
        except (TypeError, AttributeError, KeyError, ValueError):
            _LOGGER.warning("Um pedido %s com dados estranhos foi recusado.", metodo)
            return _nao(INCOMPLETO)

    # O que vem do servidor pelo túnel
    async def papel_da_chave(self, chave):
        """O papel de uma chave, para o servidor, sem guardar nada. O portão não pergunta: ele só repassa, e a Central confere (DEC-204)."""
        sessao = await self.entradas.conferir(chave)
        return sessao.papel if sessao else None

    async def gerar_codigo(self, tipo, celular, nome, papel):
        """O código de entrega gerado pelo administrador (DEC-111) ou o do instalador (DEC-195)."""
        return await self.entradas.gerar_codigo(tipo, celular, {"id": secrets.token_hex(8), "nome": nome,
                                                                "papel": papel})

    async def fechar_instalador(self):
        await self.entradas.fechar_instalador()
        self.mudou()

    async def entregar_casa(self):
        """O entregar a casa (J8), feito pelo administrador (DEC-029): saem as pessoas, as entradas, as cenas da
        família e do mordomo e as favoritas. As cenas de entrega, no Home Assistant, ficam."""
        await self.armazem.apagar_tudo()
        self.mudou()

    # Ouvir a casa
    def ouvir(self, fn):
        self._ouvintes.append(fn)
        return lambda: self._ouvintes.remove(fn) if fn in self._ouvintes else None

    def mudou(self):
        for fn in list(self._ouvintes):
            fn()

    def nova_fila(self):
        """Uma fila para quem ouve a casa pela porta: guarda no máximo um "mudou" pendente."""
        fila = asyncio.Queue(maxsize=1)

        def avisar():
            if fila.empty():
                fila.put_nowait(True)
        fila.avisar = avisar
        self._ouvintes.append(avisar)
        return fila

    def largar_fila(self, fila):
        if fila.avisar in self._ouvintes:
            self._ouvintes.remove(fila.avisar)

    @staticmethod
    def pode_de_fora(papel):
        return papel in PODE_DE_FORA

    # O que a pessoa vê
    async def _todas_as_cenas(self):
        entrega = [{**c, "origem": "entrega"} for c in await self.casa.cenas_entrega()]
        return entrega + await self.armazem.todas_as_cenas()

    @staticmethod
    def _onde(cena, ambientes):
        """Os ambientes que a cena toca, e o "onde" dela em palavras."""
        ids = {e["id"] for e in cena.get("estados", [])}
        tocados = [a for a in ambientes if any(x["id"] in ids for x in a["aparelhos"])
                   or (a.get("clima") or {}).get("id") in ids]
        if not tocados or len(tocados) >= 3:
            return [a["id"] for a in tocados], "A casa toda"
        nomes = [a["nome"] if i == 0 else a["nome"].lower() for i, a in enumerate(tocados)]
        return [a["id"] for a in tocados], " e ".join(nomes)

    @staticmethod
    def _aparelhos(ambientes):
        tudo = {}
        for a in ambientes:
            for x in a["aparelhos"]:
                tudo[x["id"]] = {**x, "ambiente": a["id"]}
            if a.get("clima"):
                tudo[a["clima"]["id"]] = {"responde": True, **a["clima"], "nome": "Clima", "tipo": "clima",
                                          "ambiente": a["id"]}
        return tudo

    def _visivel(self, sessao, ambientes_da_cena):
        liberados = sessao.ambientes()
        return liberados is None or (bool(ambientes_da_cena) and set(ambientes_da_cena) <= liberados)

    async def _cenas_visiveis(self, sessao, ambientes):
        aparelhos = self._aparelhos(ambientes)
        visiveis = []
        for c in await self._todas_as_cenas():
            ids, onde = self._onde(c, ambientes)
            if not self._visivel(sessao, ids):
                continue
            estados = [{**e, "nome": aparelhos[e["id"]]["nome"], "tipo": aparelhos[e["id"]]["tipo"],
                        "artigo": aparelhos[e["id"]].get("artigo", "o")}
                       for e in c.get("estados", []) if e["id"] in aparelhos]
            visiveis.append({**c, "onde": onde, "ambientes": ids, "estados": estados,
                             "ligada": bool(c.get("ligada"))})
        return visiveis

    def _seguranca(self, sessao, seg, foto):
        if sessao.papel == LIMITES:
            liberados = sessao.ambientes()
            return {"fotoAutorizada": foto, "portas": [], "alarme": None, "sirene": None,
                    "cameras": [c for c in seg.get("cameras", []) if c.get("ambiente") in liberados],
                    "sensores": [x for x in seg.get("sensores", []) if x.get("estado") == "disparado"]}
        if sessao.papel == INSTALADOR:
            return {"portas": seg.get("portas", []), "alarme": seg.get("alarme"), "testes": seg.get("testes", {}),
                    "cameras": [], "sensores": [], "sirene": None}
        return {**seg, "fotoAutorizada": foto}

    async def _mordomo(self, sessao, consentiu):
        if sessao.papel == INSTALADOR:
            return None                                                    # DEC-034
        return await self.mordomo.para_app(sessao, consentiu)

    async def _agiu(self, sessao):
        """A casa agiu (DEC-044): o titular e o morador veem, sem quem pediu; o com limites e o instalador, não."""
        if sessao.papel not in (TITULAR, MORADOR):
            return []
        return [{"id": a["id"], "quando": a["quando"].isoformat(), "oque": a["oque"], "porque": a["porque"],
                 "quem": a["quem"], "desfeito": a["desfeito"]} for a in await self.armazem.agiu_recente(30)]

    def _estado_de_fora(self, sessao):
        """De fora, sem a mensalidade (DEC-011): só o nome da casa e da pessoa, para o App AVX dizer o porquê; nada da
        casa. O "por" faz o App AVX tentar antes o caminho de dentro de casa (DEC-201)."""
        return {"ok": True, "por": "fora", "estado": {
            "casa": {"nome": self.nome_casa},
            "pessoa": {"nome": sessao.pessoa.get("nome", ""), "papel": sessao.papel},
            "rede": "fora", "mensalidade": False,
            "avisos": [], "silencio": [], "agiu": [], "favoritas": [], "favoritasDaCasa": True, "favoritasDaPessoa": [],
            "ambientes": [], "cenas": [],
            "seguranca": {"portas": [], "alarme": None, "cameras": [], "sensores": [], "sirene": None,
                          "fotoAutorizada": False},
            "ajustes": self._ajustes_vazios(sessao, "sem"),
            "mordomo": None,
        }}

    async def _estado(self, sessao, via="casa"):
        todos = deepcopy(await self.casa.ambientes())
        liberados = sessao.ambientes()
        ambientes = [a for a in todos if liberados is None or a["id"] in liberados]
        cenas = await self._cenas_visiveis(sessao, todos)
        for a in ambientes:
            a["cenas"] = [c["id"] for c in cenas if a["id"] in c["ambientes"]]
        minhas = await self.armazem.favoritas_de(sessao.id)
        favoritas = [c for i in minhas for c in cenas if c["id"] == i]
        da_casa = not favoritas
        if da_casa:
            favoritas = [c for c in cenas if c["origem"] == "entrega" and c["onde"] == "A casa toda"][:2]
        # A foto da câmera e o mordomo pedem o consentimento do mordomo (DEC-035, DEC-166); o da criança, o
        # responsável dá por ela (DEC-167)
        consentiu = (await self._consentimentos(sessao.id))["mordomo"]
        pessoa = {"nome": sessao.pessoa.get("nome", ""), "papel": sessao.papel}
        if sessao.pessoa.get("quarto"):
            pessoa["quarto"] = sessao.pessoa["quarto"]
        return _sim(estado={
            "casa": {"nome": self.nome_casa},
            "pessoa": pessoa,
            "rede": "fora" if via == "fora" else ("casa" if self.internet else "sem-internet"),
            "mensalidade": self.mensalidade,
            "avisos": [], "silencio": [], "agiu": await self._agiu(sessao),
            "favoritas": favoritas, "favoritasDaCasa": da_casa, "favoritasDaPessoa": minhas,
            "ambientes": ambientes, "cenas": cenas,
            "seguranca": self._seguranca(sessao, await self.casa.seguranca(), consentiu),
            "ajustes": await self._ajustes(sessao),
            "mordomo": await self._mordomo(sessao, consentiu),
        })

    # Os ajustes que o estado leva (J a J11, o contrato em app/js/central.js)
    def _ajustes_vazios(self, sessao, mensalidade):
        """O formato inteiro, com cada assunto vazio: o App AVX mostra os assuntos sem quebrar, e o _ajustes preenche
        o que cada papel vê."""
        aj = {"eu": sessao.id, "mensalidade": mensalidade, "mordomo": self.nome_mordomo,
              # os sinais técnicos vão só ao titular e ao instalador (J7); sem a medida, null
              "central": {"codigo": self.codigo_central, "internet": self.internet, "ligadaHa": None,
                          "espaco": None, "espacoFolga": None, "temperatura": None, "temperaturaNormal": None,
                          "versao": None, "semInternetDesde": None},
              "avisos": {"silencio": list(regras.SILENCIO)}, "consentimentos": {}, "lembra": []}
        if sessao.papel == LIMITES:
            aj["quemAutorizou"] = None
        elif sessao.papel == INSTALADOR:
            aj.update(regras=[], montar=[], catalogo=[], cameras=[], sensores=[])
        else:
            aj.update(pessoas=[], convites=[], regras=[], entrega=None)
        return aj

    async def _ajustes(self, sessao):
        aj = self._ajustes_vazios(sessao, "ativa" if self.mensalidade else "sem")
        if sessao.papel in (TITULAR, INSTALADOR):
            # J7: o resumo do titular e os sinais do instalador, até a entrega (DEC-034, DEC-212)
            aj["central"].update(await self.casa.sinais())
            if self.sem_internet_desde:
                aj["central"]["semInternetDesde"] = self.sem_internet_desde.isoformat()
        if sessao.papel != INSTALADOR:
            aj["avisos"] = await self._avisos(sessao)
            # J4: os da própria pessoa; a criança só vê, e vê quem é o responsável que autoriza (DEC-072, DEC-167)
            aj["consentimentos"] = await self._consentimentos(sessao.id)
            # J10: a própria lista; a criança só vê a dela (DEC-087)
            aj["lembra"] = await self._lembra(sessao.id)
        if sessao.papel == LIMITES:
            resp = await self.armazem.pessoa(sessao.pessoa.get("responsavel"))
            aj["quemAutorizou"] = (resp.get("nome") or None) if resp else None
        if sessao.papel in (TITULAR, MORADOR, INSTALADOR):
            # J2: as regras da instalação, que o titular liga e desliga e o morador lê (DEC-046); o instalador vê as
            # que monta, no Home Assistant
            aj["regras"] = await self.casa.regras()
        if sessao.papel not in (TITULAR, MORADOR):
            return aj
        # J1: as pessoas (sem o instalador, que é da instalação) e os convites pendentes, cada um com o prazo; o
        # titular vê todos, e o morador, os que ele mandou (DEC-024, DEC-096)
        todas = [p for p in await self.armazem.todas_as_pessoas() if p["papel"] != INSTALADOR]
        nomes = {p["id"]: p.get("nome", "") for p in todas}
        ordem = {TITULAR: 0, MORADOR: 1, LIMITES: 2}
        aj["pessoas"] = [await self._pessoa_para_app(sessao, p)
                         for p in sorted(todas, key=lambda p: (ordem[p["papel"]], p.get("nome", "")))]
        convites = []
        for c in await self.armazem.codigos_do_tipo("convite"):
            por = c["pessoa"].get("convidado_por")
            if sessao.papel == MORADOR and por != sessao.id:
                continue
            convites.append({"id": c["pessoa"]["id"], "final": c["celular"][-2:], "papel": c["pessoa"]["papel"],
                             "por": por, "porNome": nomes.get(por, ""), "vence": c["vence"].isoformat()})
        aj["convites"] = convites
        return aj

    async def _avisos(self, sessao):
        """As preferências de avisos da pessoa (J3), com as de começo no que ela ainda não mudou."""
        guardadas = await self.armazem.avisos_de(sessao.id) or {}
        av = {"silencio": list(guardadas.get("silencio") or regras.SILENCIO)}
        for tipo in regras.AVISOS_DO_PAPEL.get(sessao.papel, ()):
            canais = guardadas.get(tipo) or {}
            av[tipo] = {c: bool(canais.get(c, c == "app")) for c in regras.CANAIS}
        if sessao.papel == TITULAR:
            av["lembrete"] = bool(guardadas.get("lembrete", True))
        return av

    async def _retirar_todos(self, pessoa):
        """Retira os consentimentos dados de uma pessoa, guardando quando: ao trocar o papel dela (o adulto que virou
        "com limites" e a criança que virou adulta dão de novo, cada um pelo caminho certo) e ao a criança ficar sem o
        responsável que deu (DEC-167, DEC-173). O registro do último "dar" fica."""
        agora = self.relogio.agora()
        for qual, reg in (await self.armazem.consentimentos_de(pessoa)).items():
            if reg.get("dado"):
                await self.armazem.gravar_consentimento(pessoa, qual, {**reg, "dado": False, "retirado_em": agora})

    async def _consentimentos(self, pessoa):
        """Dado ou não, por finalidade (J4); sem registro, não dado."""
        guardados = await self.armazem.consentimentos_de(pessoa)
        return {f: bool((guardados.get(f) or {}).get("dado")) for f in regras.FINALIDADES}

    async def _lembra(self, pessoa):
        return [{"id": x["id"], "texto": x["texto"], "quando": x["quando"].isoformat()}
                for x in await self.armazem.lembrancas_de(pessoa)]

    async def _pessoa_para_app(self, sessao, p):
        """Só o que a tela de Pessoas mostra: nunca o celular (DEC-034). Da criança, os ambientes; quem é o
        responsável e os consentimentos, só ao titular e ao responsável (DEC-072, DEC-167); o que o mordomo lembra,
        só ao titular (DEC-087). Dos adultos, só se deram a localização, que a regra de chegar e sair mostra
        (DEC-059)."""
        x = {"id": p["id"], "nome": p.get("nome", ""), "papel": p["papel"]}
        cons = await self._consentimentos(p["id"])
        if p["papel"] == LIMITES:
            x["ambientes"] = list(p.get("ambientes") or [])
            # Os consentimentos da criança, só ao titular e ao responsável marcado (DEC-167)
            if sessao.papel == TITULAR or p.get("responsavel") == sessao.id:
                x["responsavel"] = p.get("responsavel")
                x["consentimentos"] = cons
            if sessao.papel == TITULAR:
                x["lembra"] = await self._lembra(p["id"])
        else:
            x["localizacao"] = cons["localizacao"]
        return x

    async def _convite(self, sessao, id_):
        """O código do convite pendente daquela pessoa convidada, ou None."""
        if not isinstance(id_, str):
            return None
        for c in await self.armazem.codigos_do_tipo("convite"):
            if c["pessoa"].get("id") == id_:
                return c
        return None

    def _mensagem_de_convite(self, sessao, codigo):
        quem = sessao.pessoa.get("nome") or "Alguém da casa"
        link = link_de_entrada("convite", self.codigo_central, codigo)
        if not link:
            return _sim(codigo=codigo, texto=f"{quem} convidou você para a casa no App AVX. O código vale 7 dias: "
                                             f"{codigo}")
        # O link leva a casa e o código; a pessoa só escreve o celular (DEC-198)
        return _sim(codigo=codigo, link=link,
                    texto=f"{quem} convidou você para a casa no App AVX. Abra o link e escreva o seu celular. O "
                          f"código ({codigo}) vale 7 dias: {link}")

    # Os aparelhos
    async def _aparelho(self, sessao, id_, comando):
        todos = await self.casa.ambientes()
        ap = self._aparelhos(todos).get(id_) if isinstance(id_, str) else None
        liberados = sessao.ambientes()
        if not ap or (liberados is not None and ap["ambiente"] not in liberados):
            return _nao("Esse aparelho não está aqui.")
        if not _comando_valido(comando):
            return _nao(INCOMPLETO)
        if not await self.casa.comandar(id_, comando):
            return _nao(f"{ap['nome']} não respondeu.")
        self.mudou()
        return _sim()

    async def _renomear(self, sessao, id_, nome):
        nome = _nome(nome)
        if not nome or not isinstance(id_, str):
            return _nao("Escreva um nome, com até 60 letras.")
        if not await self.casa.renomear(id_, nome):
            return _nao("Esse nome não pôde ser trocado agora. Tente de novo.")
        self.mudou()
        return _sim()

    # As cenas
    async def _achar_cena(self, id_):
        return next((c for c in await self._todas_as_cenas() if c["id"] == id_), None)

    async def _ligar_cena(self, sessao, id_, opcoes=None):
        if opcoes is not None and not isinstance(opcoes, dict):
            return _nao(INCOMPLETO)
        todos = await self.casa.ambientes()
        cena = next((c for c in await self._cenas_visiveis(sessao, todos) if c["id"] == id_), None)
        if not cena:
            return _nao("Essa cena não existe mais.")
        falhou = []
        for e in cena["estados"]:
            comando = {k: v for k, v in e.items() if k in COMANDOS}
            if comando and not await self.casa.comandar(e["id"], comando):
                falhou.append(e)
        # A porta e o alarme só com o sim de quem liga, e só para os adultos (DEC-094, DEC-026)
        porta = cena.get("porta") or {}
        quer_porta = isinstance(opcoes, dict) and opcoes.get("porta") is True
        if quer_porta and porta and sessao.papel in (TITULAR, MORADOR):
            if porta.get("trancar"):
                for p in (await self.casa.seguranca()).get("portas", []):
                    if not await self.casa.porta(p["id"], True):
                        falhou.append({"nome": p["nome"], "artigo": "a"})
            if porta.get("armar") and not await self.casa.alarme(True):
                falhou.append({"nome": "Alarme", "artigo": "o"})
        if cena["origem"] != "entrega":
            guardada = next(c for c in await self.armazem.todas_as_cenas() if c["id"] == id_)
            await self.armazem.gravar_cena({**guardada, "ligada": True})
        self.mudou()
        if falhou:
            x = falhou[0]
            return _nao(f"A cena {cena['nome']} ligou, mas {x.get('artigo', 'o')} {x['nome'].lower()} não respondeu.",
                        parcial=True)
        return _sim()

    async def _salvar_cena(self, sessao, cena):
        if not isinstance(cena, dict) or not isinstance(cena.get("porta"), (dict, type(None))):
            return _nao(INCOMPLETO)
        nome = _nome(cena.get("nome"))
        if not nome:
            return _nao("Escreva um nome, com até 60 letras.")
        aparelhos = self._aparelhos(await self.casa.ambientes())
        estados = []
        for e in cena.get("estados") or []:
            if not isinstance(e, dict) or not isinstance(e.get("id"), str) or e["id"] not in aparelhos:
                return _nao("Um dos aparelhos da cena não está mais aqui.")
            comando = {k: v for k, v in e.items() if k in COMANDOS}
            if not comando:
                return _nao("Escolha o que cada aparelho faz na cena.")
            if not _comando_valido(comando):
                return _nao(INCOMPLETO)
            estados.append({"id": e["id"], **comando})
        if not estados:
            return _nao("Escolha pelo menos um aparelho.")
        if cena.get("id") is not None and not isinstance(cena.get("id"), str):
            return _nao(INCOMPLETO)
        existente = await self._achar_cena(cena["id"]) if cena.get("id") else None
        if cena.get("id") and (not existente or not pode_mudar_cena(sessao.papel, existente["origem"])):
            return _nao("Essa cena não pode ser mudada por você.")
        origem = existente["origem"] if existente else ("entrega" if sessao.papel == INSTALADOR else "familia")
        if existente:
            id_ = existente["id"]
        else:
            base = _id_de(nome)
            usados = {c["id"] for c in await self._todas_as_cenas()}
            id_, n = base, 2
            while id_ in usados:
                id_, n = f"{base}-{n}", n + 1
        nova = {"id": id_, "nome": nome, "estados": estados}
        de_fora = []
        if origem == "entrega":
            guardou = await self.casa.salvar_cena_entrega(nova)
            if guardou is False:
                return _nao("A cena não pôde ser guardada. Confira o que cada aparelho faz na cena e tente de novo.")
            # O aparelho que o Home Assistant não sabe guardar numa cena (o clima que não diz o modo) fica de fora, e a
            # resposta diz qual, para a tela C2 avisar (DEC-198)
            if isinstance(guardou, (list, tuple)):
                de_fora = [i for i in guardou if isinstance(i, str)]
        else:
            nova["origem"] = origem
            nova["dono"] = existente.get("dono") if existente else sessao.pessoa.get("nome", "")
            if existente and existente.get("sozinha"):
                nova["sozinha"] = existente["sozinha"]
            porta = cena.get("porta") if isinstance(cena.get("porta"), dict) else {}
            if origem == "familia" and (porta.get("trancar") or porta.get("armar")):
                nova["porta"] = {"trancar": bool(porta.get("trancar")), "armar": bool(porta.get("armar"))}
            await self.armazem.gravar_cena(nova)
        self.mudou()
        return _sim(id=id_, deFora=de_fora) if de_fora else _sim(id=id_)

    async def _apagar_cena(self, sessao, id_):
        cena = await self._achar_cena(id_)
        if not cena or not pode_mudar_cena(sessao.papel, cena["origem"]):
            return _nao("Essa cena não pode ser apagada por você.")
        if cena["origem"] == "entrega":
            if await self.casa.apagar_cena_entrega(id_) is False:
                return _nao("A cena não pôde ser apagada agora. Tente de novo.")
        else:
            await self.armazem.apagar_cena(id_)
        self.mudou()
        return _sim()

    async def _favorita(self, sessao, id_, sim):
        lista = await self.armazem.favoritas_de(sessao.id)
        if not sim:
            await self.armazem.gravar_favoritas(sessao.id, [x for x in lista if x != id_])
            self.mudou()
            return _sim()
        visiveis = await self._cenas_visiveis(sessao, await self.casa.ambientes())
        if not any(c["id"] == id_ for c in visiveis):
            return _nao("Essa cena não existe mais.")
        if id_ in lista:
            return _sim()
        if len(lista) >= regras.FAVORITAS_MAX:
            return _nao("Você já tem 4 favoritas. Tire uma delas antes de escolher esta.")
        await self.armazem.gravar_favoritas(sessao.id, lista + [id_])
        self.mudou()
        return _sim()

    async def _sozinha(self, sessao, id_, sim):
        cena = next((c for c in await self.armazem.todas_as_cenas() if c["id"] == id_), None)
        if not cena or cena.get("origem") != "mordomo" or not cena.get("sozinha"):
            return _nao("Essa cena não é do mordomo.")
        await self.armazem.gravar_cena({**cena, "sozinha": {**cena["sozinha"], "sim": bool(sim)}})
        self.mudou()
        return _sim()

    # A conversa com o mordomo (M) e "A casa agiu": o núcleo do mordomo está em nucleo/mordomo.py
    async def _pedir(self, sessao, texto, contexto=None):
        return await self.mordomo.pedir(sessao, texto, contexto)

    async def _responder_mordomo(self, sessao, fala_id, valor):
        return await self.mordomo.responder(sessao, fala_id, valor)

    async def _consentir_mordomo(self, sessao):
        """O primeiro sim ao mordomo, da própria pessoa (DEC-166); o da criança é o responsável que dá (DEC-167)."""
        if sessao.papel == LIMITES:
            return _nao("Quem autoriza por você é o seu responsável.")
        return await self._ajustar(sessao, "consentimento", {"qual": "mordomo", "dar": True})

    async def whatsapp(self, celular, texto="", voz=None):
        """Uma mensagem do WhatsApp, que o n8n recebe da Evolution da AVX e repassa pelo caminho do servidor (DEC-219).

        Só atende o titular e o morador adulto que deram o consentimento das mensagens e o do mordomo (DEC-039, DEC-166);
        o número desconhecido, a criança e quem não consentiu voltam como "conhecido: False", e o n8n responde a frase
        neutra, sem nada da casa (DEC-028). Pelo WhatsApp, ele nunca mexe na porta nem no alarme (DEC-018): as
        ferramentas do canal já deixam isso de fora. O "sim" e o "não" vêm por texto. O celular não vai à OpenAI."""
        pessoa = await self._pessoa_do_whatsapp(celular)
        if not pessoa:
            return {"ok": True, "conhecido": False}
        consentiu = await self._consentimentos(pessoa["id"])
        if not (consentiu["mensagens"] and consentiu["mordomo"]):
            return {"ok": True, "conhecido": False}
        sessao = Sessao(pessoa, "whatsapp")
        texto = str(texto or "").strip()
        resposta = SIM_NAO.get(_sem_acento(texto).strip(" .!").lower())
        pendente = self.mordomo._pendente(sessao.id)
        if resposta and pendente and pendente.get("canal") == "whatsapp":
            r = await self.mordomo.responder(sessao, pendente["fala"], resposta, canal="whatsapp")
        else:
            r = await self.mordomo.pedir(sessao, texto, {"voz": voz} if voz else {}, canal="whatsapp")
        if not r.get("ok"):
            return {"ok": True, "conhecido": True, "texto": r.get("motivo") or "Não deu certo. Tente de novo."}
        falas = await self.armazem.falas_de(sessao.id, 1)
        ultima = falas[-1]["texto"] if falas and falas[-1]["quem"] == "mordomo" else "Feito."
        saida = {"ok": True, "conhecido": True, "texto": ultima}
        if r.get("foto"):
            # Pelo WhatsApp, a foto fica na conversa de lá (DEC-035, DEC-052); a Central não guarda
            tipo, dados = r["foto"]["imagem"][5:].split(";base64,", 1)
            saida["foto"] = {"tipo": tipo, "base64": dados}                     # o texto vai como a legenda
        return saida

    async def _pessoa_do_whatsapp(self, celular):
        """O titular ou o morador adulto daquele número. O WhatsApp manda o número com o 55 e, nos números antigos, sem
        o nono dígito: compara o DDD e os 8 últimos. Sem o 55, não é do Brasil (um +1 viraria um DDD de São Paulo)."""
        d = so_digitos(celular)
        if len(d) not in (12, 13) or not d.startswith("55"):                # só número do Brasil, com o 55
            return None
        alvo = _numero_whatsapp(d)
        if not alvo:
            return None
        achados = [p for p in await self.armazem.todas_as_pessoas()
                   if p.get("papel") in (TITULAR, MORADOR) and _numero_whatsapp(p.get("celular")) == alvo]
        return achados[0] if len(achados) == 1 else None

    async def _pedir_foto(self, sessao, id_):
        """A foto de agora, por Segurança › Câmeras: vista pelo mordomo e devolvida só nesta resposta (DEC-070)."""
        return await self.mordomo.foto(sessao, id_)

    async def _apagar_conversa(self, sessao):
        return await self.mordomo.apagar_conversa(sessao)

    async def _desfazer(self, sessao, id_):
        """Volta os aparelhos ao que eram (DEC-008). A porta, o alarme e o nome não se desfazem em 1 toque: o
        desfazer deles é o mesmo pedido de novo, com o sim."""
        if not pode(sessao.papel, "desfazer"):
            return _nao("Isso não é liberado para você nesta casa.")
        item = await self.armazem.um_agiu(id_) if isinstance(id_, str) else None
        if not item:
            return _nao("Isso não está mais em A casa agiu.")
        if item["desfeito"]:
            return _nao("Isso já foi desfeito.")
        if item.get("antes") is None:
            return _nao("Isso não se desfaz em 1 toque. Peça de novo, que eu confirmo com você.")
        for x in item["antes"]:
            if not await self.casa.comandar(x["id"], x["comando"]):
                return _nao("Um aparelho não respondeu. Tente de novo.")
        await self.armazem.marcar_desfeito(id_)
        self.mudou()
        return _sim()

    # A segurança
    async def _porta(self, sessao, id_, trancar):
        p = next((x for x in (await self.casa.seguranca()).get("portas", []) if x["id"] == id_), None)
        if not p:
            return _nao("Essa porta não está aqui.")
        if not await self.casa.porta(id_, bool(trancar)):
            como = "trancada" if p.get("trancada") else "destrancada"
            return _nao(f"A {p['nome'].lower()} não respondeu. Ela continua {como}.")
        self.mudou()
        return _sim()

    async def _alarme(self, sessao, armar):
        if not await self.casa.alarme(bool(armar)):
            return _nao("O alarme não respondeu. Tente de novo.")
        self.mudou()
        return _sim()

    async def _sirene(self, sessao, ligar):
        if not await self.casa.sirene(bool(ligar)):
            return _nao("A sirene não respondeu. Tente de novo.")
        self.mudou()
        return _sim()

    async def _testar(self, sessao, id_):
        """O teste do instalador (DEC-030): a porta tranca e destranca; o alarme arma e desarma."""
        seg = await self.casa.seguranca()
        p = next((x for x in seg.get("portas", []) if x["id"] == id_), None)
        if p:
            # Tranca e destranca, e volta como estava: na visita (DEC-049), a família mora na casa
            antes = bool(p.get("trancada"))
            certo = await self.casa.porta(id_, not antes) and await self.casa.porta(id_, antes)
            if not certo:
                return _nao(f"A {p['nome'].lower()} não respondeu ao teste. Confira a fechadura e tente de novo.")
        elif id_ == "alarme":
            armado = (seg.get("alarme") or {}).get("estado") == "armado"
            if not (await self.casa.alarme(not armado) and await self.casa.alarme(armado)):
                return _nao("O alarme não respondeu ao teste. Confira a central do alarme e tente de novo.")
        else:
            return _nao("Isso não está aqui para testar.")
        self.mudou()
        return _sim()

    # Os ajustes (J), no formato do App AVX (app/js/app.js e app/js/telas/ajustes.js)
    async def _ajustar(self, sessao, oque, dados=None):
        if not isinstance(oque, str) or oque not in PODE_AJUSTE:
            return _nao(AINDA_NAO)
        if sessao.papel not in PODE_AJUSTE[oque]:
            return _nao("Isso não é liberado para você nesta casa.")
        dados = dados if isinstance(dados, dict) else {}
        if oque == "convidar":
            # { celular, papel: 'morador' | 'limites' }; o nome vem de quem entra
            papel = dados.get("papel", MORADOR)
            if papel not in (MORADOR, LIMITES):
                return _nao(INCOMPLETO)
            if papel == LIMITES and sessao.papel != TITULAR:
                return _nao("Só o titular convida um morador com limites.")       # DEC-034
            celular = "".join(ch for ch in str(dados.get("celular") or "") if ch.isdigit())
            if not 10 <= len(celular) <= 13:
                return _nao("Confira o número: faltam dígitos.")
            pessoa = {"id": secrets.token_hex(8), "nome": "", "papel": papel, "convidado_por": sessao.id}
            if papel == LIMITES:
                pessoa["ambientes"] = []        # o titular libera os ambientes em J1a (DEC-026)
            codigo = await self.entradas.gerar_codigo("convite", celular, pessoa)
            self.mudou()
            return self._mensagem_de_convite(sessao, codigo)
        if oque == "cancelar-convite":
            # { id }: o código deixa de valer na hora (J1)
            c = await self._convite(sessao, dados.get("id"))
            if not c:
                return _nao("Esse convite não está mais pendente.")
            await self.armazem.apagar_codigo(c["resumo"])
            self.mudou()
            return _sim()
        if oque == "reenviar-convite":
            # { id }: só quem convidou; um código novo, com mais 7 dias, e o antigo deixa de valer (o código não fica
            # guardado, só o resumo dele, por isso não dá para mandar o mesmo de novo)
            c = await self._convite(sessao, dados.get("id"))
            if not c or c["pessoa"].get("convidado_por") != sessao.id:
                return _nao("Só quem convidou reenvia.")
            if c["pessoa"].get("papel") == LIMITES and sessao.papel != TITULAR:
                return _nao("Só o titular convida um morador com limites.")       # DEC-034, mesmo depois de passar
            codigo = await self.entradas.gerar_codigo("convite", c["celular"], c["pessoa"])
            self.mudou()
            return self._mensagem_de_convite(sessao, codigo)
        if oque == "pessoa":
            # { id, limites, ambientes }: o titular muda um morador para "com limites" e escolhe os ambientes, ou
            # tira os limites (J1a, DEC-026); a entrada da pessoa continua, e o que ela vê muda no próximo pedido
            alvo = await self.armazem.pessoa(dados.get("id")) if isinstance(dados.get("id"), str) else None
            if not alvo or alvo["papel"] not in (MORADOR, LIMITES):
                return _nao("Essa pessoa não está aqui.")
            antes = alvo["papel"]
            if dados.get("limites") is True:
                pedidos = dados.get("ambientes")
                if not isinstance(pedidos, list) or not all(isinstance(a, str) for a in pedidos):
                    return _nao(INCOMPLETO)
                existem = {a["id"] for a in await self.casa.ambientes()}
                alvo["papel"] = LIMITES
                alvo["ambientes"] = [a for a in dict.fromkeys(pedidos) if a in existem]
                if alvo.get("quarto") not in alvo["ambientes"]:
                    alvo.pop("quarto", None)
            elif dados.get("limites") is False:
                alvo["papel"] = MORADOR
                alvo.pop("ambientes", None)
                alvo.pop("quarto", None)
                alvo.pop("responsavel", None)
            else:
                return _nao(INCOMPLETO)
            await self.armazem.gravar_pessoa(alvo)
            if alvo["papel"] != antes:
                await self._retirar_todos(alvo["id"])
            self.mudou()
            return _sim()
        if oque == "regra":
            # { id, ligada }: só o titular liga e desliga (J2, DEC-046)
            id_, ligada = dados.get("id"), dados.get("ligada")
            if not isinstance(id_, str) or not isinstance(ligada, bool):
                return _nao(INCOMPLETO)
            regra = next((r for r in await self.casa.regras() if r["id"] == id_), None)
            if not regra:
                return _nao("Essa regra não está aqui.")
            if regra.get("responde") is False:
                return _nao("A Central não acha esta regra agora. Tente de novo daqui a pouco.")
            if not await self.casa.ligar_regra(id_, ligada):
                return _nao("A regra não respondeu. Tente de novo daqui a pouco.")
            self.mudou()
            return _sim()
        if oque in ("aviso", "silencio", "lembrete"):
            av = await self._avisos(sessao)
            if oque == "aviso":
                # { tipo, canal, sim }: a própria pessoa, nos avisos do papel dela (J3)
                tipo, canal, sim = dados.get("tipo"), dados.get("canal"), dados.get("sim")
                if tipo not in regras.AVISOS_DO_PAPEL.get(sessao.papel, ()) or canal not in regras.CANAIS \
                        or not isinstance(sim, bool):
                    return _nao("Esse aviso não se muda aqui.")
                av[tipo][canal] = sim
            elif oque == "silencio":
                # { horario: "22:00-07:00" }
                partes = str(dados.get("horario") or "").split("-")
                if len(partes) != 2 or partes[0] == partes[1] or \
                        not all(re.fullmatch(r"([01][0-9]|2[0-3]):[0-5][0-9]", p) for p in partes):
                    return _nao("Escolha o começo e o fim do silêncio.")
                av["silencio"] = partes
            else:
                # { sim }: o lembrete de testar a sirene e os sensores é do titular (DEC-168)
                if sessao.papel != TITULAR or not isinstance(dados.get("sim"), bool):
                    return _nao("O lembrete é do titular.")
                av["lembrete"] = dados["sim"]
            await self.armazem.gravar_avisos(sessao.id, av)
            self.mudou()
            return _sim()
        if oque == "consentimento":
            # { qual, dar, pessoa? }: a própria pessoa dá e retira os dela; os da criança, só o responsável marcado,
            # que declara ao dar que é o responsável legal (J4, J1a; DEC-072, DEC-167, DEC-173)
            qual, dar, quem = dados.get("qual"), dados.get("dar"), dados.get("pessoa", sessao.id)
            if qual not in regras.FINALIDADES or not isinstance(dar, bool) or not isinstance(quem, str):
                return _nao(INCOMPLETO)
            crianca = quem != sessao.id
            if crianca:
                x = await self.armazem.pessoa(quem)
                if not x or x["papel"] != LIMITES or x.get("responsavel") != sessao.id:
                    return _nao("Só o responsável pela criança dá ou retira esse consentimento.")
            elif sessao.papel == LIMITES:
                return _nao("Quem dá e retira o seu consentimento é o seu responsável.")
            reg = (await self.armazem.consentimentos_de(quem)).get(qual) or {}
            agora = self.relogio.agora()
            if dar:
                reg = {"dado": True, "dado_em": agora, "versao": regras.TEXTO_CONSENTIMENTO[qual],
                       "declarado_por": sessao.id if crianca else None,
                       "declarado_nome": (sessao.pessoa.get("nome") or None) if crianca else None, "retirado_em": None}
            elif reg.get("dado"):
                reg = {**reg, "dado": False, "retirado_em": agora}
            else:
                return _sim()                                      # retirar o que não estava dado não muda nada
            await self.armazem.gravar_consentimento(quem, qual, reg)
            self.mudou()
            return _sim()
        if oque == "responsavel":
            # { id, quem }: o titular marca quem é o responsável legal pela criança, ele mesmo ou o pai ou a mãe que
            # mora na casa (J1a; DEC-167, DEC-173)
            x = await self.armazem.pessoa(dados.get("id")) if isinstance(dados.get("id"), str) else None
            r = await self.armazem.pessoa(dados.get("quem")) if isinstance(dados.get("quem"), str) else None
            if not x or x["papel"] != LIMITES or not r or r["papel"] not in (TITULAR, MORADOR):
                return _nao("O responsável é um adulto da casa.")
            if x.get("responsavel") != r["id"]:
                # O novo responsável dá de novo, declarando ele mesmo (DEC-167)
                await self._retirar_todos(x["id"])
            x["responsavel"] = r["id"]
            await self.armazem.gravar_pessoa(x)
            self.mudou()
            return _sim()
        if oque in ("lembra-corrigir", "lembra-apagar"):
            # { id?, texto?, pessoa? }: a própria pessoa corrige e apaga o que contou de si; a lista da criança, só o
            # titular (J10, J1a; DEC-087). Sem id, apagar leva a lista inteira.
            quem = dados.get("pessoa", sessao.id)
            if not isinstance(quem, str):
                return _nao(INCOMPLETO)
            if quem != sessao.id:
                x = await self.armazem.pessoa(quem)
                if sessao.papel != TITULAR or not x or x["papel"] != LIMITES:
                    return _nao("Só a própria pessoa muda o que contou.")
            id_ = dados.get("id")
            itens = {x["id"]: x for x in await self.armazem.lembrancas_de(quem)}
            if oque == "lembra-apagar" and id_ is None:
                await self.armazem.apagar_lembrancas(quem)
            elif not isinstance(id_, str) or id_ not in itens:
                return _nao("Esse item não está mais na lista.")
            elif oque == "lembra-apagar":
                await self.armazem.apagar_lembrancas(quem, id_)
            else:
                texto = " ".join(str(dados.get("texto") or "").split())
                if not texto:
                    return _nao("Escreva o que o mordomo deve lembrar.")
                if len(texto) > regras.LEMBRA_LETRAS:
                    return _nao(f"Escreva em até {regras.LEMBRA_LETRAS} letras.")
                await self.armazem.gravar_lembranca({**itens[id_], "texto": texto})
            self.mudou()
            return _sim()
        if oque == "titularidade":
            # { id }: passa a um morador adulto; quem passou continua como morador (J1a, DEC-033)
            alvo = await self.armazem.pessoa(dados.get("id")) if isinstance(dados.get("id"), str) else None
            if not alvo or alvo["papel"] != MORADOR:
                return _nao("A titularidade passa só a um morador adulto.")
            eu = await self.armazem.pessoa(sessao.id)
            alvo["papel"] = TITULAR
            eu["papel"] = MORADOR
            await self.armazem.gravar_pessoa(alvo)
            await self.armazem.gravar_pessoa(eu)
            self.mudou()
            return _sim()
        if oque == "tirar":
            # { id }; o titular tira moradores e outro titular (DEC-033), e a casa fica com um titular (DEC-024)
            alvo = await self.armazem.pessoa(dados.get("id")) if isinstance(dados.get("id"), str) else None
            if not alvo or alvo["papel"] == INSTALADOR:
                return _nao("Essa pessoa não está na casa.")
            if alvo["papel"] == TITULAR and len(await self.armazem.pessoas_do_papel(TITULAR)) <= 1:
                return _nao("A casa precisa de pelo menos um titular.")
            await self.entradas.tirar_pessoa(alvo["id"])
            # A criança de quem ela era a responsável fica sem responsável e sem os consentimentos, até o titular marcar
            # outro e ele dar de novo: sem pai nem mãe na casa, o mordomo não atende a criança (DEC-173)
            for x in await self.armazem.pessoas_do_papel(LIMITES):
                if x.get("responsavel") == alvo["id"]:
                    x.pop("responsavel")
                    await self.armazem.gravar_pessoa(x)
                    await self._retirar_todos(x["id"])
            self.mudou()
            return _sim()
        return _nao(AINDA_NAO)


# O "sim" e o "não" do WhatsApp, por texto, ao que espera o sim (DEC-219)
SIM_NAO = {"sim": "sim", "s": "sim", "pode": "sim", "confirmo": "sim", "nao": "nao", "n": "nao", "cancela": "nao"}


def _sem_acento(texto):
    return "".join(c for c in unicodedata.normalize("NFD", texto) if unicodedata.category(c) != "Mn")


def _numero_whatsapp(celular):
    """O DDD e os 8 últimos dígitos: o mesmo número, com ou sem o 55 e com ou sem o nono dígito."""
    d = so_digitos(celular)
    if len(d) in (12, 13) and d.startswith("55"):
        d = d[2:]
    if len(d) not in (10, 11):
        return None
    return d[:2] + d[-8:]
