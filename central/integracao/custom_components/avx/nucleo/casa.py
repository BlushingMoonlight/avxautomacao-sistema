"""A casa vista pelo Home Assistant: o que o núcleo pede a ele (docs/fluxo/integracao.md, seção 3).

Cada ambiente é uma área do Home Assistant; cada aparelho, uma entidade dessa área; as cenas de entrega, as cenas
dele. A ligação de verdade ao Home Assistant é o ha.py, que implementa esta classe; os testes usam uma casa
falsa (a CasaFalsa de testes/base.py). Todo comando devolve True quando o aparelho respondeu e False quando não.
"""


class Casa:
    async def ambientes(self) -> list[dict]:
        """[{id, nome, genero, presenca, clima?, aparelhos: [{id, nome, artigo, tipo, ligado?, brilho?, aberta?,
        temperatura?, responde}]}], com os nomes do dicionário (docs/fluxo/dados.md)."""
        raise NotImplementedError

    async def cenas_entrega(self) -> list[dict]:
        """As cenas de entrega montadas pelo instalador: [{id, nome, estados: [{id, ligado?, brilho?, aberta?}]}]."""
        raise NotImplementedError

    async def seguranca(self) -> dict:
        """{portas: [{id, nome, trancada, responde}], alarme: {estado}, cameras: [{id, nome, ambiente}],
        sensores: [...], sirene}."""
        raise NotImplementedError

    async def comandar(self, aparelho: str, comando: dict) -> bool:
        raise NotImplementedError

    async def porta(self, porta: str, trancar: bool) -> bool:
        raise NotImplementedError

    async def alarme(self, armar: bool) -> bool:
        raise NotImplementedError

    async def sirene(self, ligar: bool) -> bool:
        raise NotImplementedError

    async def renomear(self, id_: str, nome: str) -> bool:
        raise NotImplementedError

    async def salvar_cena_entrega(self, cena: dict):
        """False quando não guardou; senão, a lista dos aparelhos que ficaram de fora da cena (vazia quando entraram
        todos): o Home Assistant não sabe guardar numa cena o clima que não diz o modo (DEC-198)."""
        raise NotImplementedError

    async def apagar_cena_entrega(self, id_: str) -> bool:
        raise NotImplementedError

    async def regras(self) -> list[dict]:
        """As regras da instalação, que são as automações do Home Assistant que o instalador monta (J2, DEC-046):
        [{id, nome, origem: 'instalacao', ligada, quando, se, faca}]."""
        raise NotImplementedError

    async def sinais(self) -> dict:
        """Os sinais técnicos da Central (J7, DEC-212): {ligadaHa, espaco, espacoFolga, temperatura,
        temperaturaNormal, versao}, cada um None quando não se mede."""
        raise NotImplementedError

    async def foto(self, camera: str):
        """A foto de agora de uma câmera: (os bytes, o tipo, como "image/jpeg"), ou None quando ela não respondeu.
        Ninguém guarda: vai à OpenAI e ao App AVX só na hora (DEC-035, DEC-070)."""
        raise NotImplementedError

    async def ligar_regra(self, id_: str, ligar: bool) -> bool:
        """Liga ou desliga uma regra; False quando ela não existe ou o Home Assistant não aceitou."""
        raise NotImplementedError
