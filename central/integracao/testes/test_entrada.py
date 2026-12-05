"""A entrada do celular (docs/fluxo/integracao.md, seção 2): o código, a chave, as tentativas e a saída."""

import unittest
from datetime import timedelta

from testes.base import entrar, montar

from avx.nucleo import regras
from avx.nucleo.entrada import resumo


class TesteEntrada(unittest.IsolatedAsyncioTestCase):
    async def asyncSetUp(self):
        self.integ, self.casa, self.arm, self.rel = montar()

    async def test_codigo_certo_da_chave_e_guarda_so_o_resumo(self):
        codigo = await self.integ.entradas.gerar_codigo("entrega", "(48) 99999-0001",
                                                        {"id": "marina", "nome": "Marina", "papel": "titular"})
        self.assertNotIn(codigo, str(self.arm.codigos))
        r = await self.integ.entrar("48 99999 0001", codigo)
        self.assertTrue(r["ok"])
        self.assertNotIn(r["chave"], str(self.arm.entradas))
        self.assertIn(resumo(r["chave"]), self.arm.entradas)
        sessao = await self.integ.entradas.conferir(r["chave"])
        self.assertEqual(sessao.papel, "titular")

    async def test_o_codigo_serve_uma_vez(self):
        codigo = await self.integ.entradas.gerar_codigo("convite", "4899990002",
                                                        {"id": "rafael", "nome": "Rafael", "papel": "morador"})
        self.assertTrue((await self.integ.entrar("4899990002", codigo))["ok"])
        self.assertFalse((await self.integ.entrar("4899990002", codigo))["ok"])

    async def test_o_codigo_e_daquele_celular(self):
        codigo = await self.integ.entradas.gerar_codigo("convite", "4899990002",
                                                        {"id": "rafael", "nome": "Rafael", "papel": "morador"})
        self.assertFalse((await self.integ.entrar("4899990003", codigo))["ok"])

    async def test_a_entrega_vence_em_1_hora_e_o_convite_em_7_dias(self):
        entrega = await self.integ.entradas.gerar_codigo("entrega", "4899990001",
                                                         {"id": "marina", "nome": "Marina", "papel": "titular"})
        convite = await self.integ.entradas.gerar_codigo("convite", "4899990002",
                                                         {"id": "rafael", "nome": "Rafael", "papel": "morador"})
        self.rel.andar(timedelta(hours=1, seconds=1))
        self.assertFalse((await self.integ.entrar("4899990001", entrega))["ok"])
        self.rel.andar(timedelta(days=6))
        self.assertTrue((await self.integ.entrar("4899990002", convite))["ok"])

    async def test_o_erro_tem_sempre_a_mesma_resposta(self):
        await self.integ.entradas.gerar_codigo("convite", "4899990002",
                                               {"id": "rafael", "nome": "Rafael", "papel": "morador"})
        na_casa = await self.integ.entrar("4899990002", "000000")
        fora_da_casa = await self.integ.entrar("4811112222", "000000")
        self.assertEqual(na_casa, fora_da_casa)
        self.assertEqual(na_casa["motivo"], regras.MOTIVO_CODIGO)

    async def test_erros_seguidos_no_celular_pedem_espera(self):
        codigo = await self.integ.entradas.gerar_codigo("convite", "4899990002",
                                                        {"id": "rafael", "nome": "Rafael", "papel": "morador"})
        errado = "000000" if codigo != "000000" else "111111"
        for _ in range(regras.TENTATIVAS_CELULAR):
            await self.integ.entrar("4899990002", errado)
        r = await self.integ.entrar("4899990002", codigo)
        self.assertEqual(r["motivo"], regras.MOTIVO_ESPERA)
        self.rel.andar(regras.ESPERA + timedelta(seconds=1))
        self.assertTrue((await self.integ.entrar("4899990002", codigo))["ok"])

    async def test_erros_na_central_inteira_pedem_espera(self):
        for i in range(regras.TENTATIVAS_CENTRAL):
            await self.integ.entrar(f"48900000{i:03d}", "000000")
        codigo = await self.integ.entradas.gerar_codigo("convite", "4899990002",
                                                        {"id": "rafael", "nome": "Rafael", "papel": "morador"})
        self.assertEqual((await self.integ.entrar("4899990002", codigo))["motivo"], regras.MOTIVO_ESPERA)

    async def test_erros_espalhados_no_tempo_nao_somam(self):
        codigo = await self.integ.entradas.gerar_codigo("convite", "4899990002",
                                                        {"id": "rafael", "nome": "Rafael", "papel": "morador"})
        for _ in range(regras.TENTATIVAS_CELULAR * 2):
            await self.integ.entrar("4899990002", "000000" if codigo != "000000" else "111111")
            self.rel.andar(regras.ESPERA + timedelta(minutes=1))
        self.assertTrue((await self.integ.entrar("4899990002", codigo))["ok"])

    async def test_a_entrada_sem_uso_por_um_ano_sai(self):
        chave = await entrar(self.integ, "convite", "4899990002", "Rafael", "morador")
        self.rel.andar(regras.ENTRADA_SEM_USO - timedelta(days=1))
        self.assertIsNotNone(await self.integ.entradas.conferir(chave))
        self.rel.andar(regras.ENTRADA_SEM_USO - timedelta(days=1))
        self.assertIsNotNone(await self.integ.entradas.conferir(chave))   # o uso de antes renovou o prazo
        self.rel.andar(regras.ENTRADA_SEM_USO + timedelta(days=1))
        self.assertIsNone(await self.integ.entradas.conferir(chave))

    async def test_chave_inventada_nao_entra(self):
        r = await self.integ.pedido("uma-chave-qualquer", "estado")
        self.assertFalse(r["ok"])
        self.assertTrue(r["entrar"])

    async def test_a_entrega_fecha_o_instalador(self):
        instalador = await entrar(self.integ, "instalador", "4899990009", "Caio", "instalador")
        self.assertIsNotNone(await self.integ.entradas.conferir(instalador))
        await entrar(self.integ, "entrega", "4899990001", "Marina", "titular")
        self.assertIsNone(await self.integ.entradas.conferir(instalador))

    async def test_tirar_a_pessoa_apaga_a_entrada(self):
        await entrar(self.integ, "entrega", "4899990001", "Marina", "titular")
        titular = await entrar(self.integ, "convite", "4899990004", "Ana", "titular")
        rafael = await entrar(self.integ, "convite", "4899990002", "Rafael", "morador")
        r = await self.integ.pedido(titular, "ajustar", ["tirar", {"pessoa": "rafael"}])
        self.assertTrue(r["ok"], r)
        self.assertIsNone(await self.integ.entradas.conferir(rafael))

    async def test_a_casa_fica_com_pelo_menos_um_titular(self):
        marina = await entrar(self.integ, "entrega", "4899990001", "Marina", "titular")
        r = await self.integ.pedido(marina, "ajustar", ["tirar", {"pessoa": "marina"}])
        self.assertFalse(r["ok"])

    async def test_entregar_a_casa_apaga_todas_as_entradas(self):
        marina = await entrar(self.integ, "entrega", "4899990001", "Marina", "titular")
        await self.integ.entregar_casa()
        self.assertIsNone(await self.integ.entradas.conferir(marina))

    async def test_codigos_com_papel_errado_nao_nascem(self):
        with self.assertRaises(ValueError):
            await self.integ.entradas.gerar_codigo("entrega", "4899990001",
                                                   {"id": "x", "nome": "X", "papel": "morador"})
        with self.assertRaises(ValueError):
            await self.integ.entradas.gerar_codigo("convite", "", {"id": "x", "nome": "X", "papel": "morador"})


if __name__ == "__main__":
    unittest.main()
