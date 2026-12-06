"""O cérebro do mordomo de verdade: a Central fala direto com a OpenAI, com a chave da casa (DEC-136, DEC-146, DEC-215).

A Responses API, com `store: false`: a OpenAI não guarda a conversa (fica só o registro de abuso de até 30 dias, que
a Política diz). O histórico vai a cada pedido, montado pelo núcleo (nucleo/mordomo.py) só com o que está na lista
fechada do que sai da casa (docs/fluxo/dados.md, seção 9). Nunca escreve no log a chave, o pedido nem a resposta.

A pesquisa e as fontes estão em docs/planos/mordomo.md.
"""

import asyncio
import base64
import json
import logging

import aiohttp

from .nucleo.mordomo import Cerebro, CerebroForaDoAr

_LOGGER = logging.getLogger(__name__)
ENDERECO = "https://api.openai.com/v1"
MODELO = "gpt-6-luna"           # o mais barato com texto, imagem e ferramentas (DEC-215); muda no configuration.yaml
TRANSCRICAO = "gpt-transcribe"  # a voz em texto (DEC-215)
EXTENSAO = {"audio/mp4": "m4a", "audio/x-m4a": "m4a", "audio/aac": "aac", "audio/webm": "webm", "audio/ogg": "ogg",
            "audio/mpeg": "mp3", "audio/wav": "wav"}
VOLTAS_MAX = 4                  # pedidos à OpenAI por pedido da pessoa (as ferramentas e a resposta)
ESPERA = aiohttp.ClientTimeout(total=30)


class CerebroOpenAI(Cerebro):
    def __init__(self, sessao_http, chave, modelo=MODELO, endereco=ENDERECO):
        self._http = sessao_http
        self._chave = chave
        self.modelo = modelo
        self._endereco = endereco

    async def _post(self, caminho, corpo):
        try:
            async with self._http.post(f"{self._endereco}{caminho}", json=corpo, timeout=ESPERA,
                                       headers={"Authorization": f"Bearer {self._chave}"}) as r:
                if r.status != 200:
                    # 401: a chave foi apagada (a mensalidade parou, DEC-146); 429: o teto do projeto
                    _LOGGER.warning("A OpenAI respondeu %s ao mordomo.", r.status)
                    raise CerebroForaDoAr()
                dados = await r.json()
                if not isinstance(dados, dict):
                    raise ValueError("a resposta não é um objeto")
                return dados
        except (aiohttp.ClientError, asyncio.TimeoutError, ValueError) as erro:
            _LOGGER.warning("A OpenAI não respondeu ao mordomo (%s).", type(erro).__name__)
            raise CerebroForaDoAr() from None

    async def conversar(self, instrucoes, historico, pedido, ferramentas, executar):
        entrada = [{"role": "user" if f["quem"] == "pessoa" else "assistant", "content": f["texto"]}
                   for f in historico]
        entrada.append({"role": "user", "content": pedido})
        for _ in range(VOLTAS_MAX):
            r = await self._post("/responses", {"model": self.modelo, "instructions": instrucoes, "input": entrada,
                                                "tools": ferramentas, "store": False,
                                                "reasoning": {"effort": "low"}})
            saida = [x for x in r.get("output") or [] if isinstance(x, dict)] if isinstance(r.get("output"), list) else []
            chamadas = [x for x in saida if x.get("type") == "function_call"]
            if not chamadas:
                return _texto(saida)
            # Os itens da resposta voltam inteiros, na ordem (o raciocínio vai cifrado), e cada ferramenta, com o
            # resultado da Central
            entrada.extend(saida)
            for c in chamadas:
                try:
                    args = json.loads(c.get("arguments") or "{}")
                except ValueError:
                    args = {}
                resultado = await executar(c.get("name"), args)
                entrada.append({"type": "function_call_output", "call_id": c.get("call_id"),
                                "output": json.dumps(resultado, ensure_ascii=False)})
        return "Não consegui terminar esse pedido. Peça uma coisa por vez."

    async def transcrever(self, audio, tipo):
        """A voz vai num formulário, como a OpenAI pede; o "prompt" diz o idioma e o assunto."""
        form = aiohttp.FormData()
        form.add_field("model", TRANSCRICAO)
        form.add_field("prompt", "Um pedido à casa, em português do Brasil.")
        form.add_field("file", audio, filename=f"voz.{EXTENSAO.get(tipo, 'webm')}", content_type=tipo)
        try:
            async with self._http.post(f"{self._endereco}/audio/transcriptions", data=form, timeout=ESPERA,
                                       headers={"Authorization": f"Bearer {self._chave}"}) as r:
                if r.status != 200:
                    _LOGGER.warning("A OpenAI respondeu %s à voz.", r.status)
                    raise CerebroForaDoAr()
                dados = await r.json()
        except (aiohttp.ClientError, asyncio.TimeoutError, ValueError) as erro:
            _LOGGER.warning("A OpenAI não respondeu à voz (%s).", type(erro).__name__)
            raise CerebroForaDoAr() from None
        return str(dados.get("text") or "") if isinstance(dados, dict) else ""


    async def ver(self, instrucoes, pergunta, imagem, tipo):
        """A foto vai com detail low: basta para dizer o que se vê, e custa menos (DEC-215)."""
        url = f"data:{tipo};base64,{base64.b64encode(imagem).decode()}"
        r = await self._post("/responses", {"model": self.modelo, "instructions": instrucoes, "store": False,
                                            "input": [{"role": "user", "content": [
                                                {"type": "input_text", "text": pergunta},
                                                {"type": "input_image", "image_url": url, "detail": "low"}]}]})
        saida = r.get("output") if isinstance(r.get("output"), list) else []
        return _texto([x for x in saida if isinstance(x, dict)])


def _texto(saida):
    partes = []
    for x in saida:
        if x.get("type") == "message":
            partes += [str(c.get("text") or "") for c in x.get("content") or []
                       if isinstance(c, dict) and c.get("type") == "output_text"]
    return "\n".join(p for p in partes if p).strip()
