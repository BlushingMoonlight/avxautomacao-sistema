"""O caminho de cada pedido do App AVX (docs/fluxo/integracao.md, seção 3; o contrato é o app/js/central.js).

Cada pedido chega com a chave da entrada do celular. A Integracao confere a chave e o papel, faz o pedido à casa do
Home Assistant (nucleo/casa.py) ou ao que ela guarda (nucleo/armazem.py) e responde { ok: True } ou
{ ok: False, motivo }, como o contrato. Os motivos são frases que o App AVX mostra à pessoa.

Os pedidos que chegam do servidor da AVX pelo túnel (a mensalidade, os códigos do administrador, o fim do acesso do
instalador, o entregar a casa e o papel que o portão pergunta) são métodos à parte, que a camada da porta só chama
para o servidor (PR seguinte).
"""

import asyncio
import inspect
import re
import secrets
import unicodedata
from copy import deepcopy

from . import regras
from .entrada import Entradas
from .papeis import (INSTALADOR, LIMITES, MORADOR, PODE, PODE_AJUSTE, PODE_DE_FORA, TITULAR, pode,
                     pode_mudar_cena)

COMANDOS = ("ligado", "aberta", "brilho", "temperatura")
AINDA_NAO = "Isso ainda não está ligado nesta Central."
MORDOMO_AINDA_NAO = "O mordomo ainda não está ligado nesta Central."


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
            if isinstance(v, bool) or not isinstance(v, (int, float)):
                return False
        else:
            return False
    return True


def _id_de(nome):
    base = unicodedata.normalize("NFD", nome.lower())
    base = re.sub(r"[^a-z0-9]+", "-", base.encode("ascii", "ignore").decode()).strip("-")
    return base or "cena"


class Integracao:
    def __init__(self, casa, armazem, relogio, nome_casa="", nome_mordomo=""):
        self.casa = casa
        self.armazem = armazem
        self.relogio = relogio
        self.entradas = Entradas(armazem, relogio)
        self.nome_casa = nome_casa
        self.nome_mordomo = nome_mordomo
        self.mensalidade = False      # o que o servidor avisou por último (DEC-011); sem aviso, sem mensalidade
        self.internet = True          # se a Central alcança o servidor
        self._ouvintes = []
        self._pedidos = {
            "estado": self._estado, "aparelho": self._aparelho, "ligarCena": self._ligar_cena,
            "salvarCena": self._salvar_cena, "apagarCena": self._apagar_cena, "favorita": self._favorita,
            "sozinha": self._sozinha, "porta": self._porta, "alarme": self._alarme, "sirene": self._sirene,
            "testar": self._testar, "renomear": self._renomear, "ajustar": self._ajustar,
        }

    # A entrada e o pedido
    async def entrar(self, celular, codigo):
        return await self.entradas.entrar(celular, codigo)

    async def pedido(self, chave, metodo, args=(), via="casa"):
        """Um pedido do contrato. via: "casa" (direto, pela rede da casa) ou "fora" (pelo portão)."""
        sessao = await self.entradas.conferir(chave)
        if not sessao:
            return _nao("Entre de novo com o seu celular.", entrar=True)
        if metodo not in PODE:
            return _nao("Esse pedido não existe.")
        if via == "fora":
            if sessao.papel not in PODE_DE_FORA:
                return _nao("O acesso de fora é só dos adultos da casa.")
            if not self.mensalidade:
                return _nao("O acesso de fora precisa da mensalidade.")
        if not pode(sessao.papel, metodo):
            return _nao("Isso não é liberado para você nesta casa.")
        fazer = self._pedidos.get(metodo)
        if not fazer:
            mordomo = metodo in ("pedir", "responderMordomo", "consentirMordomo", "apagarConversa", "pedirFoto")
            return _nao(MORDOMO_AINDA_NAO if mordomo else AINDA_NAO)
        if not isinstance(args, (list, tuple)):
            return _nao("O pedido veio incompleto.")
        if metodo == "estado":
            return await fazer(sessao, via)
        try:
            inspect.signature(fazer).bind(sessao, *args)
        except TypeError:
            return _nao("O pedido veio incompleto.")
        return await fazer(sessao, *args)

    # O que vem do servidor pelo túnel
    async def papel_da_chave(self, chave):
        """O portão pergunta o papel de uma chave antes de repassar um pedido de fora (DEC-137), sem guardar nada."""
        sessao = await self.entradas.conferir(chave)
        return sessao.papel if sessao else None

    async def gerar_codigo(self, tipo, celular, nome, papel):
        """O código de entrega gerado pelo administrador (DEC-111) ou o do instalador (Q-211)."""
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
                tudo[a["clima"]["id"]] = {**a["clima"], "nome": "Clima", "tipo": "clima", "responde": True,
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

    def _seguranca(self, sessao, seg):
        foto = bool((sessao.pessoa.get("consentimentos") or {}).get("mordomo"))
        if sessao.papel == LIMITES:
            liberados = sessao.ambientes()
            return {"fotoAutorizada": foto, "portas": [], "alarme": None, "sirene": None,
                    "cameras": [c for c in seg.get("cameras", []) if c.get("ambiente") in liberados],
                    "sensores": [x for x in seg.get("sensores", []) if x.get("estado") == "disparado"]}
        if sessao.papel == INSTALADOR:
            return {"portas": seg.get("portas", []), "alarme": seg.get("alarme"), "testes": seg.get("testes", {}),
                    "cameras": [], "sensores": [], "sirene": None}
        return {**seg, "fotoAutorizada": foto}

    def _mordomo(self, sessao):
        if sessao.papel == INSTALADOR:
            return None                                                    # DEC-034
        if not self.internet:
            situacao = "sem-internet"
        elif not self.mensalidade:
            situacao = "sem-mensalidade"                                   # DEC-011
        elif not (sessao.pessoa.get("consentimentos") or {}).get("mordomo"):
            situacao = "sem-consentimento"                                 # DEC-166
        else:
            situacao = "atende"
        return {"nome": self.nome_mordomo, "situacao": situacao, "conversa": []}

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
        pessoa = {"nome": sessao.pessoa.get("nome", ""), "papel": sessao.papel}
        if sessao.pessoa.get("quarto"):
            pessoa["quarto"] = sessao.pessoa["quarto"]
        return _sim(estado={
            "casa": {"nome": self.nome_casa},
            "pessoa": pessoa,
            "rede": "fora" if via == "fora" else ("casa" if self.internet else "sem-internet"),
            "mensalidade": self.mensalidade,
            "avisos": [], "silencio": [], "agiu": [],
            "favoritas": favoritas, "favoritasDaCasa": da_casa, "favoritasDaPessoa": minhas,
            "ambientes": ambientes, "cenas": cenas,
            "seguranca": self._seguranca(sessao, await self.casa.seguranca()),
            "ajustes": {"eu": sessao.id, "mensalidade": "ativa" if self.mensalidade else "sem"},
            "mordomo": self._mordomo(sessao),
        })

    # Os aparelhos
    async def _aparelho(self, sessao, id_, comando):
        todos = await self.casa.ambientes()
        ap = self._aparelhos(todos).get(id_)
        liberados = sessao.ambientes()
        if not ap or (liberados is not None and ap["ambiente"] not in liberados):
            return _nao("Esse aparelho não está aqui.")
        if not _comando_valido(comando):
            return _nao("O pedido veio incompleto.")
        if not await self.casa.comandar(id_, comando):
            return _nao(f"{ap['nome']} não respondeu.")
        self.mudou()
        return _sim()

    async def _renomear(self, sessao, id_, nome):
        nome = str(nome or "").strip()
        if not nome:
            return _nao("Escreva um nome.")
        if not await self.casa.renomear(id_, nome):
            return _nao("Esse nome não pôde ser trocado agora. Tente de novo.")
        self.mudou()
        return _sim()

    # As cenas
    async def _achar_cena(self, id_):
        return next((c for c in await self._todas_as_cenas() if c["id"] == id_), None)

    async def _ligar_cena(self, sessao, id_, opcoes=None):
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
        if (opcoes or {}).get("porta") and porta and sessao.papel in (TITULAR, MORADOR):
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
        if not isinstance(cena, dict):
            return _nao("O pedido veio incompleto.")
        nome = str(cena.get("nome") or "").strip()
        if not nome:
            return _nao("Escreva um nome.")
        aparelhos = self._aparelhos(await self.casa.ambientes())
        estados = []
        for e in cena.get("estados") or []:
            if not isinstance(e, dict) or e.get("id") not in aparelhos:
                return _nao("Um dos aparelhos da cena não está mais aqui.")
            comando = {k: v for k, v in e.items() if k in COMANDOS}
            if comando and not _comando_valido(comando):
                return _nao("O pedido veio incompleto.")
            estados.append({"id": e["id"], **comando})
        if not estados:
            return _nao("Escolha pelo menos um aparelho.")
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
        if origem == "entrega":
            await self.casa.salvar_cena_entrega(nova)
        else:
            nova["origem"] = origem
            nova["dono"] = existente.get("dono") if existente else sessao.pessoa.get("nome", "")
            if existente and existente.get("sozinha"):
                nova["sozinha"] = existente["sozinha"]
            porta = cena.get("porta") or {}
            if origem == "familia" and (porta.get("trancar") or porta.get("armar")):
                nova["porta"] = {"trancar": bool(porta.get("trancar")), "armar": bool(porta.get("armar"))}
            await self.armazem.gravar_cena(nova)
        self.mudou()
        return _sim(id=id_)

    async def _apagar_cena(self, sessao, id_):
        cena = await self._achar_cena(id_)
        if not cena or not pode_mudar_cena(sessao.papel, cena["origem"]):
            return _nao("Essa cena não pode ser apagada por você.")
        if cena["origem"] == "entrega":
            await self.casa.apagar_cena_entrega(id_)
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
            certo = await self.casa.porta(id_, True) and await self.casa.porta(id_, False)
            if not certo:
                return _nao(f"A {p['nome'].lower()} não respondeu ao teste. Confira a fechadura e tente de novo.")
        elif id_ == "alarme":
            if not (await self.casa.alarme(True) and await self.casa.alarme(False)):
                return _nao("O alarme não respondeu ao teste. Confira a central do alarme e tente de novo.")
        else:
            return _nao("Isso não está aqui para testar.")
        self.mudou()
        return _sim()

    # Os ajustes (J)
    async def _ajustar(self, sessao, oque, dados=None):
        if oque not in PODE_AJUSTE:
            return _nao(AINDA_NAO)
        if sessao.papel not in PODE_AJUSTE[oque]:
            return _nao("Isso não é liberado para você nesta casa.")
        dados = dados if isinstance(dados, dict) else {}
        if oque == "convidar":
            limites = bool(dados.get("limites"))
            if limites and sessao.papel != TITULAR:
                return _nao("Só o titular convida um morador com limites.")       # DEC-034
            pessoa = {"id": secrets.token_hex(8), "nome": str(dados.get("nome") or "").strip(),
                      "papel": LIMITES if limites else MORADOR, "convidado_por": sessao.id}
            if limites:
                pessoa["ambientes"] = [str(x) for x in dados.get("ambientes") or []]
            if not pessoa["nome"]:
                return _nao("Escreva o nome de quem você está convidando.")
            try:
                codigo = await self.entradas.gerar_codigo("convite", dados.get("celular"), pessoa)
            except ValueError:
                return _nao("Escreva o celular de quem você está convidando.")
            return _sim(codigo=codigo)
        if oque == "tirar":
            alvo = await self.armazem.pessoa(str(dados.get("pessoa") or ""))
            if not alvo or alvo["papel"] == INSTALADOR:
                return _nao("Essa pessoa não está na casa.")
            if alvo["papel"] == TITULAR and len(await self.armazem.pessoas_do_papel(TITULAR)) <= 1:
                return _nao("A casa precisa de pelo menos um titular.")              # DEC-024
            await self.entradas.tirar_pessoa(alvo["id"])
            self.mudou()
            return _sim()
        return _nao(AINDA_NAO)
