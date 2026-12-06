"""O que a integração guarda da casa: as pessoas, os códigos, as entradas, as tentativas, as cenas da família e do
mordomo e as favoritas (docs/fluxo/integracao.md; esquema `avx` do Postgres local, DEC-009, DEC-121).

Aqui fica o armazém na memória, que os testes usam e que diz o que o do Postgres local precisa fazer; o do Postgres
local é o ArmazemPostgres do banco.py, que implementa os mesmos métodos. Nada daqui sai da casa (DEC-017).

Quem chama (nucleo/entrada.py) faz a entrada de um celular por vez, com uma trava: o armazém não precisa de transação
entre ler um código e apagá-lo, enquanto a integração rodar num processo só, como no Home Assistant.
"""

from copy import deepcopy


class ArmazemMemoria:
    def __init__(self):
        self.pessoas: dict[str, dict] = {}        # id -> {id, nome, papel, ambientes?, quarto?, celular}
        self.codigos: list[dict] = []             # {resumo, celular, tipo, pessoa, criado, vence}
        self.entradas: dict[str, dict] = {}       # resumo da chave -> {pessoa, celular, entrou}
        self.tentativas: dict[str, list] = {}     # celular, ou "*" para a Central inteira -> [quando, ...]
        self.esperas: dict[str, object] = {}      # celular, ou "*" -> até quando espera
        self.cenas: dict[str, dict] = {}          # as cenas da família e do mordomo: id -> cena
        self.favoritas: dict[str, list] = {}      # pessoa -> [id da cena]
        self.avisos: dict[str, dict] = {}         # pessoa -> as preferências de avisos (J3)
        self.consentimentos: dict[str, dict] = {} # pessoa -> finalidade -> o registro (J4)
        self.lembrancas: dict[str, dict] = {}     # id -> {id, pessoa, texto, quando} (J10)
        self.falas: list[dict] = []               # a conversa com o mordomo: {id, pessoa, quem, quando, texto, canal, extra}
        self.agiu: dict[str, dict] = {}           # "A casa agiu": id -> {id, quando, oque, porque, quem, pessoa, antes, desfeito}

    # As pessoas
    async def pessoa(self, id_):
        return deepcopy(self.pessoas.get(id_))

    async def gravar_pessoa(self, pessoa):
        self.pessoas[pessoa["id"]] = deepcopy(pessoa)

    async def pessoas_do_papel(self, papel):
        return [deepcopy(x) for x in self.pessoas.values() if x["papel"] == papel]

    async def todas_as_pessoas(self):
        return [deepcopy(x) for x in self.pessoas.values()]

    async def apagar_pessoa(self, id_):
        self.pessoas.pop(id_, None)
        self.favoritas.pop(id_, None)
        self.avisos.pop(id_, None)
        self.consentimentos.pop(id_, None)
        self.lembrancas = {k: v for k, v in self.lembrancas.items() if v["pessoa"] != id_}
        self.falas = [f for f in self.falas if f["pessoa"] != id_]
        for a in self.agiu.values():
            if a.get("pessoa") == id_:
                a["pessoa"] = None                    # como o ON DELETE SET NULL

    # Os códigos (só o resumo de cada um, nunca o código)
    async def gravar_codigo(self, codigo):
        self.codigos.append(deepcopy(codigo))

    async def codigos_do_celular(self, celular):
        return [deepcopy(c) for c in self.codigos if c["celular"] == celular]

    async def codigos_do_tipo(self, tipo):
        return [deepcopy(c) for c in self.codigos if c["tipo"] == tipo]

    async def apagar_codigo(self, resumo):
        self.codigos = [c for c in self.codigos if c["resumo"] != resumo]

    async def apagar_codigos_do_tipo(self, tipo):
        self.codigos = [c for c in self.codigos if c["tipo"] != tipo]

    async def apagar_codigos_do_celular(self, celular, tipo):
        self.codigos = [c for c in self.codigos if not (c["celular"] == celular and c["tipo"] == tipo)]

    async def apagar_convites_de(self, pessoa):
        self.codigos = [c for c in self.codigos if c["pessoa"].get("convidado_por") != pessoa]

    async def apagar_codigos_vencidos(self, agora):
        self.codigos = [c for c in self.codigos if c["vence"] > agora]

    # As entradas (só o resumo de cada chave, nunca a chave)
    async def gravar_entrada(self, resumo, entrada):
        self.entradas[resumo] = deepcopy(entrada)

    async def entrada(self, resumo):
        return deepcopy(self.entradas.get(resumo))

    async def apagar_entrada(self, resumo):
        self.entradas.pop(resumo, None)

    async def apagar_entradas_da_pessoa(self, pessoa):
        self.entradas = {k: v for k, v in self.entradas.items() if v["pessoa"] != pessoa}

    async def apagar_entradas_do_papel(self, papel):
        fora = {p for p, x in self.pessoas.items() if x["papel"] == papel}
        self.entradas = {k: v for k, v in self.entradas.items() if v["pessoa"] not in fora}

    # As tentativas erradas e as esperas
    async def tentativas_de(self, quem):
        return list(self.tentativas.get(quem, []))

    async def gravar_tentativas(self, quem, lista):
        self.tentativas[quem] = list(lista)

    async def espera_de(self, quem):
        return self.esperas.get(quem)

    async def gravar_espera(self, quem, ate):
        if ate is None:
            self.esperas.pop(quem, None)
        else:
            self.esperas[quem] = ate

    # As cenas da família e do mordomo
    async def todas_as_cenas(self):
        return [deepcopy(c) for c in self.cenas.values()]

    async def gravar_cena(self, cena):
        self.cenas[cena["id"]] = deepcopy(cena)

    async def apagar_cena(self, id_):
        self.cenas.pop(id_, None)
        for k in self.favoritas:
            self.favoritas[k] = [x for x in self.favoritas[k] if x != id_]

    # As favoritas
    async def favoritas_de(self, pessoa):
        return list(self.favoritas.get(pessoa, []))

    async def gravar_favoritas(self, pessoa, lista):
        self.favoritas[pessoa] = list(lista)

    # As preferências de avisos (J3)
    async def avisos_de(self, pessoa):
        return deepcopy(self.avisos.get(pessoa))

    async def gravar_avisos(self, pessoa, dados):
        self.avisos[pessoa] = deepcopy(dados)

    # Os consentimentos (J4): finalidade -> {dado, dado_em, versao, declarado_por, declarado_nome, retirado_em}
    async def consentimentos_de(self, pessoa):
        return deepcopy(self.consentimentos.get(pessoa, {}))

    async def gravar_consentimento(self, pessoa, finalidade, registro):
        self.consentimentos.setdefault(pessoa, {})[finalidade] = deepcopy(registro)

    # O que o mordomo lembra (J10): do mais novo para o mais antigo
    async def lembrancas_de(self, pessoa):
        return sorted((deepcopy(v) for v in self.lembrancas.values() if v["pessoa"] == pessoa),
                      key=lambda v: v["quando"], reverse=True)

    async def gravar_lembranca(self, item):
        velho = self.lembrancas.get(item["id"])
        if velho and velho["pessoa"] != item["pessoa"]:
            return                                    # um item nunca passa de uma pessoa a outra (como no Postgres)
        self.lembrancas[item["id"]] = {**(velho or deepcopy(item)), "texto": item["texto"]}

    async def apagar_lembrancas(self, pessoa, id_=None):
        self.lembrancas = {k: v for k, v in self.lembrancas.items()
                           if not (v["pessoa"] == pessoa and (id_ is None or k == id_))}

    # A conversa com o mordomo (M): da mais antiga para a mais nova; as últimas, quando há limite
    async def falas_de(self, pessoa, limite=None):
        lista = sorted((deepcopy(f) for f in self.falas if f["pessoa"] == pessoa), key=lambda f: f["quando"])
        return lista[-limite:] if limite else lista

    async def gravar_fala(self, fala):
        self.falas.append(deepcopy(fala))

    async def apagar_falas(self, pessoa):
        self.falas = [f for f in self.falas if f["pessoa"] != pessoa]

    # "A casa agiu": da mais nova para a mais antiga
    async def agiu_recente(self, limite):
        return sorted((deepcopy(a) for a in self.agiu.values()), key=lambda a: a["quando"], reverse=True)[:limite]

    async def um_agiu(self, id_):
        return deepcopy(self.agiu.get(id_))

    async def gravar_agiu(self, item):
        self.agiu[item["id"]] = deepcopy(item)

    async def marcar_desfeito(self, id_):
        if id_ in self.agiu:
            self.agiu[id_]["desfeito"] = True

    # Entregar a casa (J8): sai tudo o que é das pessoas
    async def apagar_tudo(self):
        self.__init__()
