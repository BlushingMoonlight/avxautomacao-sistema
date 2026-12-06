"""O que os testes da integração usam: o caminho do componente, o relógio fixo e a casa falsa.

Rode da raiz do repositório: python3 -m unittest discover -s central/integracao/testes -t central/integracao
Nenhum teste depende da hora, do dia nem da rede (ADR 0016): o relógio é fixo e a casa é falsa.
"""

import os
import sys
from copy import deepcopy
from datetime import datetime, timezone

sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "custom_components"))

from avx.nucleo.armazem import ArmazemMemoria  # noqa: E402
from avx.nucleo.casa import Casa  # noqa: E402
from avx.nucleo.integracao import Integracao  # noqa: E402
from avx.nucleo.relogio import RelogioFixo  # noqa: E402

# Um dia qualquer, sempre o mesmo: 5 de dezembro de 2026, 10h de Brasília.
INICIO = datetime(2026, 12, 5, 13, 0, tzinfo=timezone.utc)


class CasaFalsa(Casa):
    """Uma casa inventada (a mesma ideia da Central simulada do App AVX), sem Home Assistant."""

    def __init__(self):
        self.amb = [
            {"id": "living", "nome": "Living", "genero": "m", "presenca": True,
             "clima": {"id": "clima-living", "ligado": True, "temperatura": 23.5},
             "aparelhos": [
                 {"id": "luz-teto", "nome": "Luz do teto", "artigo": "a", "tipo": "luz", "ligado": True,
                  "brilho": 70, "responde": True},
                 {"id": "cortina-living", "nome": "Cortina", "artigo": "a", "tipo": "cortina", "aberta": True,
                  "responde": True}]},
            {"id": "cozinha", "nome": "Cozinha", "genero": "f", "presenca": False,
             "aparelhos": [{"id": "luz-cozinha", "nome": "Luz da bancada", "artigo": "a", "tipo": "luz",
                            "ligado": False, "responde": True}]},
            {"id": "quarto-theo", "nome": "Quarto do Theo", "genero": "m", "presenca": True,
             "aparelhos": [{"id": "luz-theo", "nome": "Luz do quarto", "artigo": "a", "tipo": "luz",
                            "ligado": True, "responde": True}]},
        ]
        self.entrega = [
            {"id": "jantar", "nome": "Jantar", "estados": [{"id": "luz-teto", "ligado": False},
                                                          {"id": "luz-cozinha", "ligado": True}]},
            {"id": "sair", "nome": "Sair", "estados": [{"id": "luz-teto", "ligado": False},
                                                      {"id": "luz-cozinha", "ligado": False},
                                                      {"id": "luz-theo", "ligado": False}]},
            {"id": "estudar", "nome": "Estudar", "estados": [{"id": "luz-theo", "ligado": True, "brilho": 100}]},
        ]
        self.seg = {"portas": [{"id": "porta-frente", "nome": "Porta da frente", "trancada": False,
                                "responde": True}],
                    "alarme": {"estado": "desarmado"}, "sirene": "ligada",
                    "cameras": [{"id": "cam-entrada", "nome": "Entrada", "ambiente": "living"},
                                {"id": "cam-garagem", "nome": "Garagem", "ambiente": None}],
                    "sensores": [{"id": "s1", "tipo": "Abertura", "onde": "Janela", "estado": "fechada"}]}
        self.mudos = set()        # o que não responde
        self.sem_modo = set()     # o clima que não diz o modo: fica de fora da cena de entrega (DEC-198)
        self.comandos = []        # o que foi mandado, para os testes conferirem
        self.automacoes = [       # as regras da instalação (J2)
            {"id": "luz-sol", "nome": "A luz que segue o sol", "origem": "instalacao", "ligada": True, "responde": True,
             "quando": "O sol se põe", "se": "", "faca": "Acender a luz da varanda"},
        ]

    async def ambientes(self):
        return deepcopy(self.amb)

    async def cenas_entrega(self):
        return deepcopy(self.entrega)

    async def seguranca(self):
        return deepcopy(self.seg)

    async def comandar(self, aparelho, comando):
        self.comandos.append((aparelho, comando))
        if aparelho in self.mudos:
            return False
        for a in self.amb:
            for x in a["aparelhos"] + ([a["clima"]] if a.get("clima") else []):
                if x["id"] == aparelho:
                    x.update(comando)
                    return True
        return False

    async def porta(self, porta, trancar):
        self.comandos.append((porta, {"trancar": trancar}))
        if porta in self.mudos:
            return False
        self.seg["portas"][0]["trancada"] = trancar
        return True

    async def alarme(self, armar):
        self.comandos.append(("alarme", {"armar": armar}))
        if "alarme" in self.mudos:
            return False
        self.seg["alarme"] = {"estado": "armado" if armar else "desarmado"}
        return True

    async def sirene(self, ligar):
        self.seg["sirene"] = "ligada" if ligar else "desligada"
        return True

    async def renomear(self, id_, nome):
        for a in self.amb:
            if a["id"] == id_:
                a["nome"] = nome
                return True
            for x in a["aparelhos"]:
                if x["id"] == id_:
                    x["nome"] = nome
                    return True
        return False

    async def salvar_cena_entrega(self, cena):
        de_fora = [e["id"] for e in cena["estados"] if e["id"] in self.sem_modo]
        estados = [e for e in cena["estados"] if e["id"] not in self.sem_modo]
        if not estados:
            return False
        self.entrega = [c for c in self.entrega if c["id"] != cena["id"]] + [{**deepcopy(cena), "estados": estados}]
        return de_fora

    async def apagar_cena_entrega(self, id_):
        self.entrega = [c for c in self.entrega if c["id"] != id_]

    async def regras(self):
        return deepcopy(self.automacoes)

    async def sinais(self):
        return {"ligadaHa": 3, "espaco": 82, "espacoFolga": True, "temperatura": 48, "temperaturaNormal": True,
                "versao": "0.1.0 (Home Assistant 2026.12.1)"}

    async def foto(self, camera):
        if camera in self.mudos:
            return None
        return (b"\xff\xd8foto-inventada", "image/jpeg")

    async def ligar_regra(self, id_, ligar):
        for r in self.automacoes:
            if r["id"] == id_ and id_ not in self.mudos:
                r["ligada"] = ligar
                return True
        return False


def montar(armazem=None):
    """Uma integração nova, com a casa falsa, o relógio fixo e o armazém na memória (ou o que o teste der)."""
    relogio = RelogioFixo(INICIO)
    casa = CasaFalsa()
    armazem = armazem or ArmazemMemoria()
    return (Integracao(casa, armazem, relogio, nome_casa="Cobertura", nome_mordomo="Alma", codigo_central="AVX-0142"),
            casa, armazem, relogio)


async def cena_guardada(armazem, id_):
    """Uma cena da família ou do mordomo, como o armazém guarda (na memória ou no Postgres)."""
    return next((c for c in await armazem.todas_as_cenas() if c["id"] == id_), None)


async def entrar(integ, tipo, celular, nome, papel, **mais):
    """Gera o código e entra com ele; devolve a chave."""
    codigo = await integ.entradas.gerar_codigo(tipo, celular, {"id": nome.lower(), "nome": nome, "papel": papel,
                                                               **mais})
    r = await integ.entrar(celular, codigo)
    assert r["ok"], r
    return r["chave"]
