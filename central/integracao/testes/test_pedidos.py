"""O caminho de cada pedido (docs/fluxo/integracao.md, seção 3): o papel, os ambientes liberados, as cenas, a
segurança, o acesso de fora e os ajustes."""

import unittest

from testes.base import cena_guardada, entrar, montar


class TestePedidos(unittest.IsolatedAsyncioTestCase):
    async def novo_armazem(self):
        return None   # o armazém na memória; o test_banco.py dá o do Postgres

    async def asyncSetUp(self):
        self.integ, self.casa, self.arm, self.rel = montar(await self.novo_armazem())
        self.marina = await entrar(self.integ, "entrega", "4899990001", "Marina", "titular")
        self.rafael = await entrar(self.integ, "convite", "4899990002", "Rafael", "morador")
        self.theo = await entrar(self.integ, "convite", "4899990003", "Theo", "limites",
                                 ambientes=["quarto-theo"], quarto="quarto-theo")
        self.mudou = 0
        self.integ.ouvir(self._contar)

    def _contar(self):
        self.mudou += 1

    async def estado(self, chave, via="casa"):
        r = await self.integ.pedido(chave, "estado", via=via)
        self.assertTrue(r["ok"], r)
        return r["estado"]

    # O estado da casa
    async def test_o_titular_ve_a_casa_toda(self):
        e = await self.estado(self.marina)
        self.assertEqual([a["id"] for a in e["ambientes"]], ["living", "cozinha", "quarto-theo"])
        self.assertEqual(e["pessoa"], {"nome": "Marina", "papel": "titular"})
        self.assertEqual({c["id"] for c in e["cenas"]}, {"jantar", "sair", "estudar"})
        self.assertEqual(e["rede"], "casa")

    async def test_o_morador_com_limites_ve_so_o_que_e_dele(self):
        e = await self.estado(self.theo)
        self.assertEqual([a["id"] for a in e["ambientes"]], ["quarto-theo"])
        self.assertEqual([c["id"] for c in e["cenas"]], ["estudar"])     # "Sair" toca a casa toda
        self.assertEqual(e["seguranca"]["portas"], [])
        self.assertEqual([c["id"] for c in e["seguranca"]["cameras"]], [])
        self.assertEqual(e["pessoa"]["quarto"], "quarto-theo")

    async def test_a_cena_diz_onde_fica(self):
        cenas = {c["id"]: c for c in (await self.estado(self.marina))["cenas"]}
        self.assertEqual(cenas["jantar"]["onde"], "Living e cozinha")
        self.assertEqual(cenas["sair"]["onde"], "A casa toda")
        self.assertEqual(cenas["jantar"]["estados"][0]["nome"], "Luz do teto")

    async def test_sem_favoritas_vem_as_da_casa(self):
        e = await self.estado(self.marina)
        self.assertTrue(e["favoritasDaCasa"])
        self.assertEqual([c["id"] for c in e["favoritas"]], ["sair"])

    async def test_o_instalador_nao_tem_mordomo(self):
        caio = await entrar(self.integ, "instalador", "4899990009", "Caio", "instalador")
        e = await self.estado(caio)
        self.assertIsNone(e["mordomo"])
        self.assertEqual(e["seguranca"]["cameras"], [])

    async def test_a_situacao_do_mordomo(self):
        self.assertEqual((await self.estado(self.marina))["mordomo"]["situacao"], "sem-mensalidade")
        self.integ.mensalidade = True
        self.assertEqual((await self.estado(self.marina))["mordomo"]["situacao"], "sem-consentimento")
        self.integ.internet = False
        e = await self.estado(self.marina)
        self.assertEqual(e["mordomo"]["situacao"], "sem-internet")
        self.assertEqual(e["rede"], "sem-internet")

    # Os aparelhos
    async def test_o_comando_vai_ao_home_assistant(self):
        r = await self.integ.pedido(self.rafael, "aparelho", ["luz-cozinha", {"ligado": True, "brilho": 40}])
        self.assertTrue(r["ok"], r)
        self.assertIn(("luz-cozinha", {"ligado": True, "brilho": 40}), self.casa.comandos)
        self.assertEqual(self.mudou, 1)

    async def test_o_com_limites_so_comanda_o_quarto_dele(self):
        self.assertTrue((await self.integ.pedido(self.theo, "aparelho", ["luz-theo", {"ligado": False}]))["ok"])
        r = await self.integ.pedido(self.theo, "aparelho", ["luz-teto", {"ligado": False}])
        self.assertFalse(r["ok"])
        self.assertNotIn(("luz-teto", {"ligado": False}), self.casa.comandos)

    async def test_o_comando_estranho_volta(self):
        for comando in ({"apagar_tudo": True}, {"brilho": 300}, {"ligado": "sim"}, {}, "ligar"):
            r = await self.integ.pedido(self.marina, "aparelho", ["luz-teto", comando])
            self.assertFalse(r["ok"], comando)
        self.assertEqual(self.casa.comandos, [])

    async def test_o_aparelho_que_nao_responde(self):
        self.casa.mudos.add("luz-teto")
        r = await self.integ.pedido(self.marina, "aparelho", ["luz-teto", {"ligado": False}])
        self.assertEqual(r, {"ok": False, "motivo": "Luz do teto não respondeu."})

    async def test_pedido_incompleto(self):
        self.assertFalse((await self.integ.pedido(self.marina, "aparelho", ["luz-teto"]))["ok"])
        self.assertFalse((await self.integ.pedido(self.marina, "inventado", []))["ok"])

    # As cenas
    async def test_ligar_em_parte(self):
        self.casa.mudos.add("luz-cozinha")
        r = await self.integ.pedido(self.marina, "ligarCena", ["jantar"])
        self.assertFalse(r["ok"])
        self.assertTrue(r["parcial"])
        self.assertIn("luz da bancada", r["motivo"])

    async def test_a_porta_da_cena_so_com_o_sim(self):
        r = await self.integ.pedido(self.marina, "salvarCena",
                                    [{"nome": "Viajar", "estados": [{"id": "luz-teto", "ligado": False}],
                                      "porta": {"trancar": True, "armar": True}}])
        self.assertTrue(r["ok"], r)
        await self.integ.pedido(self.marina, "ligarCena", ["viajar"])
        self.assertFalse(self.casa.seg["portas"][0]["trancada"])
        await self.integ.pedido(self.marina, "ligarCena", ["viajar", {"porta": True}])
        self.assertTrue(self.casa.seg["portas"][0]["trancada"])
        self.assertEqual(self.casa.seg["alarme"]["estado"], "armado")

    async def test_quem_muda_cada_cena(self):
        r = await self.integ.pedido(self.rafael, "salvarCena", [{"id": "jantar", "nome": "Jantar",
                                                                 "estados": [{"id": "luz-teto", "ligado": True}]}])
        self.assertFalse(r["ok"])                                         # a de entrega não é do morador
        r = await self.integ.pedido(self.rafael, "salvarCena", [{"nome": "Café da manhã",
                                                                 "estados": [{"id": "luz-cozinha", "ligado": True}]}])
        self.assertEqual(r, {"ok": True, "id": "cafe-da-manha"})
        cena = await cena_guardada(self.arm, "cafe-da-manha")
        self.assertEqual((cena["origem"], cena["dono"]), ("familia", "Rafael"))
        self.assertFalse((await self.integ.pedido(self.theo, "salvarCena", [{"nome": "X", "estados": []}]))["ok"])
        self.assertTrue((await self.integ.pedido(self.marina, "apagarCena", ["cafe-da-manha"]))["ok"])

    async def test_o_instalador_monta_as_cenas_de_entrega(self):
        caio = await entrar(self.integ, "instalador", "4899990009", "Caio", "instalador")
        r = await self.integ.pedido(caio, "salvarCena", [{"nome": "Chegar",
                                                          "estados": [{"id": "luz-teto", "ligado": True}]}])
        self.assertTrue(r["ok"], r)
        self.assertIn("chegar", [c["id"] for c in self.casa.entrega])
        self.assertIsNone(await cena_guardada(self.arm, "chegar"))
        self.assertNotIn("deFora", r)                                      # entrou tudo

    async def test_o_clima_sem_modo_fica_de_fora_da_cena_de_entrega(self):
        # DEC-198: o resto da cena fica guardado, e a resposta diz qual aparelho ficou de fora
        caio = await entrar(self.integ, "instalador", "4899990009", "Caio", "instalador")
        self.casa.sem_modo.add("clima-living")
        estados = [{"id": "luz-teto", "ligado": True}, {"id": "clima-living", "ligado": True}]
        r = await self.integ.pedido(caio, "salvarCena", [{"nome": "Chegar", "estados": estados}])
        self.assertEqual(r, {"ok": True, "id": "chegar", "deFora": ["clima-living"]})
        guardada = next(c for c in self.casa.entrega if c["id"] == "chegar")
        self.assertEqual([e["id"] for e in guardada["estados"]], ["luz-teto"])
        # Só o clima: nada a guardar, e a cena não nasce
        r = await self.integ.pedido(caio, "salvarCena", [{"nome": "Só o ar", "estados": estados[1:]}])
        self.assertFalse(r["ok"])
        self.assertNotIn("so-o-ar", [c["id"] for c in self.casa.entrega])

    async def test_a_cena_da_familia_guarda_o_clima(self):
        self.casa.sem_modo.add("clima-living")
        r = await self.integ.pedido(self.marina, "salvarCena", [{"nome": "Calor", "estados": [
            {"id": "clima-living", "ligado": True}]}])
        self.assertEqual(r, {"ok": True, "id": "calor"})
        self.assertEqual((await cena_guardada(self.arm, "calor"))["estados"], [{"id": "clima-living", "ligado": True}])

    async def test_ate_4_favoritas(self):
        for nome in ("A", "B", "C"):
            await self.integ.pedido(self.marina, "salvarCena", [{"nome": nome,
                                                                 "estados": [{"id": "luz-teto", "ligado": True}]}])
        for id_ in ("a", "b", "c", "jantar"):
            self.assertTrue((await self.integ.pedido(self.marina, "favorita", [id_, True]))["ok"])
        self.assertFalse((await self.integ.pedido(self.marina, "favorita", ["sair", True]))["ok"])
        e = await self.estado(self.marina)
        self.assertFalse(e["favoritasDaCasa"])
        self.assertEqual(e["favoritasDaPessoa"], ["a", "b", "c", "jantar"])
        self.assertEqual((await self.estado(self.rafael))["favoritasDaPessoa"], [])  # cada um, as dele

    async def test_o_com_limites_nao_favorita_o_que_nao_ve(self):
        self.assertFalse((await self.integ.pedido(self.theo, "favorita", ["jantar", True]))["ok"])
        self.assertTrue((await self.integ.pedido(self.theo, "favorita", ["estudar", True]))["ok"])

    async def test_a_cena_do_mordomo_roda_sozinha_so_com_o_sim_do_titular(self):
        await self.arm.gravar_cena({"id": "leitura", "nome": "Leitura", "origem": "mordomo",
                                    "estados": [{"id": "luz-teto", "brilho": 40}],
                                    "sozinha": {"sim": False, "dias": "todo dia", "hora": "21:00"}})
        self.assertFalse((await self.integ.pedido(self.rafael, "sozinha", ["leitura", True]))["ok"])
        self.assertTrue((await self.integ.pedido(self.marina, "sozinha", ["leitura", True]))["ok"])
        self.assertTrue((await cena_guardada(self.arm, "leitura"))["sozinha"]["sim"])

    # A segurança
    async def test_a_porta_e_dos_adultos(self):
        self.assertFalse((await self.integ.pedido(self.theo, "porta", ["porta-frente", True]))["ok"])
        self.assertTrue((await self.integ.pedido(self.rafael, "porta", ["porta-frente", True]))["ok"])
        self.casa.mudos.add("porta-frente")
        r = await self.integ.pedido(self.rafael, "porta", ["porta-frente", False])
        self.assertEqual(r["motivo"], "A porta da frente não respondeu. Ela continua trancada.")

    async def test_a_sirene_e_so_do_titular(self):
        self.assertFalse((await self.integ.pedido(self.rafael, "sirene", [False]))["ok"])
        self.assertTrue((await self.integ.pedido(self.marina, "sirene", [False]))["ok"])

    async def test_o_teste_e_so_do_instalador(self):
        self.assertFalse((await self.integ.pedido(self.marina, "testar", ["porta-frente"]))["ok"])
        caio = await entrar(self.integ, "instalador", "4899990009", "Caio", "instalador")
        self.assertTrue((await self.integ.pedido(caio, "testar", ["porta-frente"]))["ok"])
        self.assertTrue((await self.integ.pedido(caio, "testar", ["alarme"]))["ok"])
        self.assertFalse((await self.integ.pedido(caio, "porta", ["porta-frente", True]))["ok"])

    # O acesso de fora (DEC-032)
    async def test_de_fora_so_com_a_mensalidade_e_so_os_adultos(self):
        r = await self.integ.pedido(self.marina, "estado", via="fora")
        self.assertEqual(r["por"], "fora")                # o App AVX tenta por dentro, sem apagar a entrada (DEC-201)
        self.assertNotIn("entrar", r)
        e = r["estado"]                                   # só o porquê, nada da casa (DEC-011)
        self.assertEqual((e["rede"], e["mensalidade"], e["ambientes"], e["cenas"]), ("fora", False, [], []))
        r = await self.integ.pedido(self.marina, "porta", ["porta-entrada", True], via="fora")
        self.assertEqual((r["ok"], r["por"]), (False, "fora"))
        self.integ.mensalidade = True
        self.assertEqual((await self.estado(self.marina, via="fora"))["rede"], "fora")
        r = await self.integ.pedido(self.theo, "estado", via="fora")
        self.assertEqual((r["ok"], r["por"]), (False, "fora"))
        self.assertEqual(await self.integ.papel_da_chave(self.theo), "limites")
        self.assertIsNone(await self.integ.papel_da_chave("inventada"))

    async def test_a_primeira_entrada_pelo_portao(self):
        r = await self.integ.pedido(self.marina, "ajustar", ["convidar", {"celular": "4899990006",
                                                                          "papel": "limites"}])
        r2 = await self.integ.pedido(self.marina, "ajustar", ["convidar", {"celular": "4899990007"}])
        sem = await self.integ.entrar("4899990007", r2["codigo"], via="fora")
        self.assertEqual((sem["ok"], sem["por"]), (False, "mensalidade"))                   # sem mensalidade
        self.integ.mensalidade = True
        crianca = await self.integ.entrar("4899990006", r["codigo"], via="fora")
        self.assertEqual((crianca["ok"], crianca["por"]), (False, "dentro"))                # a criança
        self.assertTrue((await self.integ.entrar("4899990006", r["codigo"]))["ok"])   # o código continua valendo
        self.assertTrue((await self.integ.entrar("4899990007", r2["codigo"], via="fora"))["ok"])

    def test_quem_ouve_de_fora(self):
        self.assertFalse(self.integ.pode_ouvir("titular", "fora"))       # sem mensalidade
        self.integ.mensalidade = True
        self.assertTrue(self.integ.pode_ouvir("titular", "fora"))
        self.assertFalse(self.integ.pode_ouvir("limites", "fora"))
        self.assertTrue(self.integ.pode_ouvir("limites", "casa"))
        self.assertFalse(self.integ.pode_ouvir(None, "casa"))

    # Os ajustes e o que ainda não está ligado
    async def test_convidar_no_formato_do_app(self):
        r = await self.integ.pedido(self.rafael, "ajustar", ["convidar", {"celular": "(48) 99999-0005",
                                                                          "papel": "morador"}])
        self.assertTrue(r["ok"], r)
        self.assertIn(r["codigo"], r["texto"])
        # O link leva o tipo, o código da Central e o código depois do "#" (DEC-198, DEC-201)
        self.assertEqual(r["link"], f"https://app.avxautomacao.com.br/#/entrar/convite/AVX-0142/{r['codigo']}")
        self.assertIn(r["link"], r["texto"])
        chave = (await self.integ.entrar("(48) 99999-0005", r["codigo"]))["chave"]
        self.assertEqual((await self.integ.entradas.conferir(chave)).papel, "morador")

    async def test_o_convite_com_limites_entra_com_limites(self):
        r = await self.integ.pedido(self.rafael, "ajustar", ["convidar", {"celular": "4899990006",
                                                                          "papel": "limites"}])
        self.assertFalse(r["ok"])                                         # só o titular põe limites
        r = await self.integ.pedido(self.marina, "ajustar", ["convidar", {"celular": "4899990006",
                                                                          "papel": "limites"}])
        chave = (await self.integ.entrar("4899990006", r["codigo"]))["chave"]
        sessao = await self.integ.entradas.conferir(chave)
        self.assertEqual((sessao.papel, sessao.ambientes()), ("limites", set()))
        self.assertFalse((await self.integ.pedido(chave, "porta", ["porta-frente", False]))["ok"])

    async def test_o_convite_estranho(self):
        for dados in ({"celular": "1"}, {"celular": "4899990006", "papel": "titular"}, None, ["x"]):
            self.assertFalse((await self.integ.pedido(self.marina, "ajustar", ["convidar", dados]))["ok"], dados)
        self.assertFalse((await self.integ.pedido(self.theo, "ajustar", ["convidar",
                                                                         {"celular": "4899990007"}]))["ok"])

    async def test_tirar_no_formato_do_app(self):
        self.assertTrue((await self.integ.pedido(self.marina, "ajustar", ["tirar", {"id": "rafael"}]))["ok"])
        self.assertFalse((await self.integ.pedido(self.rafael, "estado"))["ok"])
        self.assertFalse((await self.integ.pedido(self.theo, "ajustar", ["tirar", {"id": "marina"}]))["ok"])

    # J1 e J1a: as pessoas e os convites
    async def ajustar(self, chave, oque, dados):
        return await self.integ.pedido(chave, "ajustar", [oque, dados])

    async def test_os_ajustes_vem_no_formato_inteiro(self):
        for chave in (self.marina, self.rafael, self.theo):
            aj = (await self.estado(chave))["ajustes"]
            for k in ("eu", "mensalidade", "mordomo", "central", "avisos", "consentimentos", "lembra"):
                self.assertIn(k, aj)
            self.assertEqual(aj["avisos"]["silencio"], ["22:00", "07:00"])
            self.assertEqual(aj["central"]["codigo"], "AVX-0142")
            self.assertIn("versao", aj["central"])
        aj = (await self.estado(self.theo))["ajustes"]
        self.assertNotIn("pessoas", aj)
        self.assertNotIn("convites", aj)

    async def test_as_pessoas_sem_o_celular(self):
        aj = (await self.estado(self.marina))["ajustes"]
        self.assertEqual([(x["id"], x["papel"]) for x in aj["pessoas"]],
                         [("marina", "titular"), ("rafael", "morador"), ("theo", "limites")])
        self.assertEqual(aj["pessoas"][2]["ambientes"], ["quarto-theo"])
        self.assertNotIn("4899990001", str(aj))
        caio = await entrar(self.integ, "instalador", "4899990009", "Caio", "instalador")
        self.assertNotIn("caio", [x["id"] for x in (await self.estado(self.marina))["ajustes"]["pessoas"]])
        self.assertNotIn("pessoas", (await self.estado(caio))["ajustes"])

    async def test_os_convites_pendentes(self):
        await self.ajustar(self.rafael, "convidar", {"celular": "4899990061"})
        await self.ajustar(self.marina, "convidar", {"celular": "4899990072", "papel": "limites"})
        da_marina = (await self.estado(self.marina))["ajustes"]["convites"]
        self.assertEqual(sorted((c["final"], c["papel"], c["porNome"]) for c in da_marina),
                         [("61", "morador", "Rafael"), ("72", "limites", "Marina")])
        self.assertTrue(all(c["vence"].startswith("2026-") for c in da_marina))
        do_rafael = (await self.estado(self.rafael))["ajustes"]["convites"]
        self.assertEqual([c["final"] for c in do_rafael], ["61"])

    async def test_cancelar_o_convite(self):
        r = await self.ajustar(self.rafael, "convidar", {"celular": "4899990061"})
        codigo = r["codigo"]
        id_ = (await self.estado(self.marina))["ajustes"]["convites"][0]["id"]
        self.assertFalse((await self.ajustar(self.rafael, "cancelar-convite", {"id": id_}))["ok"])   # só o titular
        self.assertTrue((await self.ajustar(self.marina, "cancelar-convite", {"id": id_}))["ok"])
        self.assertEqual((await self.estado(self.marina))["ajustes"]["convites"], [])
        self.assertFalse((await self.integ.entrar("4899990061", codigo))["ok"])
        self.assertFalse((await self.ajustar(self.marina, "cancelar-convite", {"id": id_}))["ok"])

    async def test_reenviar_o_convite(self):
        antigo = (await self.ajustar(self.rafael, "convidar", {"celular": "4899990061"}))["codigo"]
        id_ = (await self.estado(self.rafael))["ajustes"]["convites"][0]["id"]
        self.assertFalse((await self.ajustar(self.marina, "reenviar-convite", {"id": id_}))["ok"])   # só quem convidou
        r = await self.ajustar(self.rafael, "reenviar-convite", {"id": id_})
        self.assertTrue(r["ok"], r)
        self.assertIn("/#/entrar/convite/AVX-0142/" + r["codigo"], r["texto"])
        self.assertEqual(len((await self.estado(self.rafael))["ajustes"]["convites"]), 1)
        if antigo != r["codigo"]:
            self.assertFalse((await self.integ.entrar("4899990061", antigo))["ok"])
        self.assertTrue((await self.integ.entrar("4899990061", r["codigo"]))["ok"])
        self.assertEqual((await self.estado(self.rafael))["ajustes"]["convites"], [])

    async def test_quem_passou_a_titularidade_nao_reenvia_o_convite_com_limites(self):
        await self.ajustar(self.marina, "convidar", {"celular": "4899990072", "papel": "limites"})
        id_ = (await self.estado(self.marina))["ajustes"]["convites"][0]["id"]
        self.assertTrue((await self.ajustar(self.marina, "titularidade", {"id": "rafael"}))["ok"])
        self.assertFalse((await self.ajustar(self.marina, "reenviar-convite", {"id": id_}))["ok"])

    # J2: as regras da instalação
    async def test_as_regras(self):
        for chave in (self.marina, self.rafael):
            self.assertEqual([r["id"] for r in (await self.estado(chave))["ajustes"]["regras"]], ["luz-sol"])
        self.assertNotIn("regras", (await self.estado(self.theo))["ajustes"])
        self.assertFalse((await self.ajustar(self.rafael, "regra", {"id": "luz-sol", "ligada": False}))["ok"])
        self.assertTrue((await self.ajustar(self.marina, "regra", {"id": "luz-sol", "ligada": False}))["ok"])
        self.assertFalse((await self.estado(self.marina))["ajustes"]["regras"][0]["ligada"])
        self.assertFalse((await self.ajustar(self.marina, "regra", {"id": "outra", "ligada": True}))["ok"])
        self.assertFalse((await self.ajustar(self.marina, "regra", {"id": "luz-sol", "ligada": "sim"}))["ok"])
        self.casa.mudos.add("luz-sol")
        r = await self.ajustar(self.marina, "regra", {"id": "luz-sol", "ligada": True})
        self.assertEqual(r["motivo"], "A regra não respondeu. Tente de novo daqui a pouco.")
        self.casa.automacoes[0]["responde"] = False
        r = await self.ajustar(self.marina, "regra", {"id": "luz-sol", "ligada": True})
        self.assertEqual(r["motivo"], "A Central não acha esta regra agora. Tente de novo daqui a pouco.")

    # J3: os avisos de cada pessoa
    async def test_os_avisos_de_comeco(self):
        av = (await self.estado(self.marina))["ajustes"]["avisos"]
        self.assertEqual(av, {"silencio": ["22:00", "07:00"], "cena": {"app": True, "mensagem": False},
                              "agiu": {"app": True, "mensagem": False},
                              "casa-vazia": {"app": True, "mensagem": False}, "lembrete": True})
        self.assertEqual(set((await self.estado(self.rafael))["ajustes"]["avisos"]), {"silencio", "agiu", "casa-vazia"})
        self.assertEqual((await self.estado(self.theo))["ajustes"]["avisos"], {"silencio": ["22:00", "07:00"]})

    async def test_mudar_os_avisos(self):
        self.assertTrue((await self.ajustar(self.rafael, "aviso", {"tipo": "agiu", "canal": "mensagem", "sim": True}))["ok"])
        self.assertTrue((await self.ajustar(self.rafael, "silencio", {"horario": "23:00-08:00"}))["ok"])
        av = (await self.estado(self.rafael))["ajustes"]["avisos"]
        self.assertEqual((av["agiu"], av["silencio"]), ({"app": True, "mensagem": True}, ["23:00", "08:00"]))
        self.assertEqual((await self.estado(self.marina))["ajustes"]["avisos"]["silencio"], ["22:00", "07:00"])
        self.assertTrue((await self.ajustar(self.theo, "silencio", {"horario": "21:00-07:00"}))["ok"])
        self.assertTrue((await self.ajustar(self.marina, "lembrete", {"sim": False}))["ok"])
        self.assertFalse((await self.estado(self.marina))["ajustes"]["avisos"]["lembrete"])

    async def test_os_avisos_que_nao_se_mudam(self):
        for chave, oque, dados in [
            (self.rafael, "aviso", {"tipo": "cena", "canal": "app", "sim": False}),       # a cena é do titular
            (self.marina, "aviso", {"tipo": "seguranca", "canal": "app", "sim": False}),  # não se desliga (DEC-051)
            (self.marina, "silencio", {"horario": "22:00-22:00"}),                       # começo igual ao fim
            (self.marina, "aviso", {"tipo": "agiu", "canal": "sms", "sim": True}),
            (self.marina, "aviso", {"tipo": "agiu", "canal": "app", "sim": "nao"}),
            (self.theo, "aviso", {"tipo": "agiu", "canal": "app", "sim": False}),
            (self.marina, "silencio", {"horario": "25:00-07:00"}),
            (self.marina, "silencio", {"horario": "22:00"}),
            (self.rafael, "lembrete", {"sim": False}),
        ]:
            self.assertFalse((await self.ajustar(chave, oque, dados))["ok"], (oque, dados))

    async def test_os_avisos_saem_com_a_pessoa(self):
        await self.ajustar(self.rafael, "silencio", {"horario": "23:00-08:00"})
        await self.ajustar(self.marina, "tirar", {"id": "rafael"})
        self.assertIsNone(await self.arm.avisos_de("rafael"))

    # Os consentimentos (J4 e, da criança, J1a)
    async def test_o_consentimento_da_propria_pessoa(self):
        self.integ.mensalidade = True
        e = await self.estado(self.rafael)
        self.assertEqual(e["ajustes"]["consentimentos"], {"mordomo": False, "mensagens": False, "localizacao": False})
        self.assertFalse(e["seguranca"]["fotoAutorizada"])
        self.assertTrue((await self.ajustar(self.rafael, "consentimento", {"qual": "mordomo", "dar": True}))["ok"])
        e = await self.estado(self.rafael)
        self.assertTrue(e["ajustes"]["consentimentos"]["mordomo"])
        self.assertTrue(e["seguranca"]["fotoAutorizada"])
        self.assertEqual(e["mordomo"]["situacao"], "atende")
        reg = (await self.arm.consentimentos_de("rafael"))["mordomo"]
        self.assertEqual((reg["versao"], reg["declarado_por"], reg["retirado_em"]), ("2026-12-06", None, None))
        dado_em = reg["dado_em"]
        # Retirar guarda quando, e o registro do "dar" fica
        self.assertTrue((await self.ajustar(self.rafael, "consentimento", {"qual": "mordomo", "dar": False}))["ok"])
        reg = (await self.arm.consentimentos_de("rafael"))["mordomo"]
        self.assertFalse(reg["dado"])
        self.assertEqual(reg["dado_em"], dado_em)
        self.assertIsNotNone(reg["retirado_em"])
        self.assertEqual((await self.estado(self.rafael))["mordomo"]["situacao"], "sem-consentimento")
        # A localização do adulto aparece para quem vê as pessoas (a regra de chegar e sair, DEC-059)
        await self.ajustar(self.rafael, "consentimento", {"qual": "localizacao", "dar": True})
        rafael = [x for x in (await self.estado(self.marina))["ajustes"]["pessoas"] if x["id"] == "rafael"][0]
        self.assertEqual(rafael, {"id": "rafael", "nome": "Rafael", "papel": "morador", "localizacao": True})

    async def test_o_consentimento_da_crianca_e_do_responsavel(self):
        # Sem responsável marcado, ninguém dá; a criança nunca dá o dela (DEC-072, DEC-167)
        for chave, dados in [(self.marina, {"qual": "mordomo", "dar": True, "pessoa": "theo"}),
                             (self.theo, {"qual": "mordomo", "dar": True})]:
            self.assertFalse((await self.ajustar(chave, "consentimento", dados))["ok"])
        self.assertFalse((await self.ajustar(self.rafael, "responsavel", {"id": "theo", "quem": "rafael"}))["ok"])
        self.assertFalse((await self.ajustar(self.marina, "responsavel", {"id": "theo", "quem": "theo"}))["ok"])
        self.assertTrue((await self.ajustar(self.marina, "responsavel", {"id": "theo", "quem": "rafael"}))["ok"])
        # O titular, que não é o responsável, não dá; o pai marcado dá, declarando ser o responsável legal
        dar = {"qual": "mordomo", "dar": True, "pessoa": "theo"}
        self.assertFalse((await self.ajustar(self.marina, "consentimento", dar))["ok"])
        self.assertTrue((await self.ajustar(self.rafael, "consentimento", dar))["ok"])
        reg = (await self.arm.consentimentos_de("theo"))["mordomo"]
        self.assertEqual((reg["declarado_por"], reg["declarado_nome"]), ("rafael", "Rafael"))
        theo = [x for x in (await self.estado(self.marina))["ajustes"]["pessoas"] if x["id"] == "theo"][0]
        self.assertEqual((theo["responsavel"], theo["consentimentos"]["mordomo"]), ("rafael", True))
        self.assertIn("consentimentos", [x for x in (await self.estado(self.rafael))["ajustes"]["pessoas"]
                                         if x["id"] == "theo"][0])
        ana = await entrar(self.integ, "convite", "4899990004", "Ana", "morador")
        self.assertNotIn("consentimentos", [x for x in (await self.estado(ana))["ajustes"]["pessoas"]
                                            if x["id"] == "theo"][0])
        self.assertNotIn("localizacao", theo)
        e = await self.estado(self.theo)
        self.assertEqual((e["ajustes"]["consentimentos"]["mordomo"], e["ajustes"]["quemAutorizou"]), (True, "Rafael"))
        self.assertTrue(e["seguranca"]["fotoAutorizada"])
        # Quem sai deixa a criança sem responsável e sem o consentimento (DEC-173); a declaração fica no registro
        self.assertTrue((await self.ajustar(self.marina, "tirar", {"id": "rafael"}))["ok"])
        theo = [x for x in (await self.estado(self.marina))["ajustes"]["pessoas"] if x["id"] == "theo"][0]
        self.assertIsNone(theo["responsavel"])
        self.assertFalse(theo["consentimentos"]["mordomo"])
        e = await self.estado(self.theo)
        self.assertIsNone(e["ajustes"]["quemAutorizou"])
        self.assertFalse(e["seguranca"]["fotoAutorizada"])
        reg = (await self.arm.consentimentos_de("theo"))["mordomo"]
        self.assertEqual((reg["declarado_nome"], reg["dado"]), ("Rafael", False))
        self.assertIsNotNone(reg["retirado_em"])

    async def test_o_consentimento_cai_ao_trocar_o_papel_ou_o_responsavel(self):
        # O adulto que vira "com limites" não leva o que deu a si mesmo; a criança que vira adulta dá o dela
        await self.ajustar(self.rafael, "consentimento", {"qual": "mordomo", "dar": True})
        await self.ajustar(self.marina, "pessoa", {"id": "rafael", "limites": True, "ambientes": ["living"]})
        self.assertFalse((await self.estado(self.rafael))["ajustes"]["consentimentos"]["mordomo"])
        await self.ajustar(self.marina, "responsavel", {"id": "theo", "quem": "marina"})
        await self.ajustar(self.marina, "consentimento", {"qual": "mordomo", "dar": True, "pessoa": "theo"})
        await self.ajustar(self.marina, "pessoa", {"id": "theo", "limites": False})
        self.assertFalse((await self.estado(self.theo))["ajustes"]["consentimentos"]["mordomo"])
        # Trocar o responsável: o novo dá de novo, declarando ele mesmo
        await self.ajustar(self.marina, "pessoa", {"id": "theo", "limites": True, "ambientes": ["quarto-theo"]})
        await self.ajustar(self.marina, "responsavel", {"id": "theo", "quem": "marina"})
        await self.ajustar(self.marina, "consentimento", {"qual": "mordomo", "dar": True, "pessoa": "theo"})
        await self.ajustar(self.marina, "responsavel", {"id": "theo", "quem": "marina"})     # o mesmo: nada cai
        self.assertTrue((await self.arm.consentimentos_de("theo"))["mordomo"]["dado"])
        await self.ajustar(self.marina, "pessoa", {"id": "rafael", "limites": False})
        await self.ajustar(self.marina, "responsavel", {"id": "theo", "quem": "rafael"})
        self.assertFalse((await self.arm.consentimentos_de("theo"))["mordomo"]["dado"])

    async def test_os_consentimentos_que_nao_se_mudam(self):
        for chave, oque, dados in [
            (self.marina, "consentimento", {"qual": "whatsapp", "dar": True}),
            (self.marina, "consentimento", {"qual": "mordomo", "dar": "sim"}),
            (self.marina, "consentimento", {"qual": "mordomo", "dar": True, "pessoa": "rafael"}),
            (self.marina, "responsavel", {"id": "rafael", "quem": "marina"}),
        ]:
            self.assertFalse((await self.ajustar(chave, oque, dados))["ok"], (oque, dados))
        self.assertEqual(await self.arm.consentimentos_de("rafael"), {})

    async def test_os_consentimentos_saem_com_a_pessoa(self):
        await self.ajustar(self.rafael, "consentimento", {"qual": "mensagens", "dar": True})
        await self.ajustar(self.marina, "tirar", {"id": "rafael"})
        self.assertEqual(await self.arm.consentimentos_de("rafael"), {})

    # O que o mordomo lembra (J10 e, da criança, J1a)
    async def lembrar(self, pessoa, id_, texto, dias):
        from datetime import timedelta
        await self.arm.gravar_lembranca({"id": id_, "pessoa": pessoa, "texto": texto,
                                         "quando": self.rel.agora() - timedelta(days=dias)})

    async def test_o_que_o_mordomo_lembra(self):
        await self.lembrar("rafael", "l1", "Prefere o quarto a 21 graus", 8)
        await self.lembrar("rafael", "l2", "Acorda às 06:30", 3)
        lista = (await self.estado(self.rafael))["ajustes"]["lembra"]
        self.assertEqual([x["id"] for x in lista], ["l2", "l1"])                  # do mais novo para o mais antigo
        self.assertEqual((await self.estado(self.marina))["ajustes"]["lembra"], [])
        r = await self.ajustar(self.rafael, "lembra-corrigir", {"id": "l1", "texto": "  Prefere o quarto  a 22 graus "})
        self.assertTrue(r["ok"], r)
        self.assertEqual((await self.arm.lembrancas_de("rafael"))[1]["texto"], "Prefere o quarto a 22 graus")
        self.assertTrue((await self.ajustar(self.rafael, "lembra-apagar", {"id": "l2"}))["ok"])
        self.assertEqual([x["id"] for x in await self.arm.lembrancas_de("rafael")], ["l1"])
        self.assertTrue((await self.ajustar(self.rafael, "lembra-apagar", {}))["ok"])
        self.assertEqual(await self.arm.lembrancas_de("rafael"), [])

    async def test_o_que_o_mordomo_lembra_da_crianca(self):
        await self.lembrar("theo", "l5", "Estuda no quarto depois da escola", 6)
        await self.lembrar("rafael", "l4", "Prefere o quarto a 21 graus", 3)
        # A criança vê, sem mudar; o titular vê e muda por Pessoas; o morador não vê a lista dela (DEC-087)
        self.assertEqual([x["id"] for x in (await self.estado(self.theo))["ajustes"]["lembra"]], ["l5"])
        self.assertFalse((await self.ajustar(self.theo, "lembra-apagar", {"id": "l5"}))["ok"])
        theo = [x for x in (await self.estado(self.marina))["ajustes"]["pessoas"] if x["id"] == "theo"][0]
        self.assertEqual([x["id"] for x in theo["lembra"]], ["l5"])
        theo = [x for x in (await self.estado(self.rafael))["ajustes"]["pessoas"] if x["id"] == "theo"][0]
        self.assertNotIn("lembra", theo)
        for chave, dados in [(self.rafael, {"id": "l5", "pessoa": "theo"}), (self.marina, {"id": "l4", "pessoa": "rafael"}),
                             (self.marina, {"id": "l4"}), (self.marina, {"id": "l5", "pessoa": "theo", "texto": ""}),
                             (self.marina, {"id": "l5", "pessoa": "theo", "texto": "x" * 301})]:
            self.assertFalse((await self.ajustar(chave, "lembra-corrigir", dados))["ok"], dados)
        self.assertTrue((await self.ajustar(self.marina, "lembra-corrigir",
                                            {"id": "l5", "pessoa": "theo", "texto": "Estuda na sala"}))["ok"])
        self.assertTrue((await self.ajustar(self.marina, "lembra-apagar", {"pessoa": "theo"}))["ok"])
        self.assertEqual(await self.arm.lembrancas_de("theo"), [])
        self.assertEqual(len(await self.arm.lembrancas_de("rafael")), 1)

    async def test_o_que_o_mordomo_lembra_sai_com_a_pessoa(self):
        await self.lembrar("rafael", "l4", "Prefere o quarto a 21 graus", 3)
        await self.ajustar(self.marina, "tirar", {"id": "rafael"})
        self.assertEqual(await self.arm.lembrancas_de("rafael"), [])

    # A Central (J7)
    async def test_os_sinais_da_central(self):
        from datetime import timedelta
        for chave in (self.marina, await entrar(self.integ, "instalador", "4899990009", "Caio", "instalador")):
            c = (await self.estado(chave))["ajustes"]["central"]
            self.assertEqual((c["ligadaHa"], c["espaco"], c["temperatura"], c["semInternetDesde"]), (3, 82, 48, None))
        c = (await self.estado(self.rafael))["ajustes"]["central"]
        self.assertIsNone(c["temperatura"])                                   # o morador não vê J7
        antes = self.rel.agora()
        self.integ.internet = False
        self.rel.andar(timedelta(hours=2))
        self.integ.internet = False                                           # o segundo aviso não muda o "desde"
        c = (await self.estado(self.marina))["ajustes"]["central"]
        self.assertEqual((c["internet"], c["semInternetDesde"]), (False, antes.isoformat()))
        self.integ.internet = True
        self.assertIsNone((await self.estado(self.marina))["ajustes"]["central"]["semInternetDesde"])

    async def test_por_e_tirar_os_limites(self):
        self.assertFalse((await self.ajustar(self.rafael, "pessoa", {"id": "theo", "limites": False}))["ok"])
        r = await self.ajustar(self.marina, "pessoa", {"id": "rafael", "limites": True,
                                                         "ambientes": ["living", "nao-existe", "living"]})
        self.assertTrue(r["ok"], r)
        e = await self.estado(self.rafael)
        self.assertEqual(e["pessoa"]["papel"], "limites")
        self.assertEqual([a["id"] for a in e["ambientes"]], ["living"])
        self.assertTrue((await self.ajustar(self.marina, "pessoa", {"id": "theo", "limites": False}))["ok"])
        e = await self.estado(self.theo)
        self.assertEqual(e["pessoa"], {"nome": "Theo", "papel": "morador"})
        self.assertEqual(len(e["ambientes"]), 3)
        self.assertFalse((await self.ajustar(self.marina, "pessoa", {"id": "marina", "limites": True,
                                                                       "ambientes": []}))["ok"])
        self.assertFalse((await self.ajustar(self.marina, "pessoa", {"id": "theo"}))["ok"])

    async def test_passar_a_titularidade(self):
        self.assertFalse((await self.ajustar(self.marina, "titularidade", {"id": "theo"}))["ok"])
        self.assertTrue((await self.ajustar(self.marina, "titularidade", {"id": "rafael"}))["ok"])
        self.assertEqual((await self.estado(self.rafael))["pessoa"]["papel"], "titular")
        self.assertEqual((await self.estado(self.marina))["pessoa"]["papel"], "morador")
        self.assertFalse((await self.ajustar(self.marina, "titularidade", {"id": "rafael"}))["ok"])

    async def test_o_teste_volta_a_porta_como_estava(self):
        caio = await entrar(self.integ, "instalador", "4899990009", "Caio", "instalador")
        self.casa.seg["portas"][0]["trancada"] = True
        self.assertTrue((await self.integ.pedido(caio, "testar", ["porta-frente"]))["ok"])
        self.assertTrue(self.casa.seg["portas"][0]["trancada"])

    async def test_dados_estranhos_nao_derrubam(self):
        casos = [
            (123, "estado", []), (["x"], "estado", []),
            (self.marina, ["estado"], []), (self.marina, None, []),
            (self.marina, "aparelho", [["luz-teto"], {"ligado": True}]),
            (self.marina, "aparelho", ["luz-teto", {"temperatura": float("nan")}]),
            (self.marina, "ligarCena", ["jantar", "porta"]),
            (self.marina, "ligarCena", [["jantar"]]),
            (self.marina, "salvarCena", [{"nome": "X", "porta": "sim",
                                          "estados": [{"id": "luz-teto", "ligado": True}]}]),
            (self.marina, "salvarCena", [{"nome": "X", "estados": [{"id": ["luz-teto"]}]}]),
            (self.marina, "salvarCena", [{"nome": "X", "estados": [{"id": "luz-teto"}]}]),     # só o id
            (self.marina, "salvarCena", [{"id": ["x"], "nome": "X", "estados": [{"id": "luz-teto"}]}]),
            (self.marina, "salvarCena", [{"nome": "X" * 61, "estados": [{"id": "luz-teto", "ligado": True}]}]),
            (self.marina, "renomear", ["living", {"nome": "Sala"}]),
            (self.marina, "ajustar", [["tirar"], {}]),
            (self.marina, "favorita", [{"id": "x"}, True]),
            (self.marina, "porta", [["porta-frente"], True]),
            (self.marina, "estado", "não é lista"),
        ]
        for chave, metodo, args in casos:
            r = await self.integ.pedido(chave, metodo, args)
            self.assertIsInstance(r, dict)
            if metodo != "estado" or chave != self.marina:
                self.assertFalse(r["ok"], (metodo, args))

    async def test_o_que_ainda_nao_esta_ligado_diz_isso(self):
        r = await self.integ.pedido(self.marina, "pedir", ["acende a luz", {}])
        self.assertEqual(r["motivo"], "O mordomo ainda não está ligado nesta Central.")
        r = await self.integ.pedido(self.marina, "ajustar", ["cancelar-mensalidade", {}])
        self.assertEqual(r["motivo"], "Isso ainda não está ligado nesta Central.")

    async def test_todos_os_pedidos_do_contrato_tem_resposta(self):
        import re
        from pathlib import Path
        contrato = Path(__file__).resolve().parents[3] / "app" / "js" / "central.js"
        texto = contrato.read_text(encoding="utf-8")

        def da_classe(nome):          # os métodos de uma classe do central.js, até a classe fechar
            corpo = texto.split(f"export class {nome} ", 1)[1].split("\n}\n", 1)[0]
            return set(re.findall(r"^  (?:async )?(\w+)\(", corpo, re.M)) - {"constructor"}
        metodos = da_classe("Central")
        from avx.nucleo.papeis import PODE
        self.assertEqual(metodos - {"ouvir"}, set(PODE))
        self.assertLessEqual(metodos, da_classe("CentralReal"))   # a CentralReal fala todo o contrato (DEC-201)


if __name__ == "__main__":
    unittest.main()
