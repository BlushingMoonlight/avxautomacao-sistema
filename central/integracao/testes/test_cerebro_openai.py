"""O cérebro de verdade (cerebro_openai.py; DEC-215) contra uma OpenAI falsa, na própria máquina: o pedido vai com
`store: false`, o resultado de cada ferramenta volta pelo call_id, e a OpenAI fora do ar, a chave apagada (401) e o
teto (429) viram "fora do ar", sem a chave no log. Precisa do aiohttp, como o test_porta.py."""

import json
import logging
import unittest

import testes.base  # noqa: F401  (põe o componente no caminho)

try:
    from aiohttp import web
    from aiohttp.test_utils import TestServer

    from avx.cerebro_openai import CerebroOpenAI
    from avx.nucleo.mordomo import CerebroForaDoAr
    import aiohttp
    TEM_AIOHTTP = True
except ImportError:
    TEM_AIOHTTP = False

CHAVE = "chave-de-teste-inventada"


@unittest.skipUnless(TEM_AIOHTTP, "sem o aiohttp nesta máquina")
class TesteCerebroOpenAI(unittest.IsolatedAsyncioTestCase):
    async def asyncSetUp(self):
        self.pedidos = []
        self.status = 200
        self.respostas = []

        async def responses(request):
            self.pedidos.append({"auth": request.headers.get("Authorization"), "corpo": await request.json()})
            if self.status != 200:
                return web.json_response({"error": {"message": "x"}}, status=self.status)
            return web.json_response(self.respostas.pop(0))
        app = web.Application()
        app.router.add_post("/v1/responses", responses)
        self.servidor = TestServer(app)
        await self.servidor.start_server()
        self.http = aiohttp.ClientSession()
        self.cerebro = CerebroOpenAI(self.http, CHAVE, endereco=str(self.servidor.make_url("/v1")))

    async def asyncTearDown(self):
        await self.http.close()
        await self.servidor.close()

    async def test_a_ferramenta_e_a_resposta(self):
        self.respostas = [
            {"output": [{"type": "reasoning", "id": "r1", "encrypted_content": "..."},
                        {"type": "function_call", "id": "fc1", "call_id": "c1", "name": "aparelho",
                         "arguments": json.dumps({"id": "luz", "ligado": True})}]},
            {"output": [{"type": "message", "content": [{"type": "output_text", "text": "Acendi a luz."}]}]},
        ]
        chamadas = []

        async def executar(nome, args):
            chamadas.append((nome, args))
            return {"ok": True}
        texto = await self.cerebro.conversar("instruções", [{"quem": "pessoa", "texto": "oi"},
                                                            {"quem": "mordomo", "texto": "Olá."}],
                                             "acende a luz", [{"type": "function", "name": "aparelho"}], executar)
        self.assertEqual(texto, "Acendi a luz.")
        self.assertEqual(chamadas, [("aparelho", {"id": "luz", "ligado": True})])
        primeiro, segundo = self.pedidos[0]["corpo"], self.pedidos[1]["corpo"]
        self.assertEqual(self.pedidos[0]["auth"], f"Bearer {CHAVE}")
        self.assertIs(primeiro["store"], False)                                     # nada guardado lá (DEC-215)
        self.assertEqual(primeiro["model"], "gpt-6-luna")
        self.assertEqual([x.get("role") for x in primeiro["input"]], ["user", "assistant", "user"])
        # Os itens da resposta voltam inteiros, e o resultado vai pelo call_id
        self.assertEqual(segundo["input"][-3]["type"], "reasoning")
        self.assertEqual(segundo["input"][-1], {"type": "function_call_output", "call_id": "c1",
                                                "output": json.dumps({"ok": True})})

    async def test_fora_do_ar_sem_a_chave_no_log(self):
        async def executar(nome, args):
            return {}
        for status in (401, 429, 500):
            self.status = status
            with self.assertLogs("avx.cerebro_openai", logging.WARNING) as log:
                with self.assertRaises(CerebroForaDoAr):
                    await self.cerebro.conversar("i", [], "segredo do pedido", [], executar)
            self.assertNotIn(CHAVE, "".join(log.output))
            self.assertNotIn("segredo do pedido", "".join(log.output))
        await self.servidor.close()
        with self.assertRaises(CerebroForaDoAr):
            await self.cerebro.conversar("i", [], "x", [], executar)

    async def test_muitas_voltas_param(self):
        volta = {"output": [{"type": "function_call", "call_id": "c", "name": "aparelho", "arguments": "{}"}]}
        self.respostas = [volta] * 4

        async def executar(nome, args):
            return {"ok": True}
        texto = await self.cerebro.conversar("i", [], "x", [], executar)
        self.assertEqual(texto, "Não consegui terminar esse pedido. Peça uma coisa por vez.")
        self.assertEqual(len(self.pedidos), 4)


if __name__ == "__main__":
    unittest.main()
