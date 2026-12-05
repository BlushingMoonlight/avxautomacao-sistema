"""A entrada do celular na Central (docs/fluxo/integracao.md, seção 2; DEC-024, DEC-096, DEC-111).

- O código é conferido na própria Central e serve para uma entrada só.
- A Central guarda só o resumo do código e da chave (SHA-256), nunca os dois. A chave tem 256 bits ao acaso: quem lê o
  banco não a refaz. O código, de 6 algarismos, sairia do resumo por tentativa; o que o segura é valer pouco tempo
  (de 1 hora a 7 dias), servir para uma entrada só e ficar dentro da Central (DEC-017).
- Uma entrada por vez (a trava): o mesmo código não serve para duas entradas, nem com dois pedidos ao mesmo tempo, e
  nenhuma tentativa errada se perde na conta.
- Um código novo para o mesmo celular, do mesmo tipo, substitui o anterior.
- Errar conta por celular e pela Central inteira; a resposta é sempre a mesma, sem dizer se o celular está na casa.
"""

import asyncio
import hashlib
import hmac
import secrets
from datetime import timedelta

from . import regras
from .papeis import PAPEIS


def so_digitos(celular: str) -> str:
    return "".join(ch for ch in str(celular or "") if ch.isdigit())


def resumo(texto: str) -> str:
    return hashlib.sha256(texto.encode("utf-8")).hexdigest()


def _resumo_codigo(celular: str, codigo: str) -> str:
    return resumo(f"codigo:{celular}:{so_digitos(codigo)}")


class Sessao:
    """Quem está pedindo, conferido pela Central a cada pedido."""

    def __init__(self, pessoa: dict, resumo_chave: str):
        self.pessoa = pessoa
        self.resumo_chave = resumo_chave

    @property
    def papel(self) -> str:
        return self.pessoa["papel"]

    @property
    def id(self) -> str:
        return self.pessoa["id"]

    def ambientes(self):
        """Os ambientes liberados do morador com limites (DEC-026); None quando a pessoa vê a casa toda."""
        return set(self.pessoa.get("ambientes") or []) if self.papel == "limites" else None


class Entradas:
    def __init__(self, armazem, relogio):
        self.armazem = armazem
        self.relogio = relogio
        self._trava = asyncio.Lock()

    async def gerar_codigo(self, tipo: str, celular: str, pessoa: dict) -> str:
        """Um código novo para aquele celular: a entrega (titular), o convite (morador) ou o instalador.

        Devolve o código, que só sai daqui para a tela de quem gerou (o instalador, o titular no convite) ou para o
        servidor, pelo túnel (o administrador, DEC-111). A pessoa é {id, nome, papel, ambientes?, quarto?}.
        """
        if tipo not in regras.VALIDADE_CODIGO:
            raise ValueError("tipo de código desconhecido")
        if pessoa.get("papel") not in PAPEIS:
            raise ValueError("papel desconhecido")
        if tipo == "entrega" and pessoa["papel"] != "titular":
            raise ValueError("o código de entrega é do titular (DEC-111)")
        if tipo == "instalador" and pessoa["papel"] != "instalador":
            raise ValueError("o código do instalador é do instalador")
        celular = so_digitos(celular)
        if not celular:
            raise ValueError("sem celular")
        codigo = "".join(secrets.choice("0123456789") for _ in range(regras.ALGARISMOS_CODIGO))
        agora = self.relogio.agora()
        await self.armazem.apagar_codigos_do_celular(celular, tipo)
        await self.armazem.gravar_codigo({
            "resumo": _resumo_codigo(celular, codigo), "celular": celular, "tipo": tipo,
            "pessoa": dict(pessoa), "criado": agora, "vence": agora + regras.VALIDADE_CODIGO[tipo],
        })
        return codigo

    async def _esperando(self, quem, agora) -> bool:
        ate = await self.armazem.espera_de(quem)
        if ate and ate > agora:
            return True
        if ate:
            await self.armazem.gravar_espera(quem, None)
        return False

    async def _errou(self, quem, limite, agora):
        janela = agora - regras.ESPERA
        lista = [t for t in await self.armazem.tentativas_de(quem) if t > janela] + [agora]
        if len(lista) >= limite:
            await self.armazem.gravar_espera(quem, agora + regras.ESPERA)
            lista = []
        await self.armazem.gravar_tentativas(quem, lista)

    async def entrar(self, celular: str, codigo: str, aceitar=None) -> dict:
        """O celular e o código → { ok: True, chave } ou { ok: False, motivo }, sempre o mesmo motivo no erro.

        aceitar(pessoa) → None ou um motivo: a última conferência antes de gastar o código (a primeira entrada de fora,
        pelo portão, só para os adultos, DEC-032). Recusado assim, o código continua valendo.
        """
        async with self._trava:
            return await self._entrar(so_digitos(celular), str(codigo or ""), aceitar)

    async def _entrar(self, celular, codigo, aceitar=None):
        agora = self.relogio.agora()
        if await self._esperando("*", agora) or await self._esperando(celular, agora):
            return {"ok": False, "motivo": regras.MOTIVO_ESPERA}
        await self.armazem.apagar_codigos_vencidos(agora)
        procurado = _resumo_codigo(celular, codigo)
        achado = None
        for c in await self.armazem.codigos_do_celular(celular):
            if hmac.compare_digest(c["resumo"], procurado):
                achado = c
        if not achado:
            await self._errou(celular, regras.TENTATIVAS_CELULAR, agora)
            await self._errou("*", regras.TENTATIVAS_CENTRAL, agora)
            return {"ok": False, "motivo": regras.MOTIVO_CODIGO}
        motivo = aceitar(achado["pessoa"]) if aceitar else None
        if motivo:
            return {"ok": False, "motivo": motivo}
        await self.armazem.apagar_codigo(achado["resumo"])
        await self.armazem.gravar_tentativas(celular, [])
        if achado["tipo"] == "entrega":
            # A entrega ao titular fecha o acesso do instalador (DEC-030)
            await self.fechar_instalador()
        pessoa = {**achado["pessoa"], "celular": celular}
        await self.armazem.gravar_pessoa(pessoa)
        chave = secrets.token_urlsafe(32)
        await self.armazem.gravar_entrada(resumo(chave), {
            "pessoa": pessoa["id"], "celular": celular, "entrou": agora, "usou": agora,
        })
        return {"ok": True, "chave": chave}

    async def conferir(self, chave: str):
        """A chave de um pedido → a Sessao de quem pede, ou None (chave que não existe, que saiu ou que venceu)."""
        if not chave or not isinstance(chave, str):
            return None
        r = resumo(chave)
        entrada = await self.armazem.entrada(r)
        if not entrada:
            return None
        agora = self.relogio.agora()
        if agora - entrada["usou"] > regras.ENTRADA_SEM_USO:
            await self.armazem.apagar_entrada(r)
            return None
        pessoa = await self.armazem.pessoa(entrada["pessoa"])
        if not pessoa:
            await self.armazem.apagar_entrada(r)
            return None
        if agora - entrada["usou"] > timedelta(hours=1):   # grava o uso no máximo uma vez por hora
            await self.armazem.usou_entrada(r, agora)
        return Sessao(pessoa, r)

    async def tirar_pessoa(self, pessoa: str) -> None:
        """Tirar uma pessoa (J1a, DEC-033) apaga as entradas dela na hora e os convites que ela deixou pendentes."""
        await self.armazem.apagar_entradas_da_pessoa(pessoa)
        await self.armazem.apagar_convites_de(pessoa)
        await self.armazem.apagar_pessoa(pessoa)

    async def fechar_instalador(self) -> None:
        """Fim do acesso do instalador: na entrega (DEC-030), no fim da instalação sem titular (DEC-114) ou da visita
        (DEC-049)."""
        await self.armazem.apagar_entradas_do_papel("instalador")
        await self.armazem.apagar_codigos_do_tipo("instalador")
        for p in await self.armazem.pessoas_do_papel("instalador"):
            await self.armazem.apagar_pessoa(p["id"])
