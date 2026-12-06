"""A entrada do celular (docs/fluxo/integracao.md, seção 2): o código, a chave, as tentativas e a saída."""

import unittest
from datetime import timedelta

from testes.base import entrar, montar

from avx.nucleo import regras
from avx.nucleo.entrada import resumo


class TesteEntrada(unittest.IsolatedAsyncioTestCase):
    async def novo_armazem(self):
        return None   # o armazém na memória; o test_banco.py dá o do Postgres

    async def asyncSetUp(self):
        self.integ, self.casa, self.arm, self.rel = montar(await self.novo_armazem())

    async def test_codigo_certo_da_chave_e_guarda_so_o_resumo(self):
        codigo = await self.integ.entradas.gerar_codigo("entrega", "(48) 99999-0001",
                                                        {"id": "marina", "nome": "Marina", "papel": "titular"})
        self.assertNotIn(codigo, str(await self.arm.codigos_do_celular("48999990001")))
        r = await self.integ.entrar("48 99999 0001", codigo)
        self.assertTrue(r["ok"])
        self.assertEqual((await self.arm.entrada(resumo(r["chave"])))["celular"], "48999990001")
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
        codigo = await self.integ.entradas.gerar_codigo("convite", "4899990003",
                                                        {"id": "bia", "nome": "Bia", "papel": "morador"})
        errado = "000000" if codigo != "000000" else "111111"
        na_casa = await self.integ.entrar("4899990003", errado)
        fora_da_casa = await self.integ.entrar("4811112222", errado)
        self.assertEqual(na_casa, fora_da_casa)
        self.assertEqual(na_casa["motivo"], regras.MOTIVO_CODIGO)
        self.assertEqual(na_casa["por"], "codigo")                       # o App AVX escolhe a tela por ele (DEC-201)

    async def test_erros_seguidos_no_celular_pedem_espera(self):
        codigo = await self.integ.entradas.gerar_codigo("convite", "4899990002",
                                                        {"id": "rafael", "nome": "Rafael", "papel": "morador"})
        errado = "000000" if codigo != "000000" else "111111"
        for _ in range(regras.TENTATIVAS_CELULAR):
            await self.integ.entrar("4899990002", errado)
        r = await self.integ.entrar("4899990002", codigo)
        self.assertEqual((r["motivo"], r["por"]), (regras.MOTIVO_ESPERA, "espera"))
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

    async def test_a_entrada_nao_vence_por_falta_de_uso(self):
        chave = await entrar(self.integ, "convite", "4899990002", "Rafael", "morador")
        self.rel.andar(timedelta(days=365 * 5))
        self.assertIsNotNone(await self.integ.entradas.conferir(chave))   # DEC-195: vale enquanto morar na casa
        guardada = await self.integ.entradas.armazem.entrada(resumo(chave))
        self.assertNotIn("usou", guardada)                                # e a Central não anota o uso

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
        r = await self.integ.pedido(titular, "ajustar", ["tirar", {"id": "rafael"}])
        self.assertTrue(r["ok"], r)
        self.assertIsNone(await self.integ.entradas.conferir(rafael))

    async def test_a_casa_fica_com_pelo_menos_um_titular(self):
        marina = await entrar(self.integ, "entrega", "4899990001", "Marina", "titular")
        r = await self.integ.pedido(marina, "ajustar", ["tirar", {"id": "marina"}])
        self.assertFalse(r["ok"])

    async def test_entregar_a_casa_apaga_todas_as_entradas(self):
        marina = await entrar(self.integ, "entrega", "4899990001", "Marina", "titular")
        await self.integ.entregar_casa()
        self.assertIsNone(await self.integ.entradas.conferir(marina))

    async def test_depois_da_entrega_o_codigo_do_instalador_nao_vale(self):
        codigo = await self.integ.entradas.gerar_codigo("instalador", "4899990009",
                                                        {"id": "caio", "nome": "Caio", "papel": "instalador"})
        await entrar(self.integ, "entrega", "4899990001", "Marina", "titular")
        self.assertFalse((await self.integ.entrar("4899990009", codigo))["ok"])

    async def test_quem_sai_leva_os_convites_pendentes(self):
        marina = await entrar(self.integ, "entrega", "4899990001", "Marina", "titular")
        rafael = await entrar(self.integ, "convite", "4899990002", "Rafael", "morador")
        convite = await self.integ.pedido(rafael, "ajustar", ["convidar", {"celular": "4899990005"}])
        await self.integ.pedido(marina, "ajustar", ["tirar", {"id": "rafael"}])
        self.assertFalse((await self.integ.entrar("4899990005", convite["codigo"]))["ok"])

    async def test_o_codigo_novo_substitui_o_anterior(self):
        p = {"id": "bia", "nome": "Bia", "papel": "morador"}
        velho = await self.integ.entradas.gerar_codigo("convite", "4899990005", p)
        novo = await self.integ.entradas.gerar_codigo("convite", "4899990005", p)
        if velho != novo:
            self.assertFalse((await self.integ.entrar("4899990005", velho))["ok"])
        self.assertTrue((await self.integ.entrar("4899990005", novo))["ok"])

    async def test_dois_pedidos_ao_mesmo_tempo_nao_usam_o_codigo_duas_vezes(self):
        import asyncio
        arm = self.arm
        original = arm.codigos_do_celular

        async def devagar(celular):           # um armazém que cede a vez, como o do Postgres
            lista = await original(celular)
            await asyncio.sleep(0)
            return lista
        arm.codigos_do_celular = devagar
        codigo = await self.integ.entradas.gerar_codigo("convite", "4899990005",
                                                        {"id": "bia", "nome": "Bia", "papel": "morador"})
        r = await asyncio.gather(self.integ.entrar("4899990005", codigo), self.integ.entrar("4899990005", codigo))
        self.assertEqual(sorted(x["ok"] for x in r), [False, True])

    async def test_codigos_com_papel_errado_nao_nascem(self):
        with self.assertRaises(ValueError):
            await self.integ.entradas.gerar_codigo("entrega", "4899990001",
                                                   {"id": "x", "nome": "X", "papel": "morador"})
        with self.assertRaises(ValueError):
            await self.integ.entradas.gerar_codigo("convite", "", {"id": "x", "nome": "X", "papel": "morador"})


if __name__ == "__main__":
    unittest.main()
