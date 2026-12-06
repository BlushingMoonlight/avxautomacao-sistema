"""A porta própria da integração (porta.py): a entrada, os pedidos com a chave, o caminho do servidor e o "dentro de
casa ou fora" pelo endereço do túnel. Precisa do aiohttp, o mesmo do Home Assistant; a Action instala e exige
(AVX_EXIGIR_AIOHTTP=1), e na máquina sem ele estes testes são pulados."""

import os
import unittest
from types import SimpleNamespace

from testes.base import entrar, montar

try:
    from aiohttp.test_utils import TestClient, TestServer

    from avx import porta
    TEM_AIOHTTP = True
except ImportError:
    TEM_AIOHTTP = False
    if os.environ.get("AVX_EXIGIR_AIOHTTP") == "1":
        raise

CHAVE_SERVIDOR = "chave-de-teste-do-servidor"


@unittest.skipUnless(TEM_AIOHTTP, "sem o aiohttp nesta máquina")
class TestePorta(unittest.IsolatedAsyncioTestCase):
    async def asyncSetUp(self):
        self.integ, self.casa, self.arm, self.rel = montar()
        self.cliente = TestClient(TestServer(porta.criar_app(self.integ, CHAVE_SERVIDOR, sinal_de_vida=0.05)))
        await self.cliente.start_server()

    async def asyncTearDown(self):
        await self.cliente.close()

    async def test_entrar_e_pedir(self):
        codigo = await self.integ.entradas.gerar_codigo("entrega", "4899990001",
                                                        {"id": "marina", "nome": "Marina", "papel": "titular"})
        r = await self.cliente.post("/avx/v1/entrar", json={"celular": "4899990001", "codigo": codigo})
        chave = (await r.json())["chave"]
        r = await self.cliente.post("/avx/v1/pedido/estado", json={},
                                    headers={"Authorization": f"Bearer {chave}"})
        self.assertEqual(r.status, 200)
        self.assertEqual((await r.json())["estado"]["pessoa"]["nome"], "Marina")
        self.assertEqual(r.headers["Access-Control-Allow-Origin"], "https://app.avxautomacao.com.br")
        r = await self.cliente.post("/avx/v1/pedido/aparelho", json={"args": ["luz-teto", {"ligado": False}]},
                                    headers={"Authorization": f"Bearer {chave}"})
        self.assertTrue((await r.json())["ok"])

    async def test_sem_chave_pede_para_entrar(self):
        r = await self.cliente.post("/avx/v1/pedido/estado", json={})
        self.assertEqual(r.status, 401)
        self.assertTrue((await r.json())["entrar"])

    async def test_o_pedido_estranho(self):
        r = await self.cliente.post("/avx/v1/entrar", data="não é json")
        self.assertEqual(r.status, 400)
        r = await self.cliente.post("/avx/v1/pedido/estado", data="[1, 2]")
        self.assertEqual(r.status, 400)
        r = await self.cliente.post("/avx/v1/entrar", data="x" * (porta.TAMANHO_MAXIMO + 1))
        self.assertEqual(r.status, 413)
        r = await self.cliente.post("/avx/v1/pedido/estado", data="x" * (porta.TAMANHO_MAXIMO + 1))
        self.assertEqual(r.status, 413)
        # Só o pedido ao mordomo leva a voz, até 2 MB (DEC-217)
        voz = '{"args": ["", {"voz": {"audio": "' + "x" * (porta.TAMANHO_MAXIMO * 4) + '"}}]}'
        r = await self.cliente.post("/avx/v1/pedido/pedir", data=voz)
        self.assertEqual(r.status, 401)                                   # passou do tamanho; falta a chave
        r = await self.cliente.post("/avx/v1/pedido/pedir", data="x" * (porta.VOZ_MAXIMA + 1))
        self.assertEqual(r.status, 413)
        # E a voz do WhatsApp, que o n8n repassa pelo caminho do servidor (DEC-219)
        r = await self.cliente.post("/avx/v1/servidor/whatsapp", data="x" * (porta.TAMANHO_MAXIMO * 4))
        self.assertEqual(r.status, 403)                                   # passou do tamanho; só pelo túnel
        r = await self.cliente.post("/avx/v1/servidor/whatsapp", data="x" * (porta.VOZ_MAXIMA + 1))
        self.assertEqual(r.status, 413)
        r = await self.cliente.post("/avx/v1/servidor/papel", data="x" * (porta.TAMANHO_MAXIMO + 1))
        self.assertEqual(r.status, 413)

    async def test_o_servidor_so_pelo_tunel_e_com_a_chave(self):
        # O cliente do teste vem de 127.0.0.1, da rede da casa: nem com a chave certa ele chega ao caminho do servidor.
        r = await self.cliente.post("/avx/v1/servidor/mensalidade", json={"ativa": True},
                                    headers={"Authorization": f"Bearer {CHAVE_SERVIDOR}"})
        self.assertEqual(r.status, 403)
        self.assertFalse(self.integ.mensalidade)

    async def test_o_ouvir_sem_chave(self):
        r = await self.cliente.get("/avx/v1/ouvir")
        self.assertEqual(r.status, 401)

    async def test_o_ouvir_avisa(self):
        chave = await entrar(self.integ, "entrega", "4899990001", "Marina", "titular")
        r = await self.cliente.get("/avx/v1/ouvir", headers={"Authorization": f"Bearer {chave}"})
        self.assertEqual(r.status, 200)
        self.integ.mudou()
        self.assertEqual(await r.content.readline(), b"mudou\n")
        self.assertEqual(await r.content.readline(), b".\n")         # o sinal de vida
        r.close()

    async def test_quem_sai_para_de_ouvir(self):
        chave = await entrar(self.integ, "entrega", "4899990001", "Marina", "titular")
        r = await self.cliente.get("/avx/v1/ouvir", headers={"Authorization": f"Bearer {chave}"})
        await self.integ.entregar_casa()
        self.assertEqual(await r.content.read(), b"")                     # a ligação fecha sem mais nada
        r.close()

    async def test_um_teto_de_ligacoes_por_chave(self):
        chave = await entrar(self.integ, "entrega", "4899990001", "Marina", "titular")
        abertas = [await self.cliente.get("/avx/v1/ouvir", headers={"Authorization": f"Bearer {chave}"})
                   for _ in range(porta.OUVINTES_POR_CHAVE)]
        r = await self.cliente.get("/avx/v1/ouvir", headers={"Authorization": f"Bearer {chave}"})
        self.assertEqual(r.status, 429)
        for x in abertas:
            x.close()

    async def test_a_chave_do_servidor_estranha_nao_derruba(self):
        r = await self.cliente.post("/avx/v1/servidor/papel", json={},
                                    headers={"Authorization": "Bearer chave-com-ç-e-ã"})
        self.assertEqual(r.status, 403)


@unittest.skipUnless(TEM_AIOHTTP, "sem o aiohttp nesta máquina")
class TesteCaminho(unittest.TestCase):
    def test_dentro_ou_fora(self):
        via = lambda ip: porta._via(SimpleNamespace(remote=ip))  # noqa: E731
        self.assertEqual(via("100.64.0.7"), "fora")
        self.assertEqual(via("100.127.255.1"), "fora")
        self.assertEqual(via("fd7a:115c:a1e0::7"), "fora")             # o túnel em IPv6
        self.assertEqual(via("::ffff:100.64.0.7"), "fora")             # o IPv4 do túnel dentro do IPv6
        self.assertEqual(via("192.168.0.20"), "casa")
        self.assertEqual(via("fe80::1"), "casa")
        self.assertIsNone(via("172.30.32.5"))                           # a rede dos complementos não é a casa
        self.assertIsNone(via("200.150.10.1"))                          # um IPv4 público
        self.assertIsNone(via("2804:14c::1"))                           # um IPv6 público
        self.assertIsNone(via(None))
        self.assertIsNone(via("não é endereço"))


if __name__ == "__main__":
    unittest.main()
