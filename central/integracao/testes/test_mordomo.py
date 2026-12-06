"""O mordomo na Central (nucleo/mordomo.py; docs/fluxo/mordomo.md; DEC-216): o que vai à OpenAI (só a lista fechada,
DEC-015, DEC-166, DEC-173, DEC-176), as ferramentas de cada papel e canal, o sim escrito pela Central, a conversa de
cada um, "A casa agiu" e o desfazer. O cérebro é falso: ele guarda tudo o que receberia, para os testes conferirem."""

import base64
import json
import unittest
from datetime import timedelta

from testes.base import cena_guardada, entrar, montar
from avx.nucleo.mordomo import Cerebro, CerebroForaDoAr  # noqa: E402  (o base.py põe o componente no caminho)


class CerebroFalso(Cerebro):
    """Faz o roteiro do teste: as ferramentas que ele escolheria e o texto que responderia."""

    def __init__(self):
        self.roteiro = []          # [(ferramenta, argumentos)]
        self.texto = "Pronto."
        self.fora = False
        self.recebeu = []          # tudo o que iria à OpenAI, por pedido
        self.resultados = []
        self.ouviu = "Acende a luz da bancada."
        self.audios = []
        self.fotos = []

    async def transcrever(self, audio, tipo):
        self.audios.append((audio, tipo))
        if self.fora:
            raise CerebroForaDoAr()
        return self.ouviu

    async def ver(self, instrucoes, pergunta, imagem, tipo):
        self.fotos.append({"instrucoes": instrucoes, "pergunta": pergunta, "tipo": tipo})
        if self.fora:
            raise CerebroForaDoAr()
        return "Uma pessoa está na porta."

    async def conversar(self, instrucoes, historico, pedido, ferramentas, executar):
        self.recebeu.append({"instrucoes": instrucoes, "historico": historico, "pedido": pedido,
                             "ferramentas": [f["name"] for f in ferramentas]})
        if self.fora:
            raise CerebroForaDoAr()
        for nome, args in self.roteiro:
            self.resultados.append(await executar(nome, args))
        return self.texto

    def tudo(self):
        return json.dumps(self.recebeu, ensure_ascii=False)


class VozEFoto:
    """A voz em texto e a foto de agora (DEC-217): nada fica guardado, e a foto só de quem pode."""

    async def test_a_chave_do_servidor_liga_troca_e_apaga(self):
        guardadas = []

        class Chaveiro:
            async def guardar(self, chave):
                guardadas.append(chave)
        m = self.integ.mordomo
        m.chaveiro, m.fazer_cerebro = Chaveiro(), lambda chave: CerebroFalso()
        m.cerebro = None
        for ruim in ["curta", "sk-com espaço-" + "x" * 20, 'sk-"aspas"' + "x" * 20, 123, {"a": 1}]:
            with self.assertRaises(ValueError):
                await m.trocar_chave(ruim)
        self.assertEqual(guardadas, [])
        self.assertIsNone(m.cerebro)
        with self.assertLogs(level="INFO") as log:
            self.assertTrue(await m.trocar_chave("sk-proj-" + "A1_b-" * 8))
        self.assertNotIn("sk-proj", "".join(log.output))                 # a chave nunca no log
        self.assertIsInstance(m.cerebro, CerebroFalso)
        self.assertFalse(await m.trocar_chave(None))
        self.assertIsNone(m.cerebro)
        self.assertEqual(guardadas, ["sk-proj-" + "A1_b-" * 8, None])
        r = await self.integ.pedido(self.marina, "pedir", ["Acende a cozinha", {}])
        self.assertIn("ainda não está ligado", r.get("motivo", "") + str(r))

    async def test_a_chave_apagada_nao_volta_ao_reiniciar(self):
        class Chaveiro:
            def __init__(self):
                self.dados = None

            async def ler(self):
                return self.dados

            async def guardar(self, chave):
                self.dados = {"chave": chave}
        m = self.integ.mordomo
        m.chaveiro, m.fazer_cerebro = Chaveiro(), lambda chave: CerebroFalso()
        await m.carregar_chave("sk-da-bancada-" + "x" * 20)                     # nunca mandou: vale a da bancada
        self.assertIsNotNone(m.cerebro)
        await m.trocar_chave(None)                                            # o servidor apagou
        await m.carregar_chave("sk-da-bancada-" + "x" * 20)                     # reiniciou
        self.assertIsNone(m.cerebro)
        await m.trocar_chave("sk-nova-" + "y" * 20)
        await m.carregar_chave(None)
        self.assertIsNotNone(m.cerebro)
    async def test_a_foto_fora_do_formato_nao_vai(self):
        cerebro = CerebroFalso()
        self.integ.mordomo.cerebro = cerebro
        for imagem in [(b"<svg/>", "image/svg+xml"), (b"", "image/jpeg"), (b"x" * (3 * 1024 * 1024 + 1), "image/jpeg")]:
            async def foto(_camera, im=imagem):
                return im
            self.casa.foto = foto
            r = await self.integ.pedido(self.marina, "pedirFoto", ["cam-entrada"])
            self.assertFalse(r["ok"])
            self.assertIn("formato", r["motivo"])
        self.assertEqual(cerebro.fotos, [])

    async def test_a_voz_vira_texto_e_o_audio_nao_fica(self):
        audio = base64.b64encode(b"voz-inventada").decode()
        r = await self.pedir(self.marina, "", [("aparelho", {"id": "luz-cozinha", "ligado": True})],
                             {"voz": {"audio": audio, "tipo": "audio/mp4;codecs=mp4a.40.2"}})
        self.assertTrue(r["ok"], r)
        self.assertEqual(self.cerebro.audios, [(b"voz-inventada", "audio/mp4")])
        conversa = (await self.m(self.marina))["conversa"]
        self.assertEqual(conversa[0]["texto"], "Acende a luz da bancada.")
        self.assertNotIn(audio, json.dumps(await self.arm.falas_de("marina"), default=str))

    async def test_a_voz_que_nao_serve(self):
        casos = [({"voz": True}, "O microfone não gravou nada."), ({"voz": {"audio": "@@", "tipo": "audio/webm"}},
                 "Esse áudio não deu para ouvir."), ({"voz": {"audio": "eA==", "tipo": "video/mp4"}},
                 "Esse áudio não deu para ouvir."), ({"voz": {"audio": "A" * 2_200_000, "tipo": "audio/webm"}},
                 "A fala passou de 60 segundos.")]
        for contexto, motivo in casos:
            r = await self.pedir(self.marina, "", contexto=contexto)
            self.assertTrue(r["motivo"].startswith(motivo), r)
        self.cerebro.ouviu = "  "
        r = await self.pedir(self.marina, "", contexto={"voz": {"audio": "eA==", "tipo": "audio/webm"}})
        self.assertEqual(r["motivo"], "Não ouvi nada. Tente de novo.")
        self.cerebro.fora = True
        r = await self.pedir(self.marina, "", contexto={"voz": {"audio": "eA==", "tipo": "audio/webm"}})
        self.assertTrue(r["motivo"].startswith("Não consigo ouvir agora."))
        self.assertEqual(await self.arm.falas_de("marina"), [])

    async def test_a_foto_por_seguranca(self):
        r = await self.integ.pedido(self.marina, "pedirFoto", ["cam-entrada"])
        self.assertTrue(r["ok"], r)
        self.assertEqual(r["foto"]["viu"], "Uma pessoa está na porta.")
        self.assertTrue(r["foto"]["imagem"].startswith("data:image/jpeg;base64,"))
        self.assertIn("Nunca diga quem é uma pessoa", self.cerebro.fotos[0]["instrucoes"])
        self.assertEqual(await self.arm.falas_de("marina"), [])                     # nada guardado
        # Quem não consentiu, a câmera que não é dela e a que não responde
        self.assertFalse((await self.integ.pedido(self.rafael, "pedirFoto", ["cam-entrada"]))["ok"])
        await self.theo_com_consentimento()
        r = await self.integ.pedido(self.theo, "pedirFoto", ["cam-entrada"])
        self.assertEqual(r["motivo"], "Essa câmera não está aqui.")                  # DEC-052
        self.casa.mudos.add("cam-entrada")
        self.assertFalse((await self.integ.pedido(self.marina, "pedirFoto", ["cam-entrada"]))["ok"])
        self.integ.internet = False
        self.casa.mudos.clear()
        self.assertFalse((await self.integ.pedido(self.marina, "pedirFoto", ["cam-entrada"]))["ok"])

    async def test_a_foto_pela_conversa_volta_so_na_resposta(self):
        self.cerebro.texto = "Uma pessoa está na porta."
        r = await self.pedir(self.marina, "tem alguém na porta do Theo?", [("foto", {"camera": "cam-entrada"})])
        self.assertTrue(r["ok"], r)
        self.assertEqual(r["foto"]["fala"], r["fala"])
        self.assertTrue(r["foto"]["imagem"].startswith("data:image/jpeg;base64,"))
        self.assertEqual(self.cerebro.resultados[0], {"ok": True, "viu": "Uma pessoa está na porta."})
        self.assertNotIn("Theo", self.cerebro.fotos[0]["pergunta"])                 # a pergunta também é filtrada
        guardadas = json.dumps(await self.arm.falas_de("marina"), default=str)
        self.assertNotIn("base64", guardadas)                                         # a foto não fica (DEC-070)
        casa = json.loads(self.cerebro.recebeu[0]["pedido"].split("\n", 1)[1].split("\n\nO pedido:")[0])
        self.assertEqual(casa["cameras"][0], {"id": "cam-entrada", "nome": "Entrada"})


class WhatsApp:
    """O mordomo pelo WhatsApp (DEC-219): só titular e morador com os dois consentimentos; sem porta e sem alarme."""

    async def zap(self, celular, texto="", roteiro=(), voz=None):
        self.cerebro.roteiro = list(roteiro)
        return await self.integ.whatsapp(celular, texto, voz)

    async def marina_no_zap(self):
        await self.ajustar(self.marina, "consentimento", {"qual": "mensagens", "dar": True})

    async def test_o_numero_desconhecido_e_quem_nao_consentiu_nao_recebem_nada_da_casa(self):
        for numero in ("5548911112222", "", "abc", "554899990003",                  # o 4º é o do Theo (criança)
                       "14899990001", "4899990001"):                                  # sem o 55: um +1, ou sem país
            self.assertEqual(await self.zap(numero, "acende a luz"), {"ok": True, "conhecido": False})
        # A Marina deu o do mordomo, mas não o das mensagens
        self.assertEqual(await self.zap("554899990001", "acende a luz"), {"ok": True, "conhecido": False})
        self.assertEqual(self.cerebro.recebeu, [])

    async def test_o_numero_com_55_e_com_ou_sem_o_nono_digito(self):
        await self.marina_no_zap()
        for numero in ("554899990001", "5548999990001", "+55 (48) 9 9999-0001"):
            r = await self.zap(numero, "acende a cozinha", [("aparelho", {"id": "luz-cozinha", "ligado": True})])
            self.assertTrue(r["conhecido"], (numero, r))
            self.assertEqual(r["texto"], "Pronto.")
        self.assertNotIn("4899990001", self.cerebro.tudo())                          # o número não vai à OpenAI
        conversa = await self.arm.falas_de("marina")
        self.assertEqual({f["canal"] for f in conversa}, {"whatsapp"})

    async def test_pelo_whatsapp_sem_porta_nem_alarme(self):
        await self.marina_no_zap()
        r = await self.zap("554899990001", "tranca a porta", [("porta", {"id": "porta-frente", "trancar": True})])
        self.assertNotIn("porta", self.cerebro.recebeu[0]["ferramentas"])
        self.assertNotIn("alarme", self.cerebro.recebeu[0]["ferramentas"])
        self.assertEqual(self.cerebro.resultados[0]["ok"], False)
        self.assertEqual(self.casa.comandos, [])
        self.assertTrue(r["conhecido"])

    async def test_o_sim_por_texto(self):
        await self.marina_no_zap()
        r = await self.zap("554899990001", "cria a cena Leitura", [("criar_cena", {"nome": "Leitura", "estados": [
            {"id": "luz-cozinha", "ligado": True, "brilho": None, "temperatura": None, "aberta": None}]})])
        self.assertIn("Leitura", r["texto"])
        r = await self.zap("554899990001", "Sim!")
        self.assertTrue(r["ok"], r)
        self.assertIn("Leitura", [c["nome"] for c in (await self.integ.pedido(self.marina, "estado", []))["estado"]["cenas"]])
        # Um "sim" sem nada esperando vai ao mordomo como pedido
        await self.zap("554899990001", "sim")
        self.assertEqual(self.cerebro.recebeu[-1]["pedido"].rsplit("O pedido:\n", 1)[1], "sim")

    async def test_o_sim_do_app_nao_vale_pelo_whatsapp(self):
        await self.marina_no_zap()
        await self.pedir(self.marina, "cria a cena Leitura", [("criar_cena", {"nome": "Leitura", "estados": [
            {"id": "luz-cozinha", "ligado": True, "brilho": None, "temperatura": None, "aberta": None}]})])
        await self.zap("554899990001", "sim")
        nomes = [c["nome"] for c in (await self.integ.pedido(self.marina, "estado", []))["estado"]["cenas"]]
        self.assertNotIn("Leitura", nomes)

    async def test_a_foto_vai_para_a_conversa_do_whatsapp(self):
        await self.marina_no_zap()
        r = await self.zap("554899990001", "tem alguém na porta?", [("foto", {"camera": "cam-entrada"})])
        self.assertEqual(r["foto"]["tipo"], "image/jpeg")
        self.assertEqual(base64.b64decode(r["foto"]["base64"]), b"\xff\xd8foto-inventada")
        self.assertEqual(r["texto"], "Pronto.")
        self.assertNotIn("base64", json.dumps(await self.arm.falas_de("marina"), default=str))

    async def test_a_openai_fora_do_ar_pelo_whatsapp(self):
        await self.marina_no_zap()
        self.cerebro.fora = True
        r = await self.zap("554899990001", "acende a luz")
        self.assertEqual(r["texto"], "Não consigo entender pedidos agora. Tente em alguns minutos ou use o App AVX.")

    async def test_a_voz_do_whatsapp(self):
        await self.marina_no_zap()
        audio = base64.b64encode(b"voz-do-zap").decode()
        r = await self.zap("554899990001", "", [("aparelho", {"id": "luz-cozinha", "ligado": True})],
                           {"audio": audio, "tipo": "audio/ogg; codecs=opus"})
        self.assertTrue(r["conhecido"])
        self.assertEqual(self.cerebro.audios, [(b"voz-do-zap", "audio/ogg")])


class TesteMordomo(VozEFoto, WhatsApp, unittest.IsolatedAsyncioTestCase):
    async def novo_armazem(self):
        return None

    async def asyncSetUp(self):
        self.integ, self.casa, self.arm, self.rel = montar(await self.novo_armazem())
        self.marina = await entrar(self.integ, "entrega", "4899990001", "Marina", "titular")
        self.rafael = await entrar(self.integ, "convite", "4899990002", "Rafael", "morador")
        self.theo = await entrar(self.integ, "convite", "4899990003", "Theo", "limites",
                                 ambientes=["quarto-theo"], quarto="quarto-theo")
        self.cerebro = CerebroFalso()
        self.integ.mordomo.cerebro = self.cerebro
        self.integ.mensalidade = True
        await self.ajustar(self.marina, "consentimento", {"qual": "mordomo", "dar": True})

    async def ajustar(self, chave, oque, dados):
        r = await self.integ.pedido(chave, "ajustar", [oque, dados])
        self.assertTrue(r["ok"], r)

    async def pedir(self, chave, texto, roteiro=(), contexto=None):
        self.cerebro.roteiro = list(roteiro)
        return await self.integ.pedido(chave, "pedir", [texto, contexto or {}])

    async def m(self, chave):
        r = await self.integ.pedido(chave, "estado")
        return r["estado"]["mordomo"]

    async def theo_com_consentimento(self):
        await self.ajustar(self.marina, "responsavel", {"id": "theo", "quem": "marina"})
        await self.ajustar(self.marina, "consentimento", {"qual": "mordomo", "dar": True, "pessoa": "theo"})

    # Quando ele atende
    async def test_sem_a_chave_sem_a_mensalidade_e_sem_o_consentimento(self):
        r = await self.pedir(self.rafael, "acende a luz")
        self.assertEqual(r["motivo"], "O mordomo não está atendendo agora.")        # o Rafael não consentiu
        self.integ.mordomo.cerebro = None
        r = await self.pedir(self.marina, "acende a luz")
        self.assertEqual(r["motivo"], "O mordomo ainda não está ligado nesta Central.")
        self.integ.mordomo.cerebro = self.cerebro
        self.integ.mensalidade = False
        self.assertFalse((await self.pedir(self.marina, "acende a luz"))["ok"])
        self.integ.mensalidade = True
        self.integ.internet = False
        self.assertFalse((await self.pedir(self.marina, "acende a luz"))["ok"])
        self.assertEqual(self.cerebro.recebeu, [])                                  # nada saiu

    async def test_o_pedido_vazio_e_o_longo(self):
        self.assertEqual((await self.pedir(self.marina, "  "))["motivo"], "Escreva ou fale o pedido.")
        self.assertFalse((await self.pedir(self.marina, "a" * 1001))["ok"])

    # O que vai à OpenAI: só a lista fechada (dados.md, seção 9)
    async def test_quem_nao_consentiu_vai_como_um_morador(self):
        await self.pedir(self.marina, "como está a casa?")
        tudo = self.cerebro.tudo()
        for nada in ("Rafael", "Theo", "4899990002", "4899990003", "4899990001"):
            self.assertNotIn(nada, tudo)
        self.assertIn("Quarto de um morador", tudo)                                 # DEC-176
        pedido = self.cerebro.recebeu[0]["pedido"]
        casa = json.loads(pedido.split("\n", 1)[1].split("\n\nO pedido:")[0])
        self.assertEqual(casa["quem_pede"], "Marina")
        self.assertEqual({p["nome"] for p in casa["pessoas"]}, {"Marina", "um morador"})
        self.assertIn("portas", casa)

    async def test_o_nome_nao_volta_pelo_historico_nem_pela_lista(self):
        # O que a Central guarda com o nome da casa (a pergunta do sim, a lembrança) passa pelo filtro (revisor)
        await self.pedir(self.marina, "chama o quarto de suíte", [("renomear_ambiente", {"id": "quarto-theo",
                                                                                         "nome": "Suíte"})])
        await self.pedir(self.marina, "lembra disso", [("lembrar", {"texto": "O Théo dorme às 20h"})])
        await self.pedir(self.marina, "e agora?")
        self.assertNotIn("Theo", self.cerebro.tudo())
        self.assertNotIn("Théo", self.cerebro.tudo())
        casa = json.loads(self.cerebro.recebeu[-1]["pedido"].split("\n", 1)[1].split("\n\nO pedido:")[0])
        self.assertNotIn("limites", json.dumps(casa["pessoas"]))                     # nem que é uma criança

    async def test_o_nome_por_partes_e_sem_acento(self):
        from avx.nucleo.mordomo import Mordomo
        limpo = Mordomo._limpar("Quarto da Bia e o escritório do SOUZA; o Theo e o Téo", ["Bia Souza", "Theo"])
        self.assertEqual(limpo, "Quarto de um morador e o escritório de um morador; o um morador e o Téo")
        self.assertEqual(Mordomo._limpar("Luz do THÉO", ["Theo"]), "Luz de um morador")

    async def test_quem_consentiu_vai_pelo_nome(self):
        await self.ajustar(self.rafael, "consentimento", {"qual": "mordomo", "dar": True})
        await self.pedir(self.marina, "como está a casa?")
        self.assertIn("Rafael", self.cerebro.tudo())

    async def test_a_crianca_vai_sem_nome_sem_lista_e_sem_historico(self):
        await self.theo_com_consentimento()
        await self.pedir(self.theo, "acende a luz do meu quarto", [("aparelho", {"id": "luz-theo", "ligado": True})])
        await self.pedir(self.theo, "e agora apaga")
        segundo = self.cerebro.recebeu[1]
        self.assertEqual(segundo["historico"], [])                                  # DEC-173
        casa = json.loads(segundo["pedido"].split("\n", 1)[1].split("\n\nO pedido:")[0])
        self.assertEqual(casa["quem_pede"], "um morador")
        for k in ("o_que_lembra", "portas", "regras", "agiu", "pessoas"):
            self.assertNotIn(k, casa)
        self.assertEqual([a["id"] for a in casa["ambientes"]], ["quarto-theo"])
        self.assertNotIn("Theo", self.cerebro.tudo())
        self.assertEqual(set(segundo["ferramentas"]), {"ligar_cena", "aparelho", "lembrar", "caminho", "foto"})

    async def test_a_crianca_sem_responsavel_nao_e_atendida(self):
        await self.ajustar(self.marina, "responsavel", {"id": "theo", "quem": "rafael"})
        await self.ajustar(self.rafael, "consentimento", {"qual": "mordomo", "dar": True, "pessoa": "theo"})
        self.assertEqual((await self.m(self.theo))["situacao"], "atende")
        await self.ajustar(self.marina, "tirar", {"id": "rafael"})                  # o responsável sai (DEC-173)
        self.assertEqual((await self.m(self.theo))["situacao"], "sem-consentimento")
        self.assertFalse((await self.pedir(self.theo, "oi"))["ok"])

    async def test_o_historico_e_so_da_propria_pessoa_e_vai_ate_20(self):
        await self.ajustar(self.rafael, "consentimento", {"qual": "mordomo", "dar": True})
        await self.pedir(self.rafael, "segredo do Rafael")
        for i in range(12):
            await self.pedir(self.marina, f"pedido {i}")
        ultimo = self.cerebro.recebeu[-1]
        self.assertEqual(len(ultimo["historico"]), 20)
        self.assertNotIn("segredo do Rafael", json.dumps(ultimo["historico"]))

    # O que ele faz
    async def test_acender_grava_em_a_casa_agiu_e_desfaz(self):
        r = await self.pedir(self.marina, "acende a bancada", [("aparelho", {"id": "luz-cozinha", "ligado": True,
                                                                             "brilho": None, "aberta": None,
                                                                             "temperatura": None})])
        self.assertTrue(r["ok"], r)
        self.assertEqual(self.casa.comandos[-1], ("luz-cozinha", {"ligado": True}))
        estado = (await self.integ.pedido(self.marina, "estado"))["estado"]
        agiu = estado["agiu"][0]
        self.assertEqual((agiu["oque"], agiu["porque"], agiu["quem"]), ("Acendeu a luz da bancada",
                                                                        "Pedido ao mordomo", "mordomo"))
        self.assertNotIn("pessoa", agiu)                                            # DEC-044
        fala = estado["mordomo"]["conversa"][-1]
        self.assertEqual((fala["texto"], fala["desfazer"]), ("Pronto.", True))
        self.assertTrue((await self.integ.pedido(self.marina, "responderMordomo", [fala["id"], "desfazer"]))["ok"])
        self.assertEqual(self.casa.comandos[-1], ("luz-cozinha", {"ligado": False}))
        self.assertTrue((await self.integ.pedido(self.marina, "estado"))["estado"]["agiu"][0]["desfeito"])
        r = await self.integ.pedido(self.marina, "desfazer", [agiu["id"]])
        self.assertEqual(r["motivo"], "Isso já foi desfeito.")

    async def test_o_morador_ve_a_casa_agiu_e_a_crianca_nao(self):
        await self.pedir(self.marina, "liga o jantar", [("ligar_cena", {"id": "jantar"})])
        rafael = (await self.integ.pedido(self.rafael, "estado"))["estado"]["agiu"]
        self.assertEqual(rafael[0]["oque"], "Ligou a cena Jantar")
        self.assertEqual((await self.integ.pedido(self.theo, "estado"))["estado"]["agiu"], [])
        self.assertTrue((await self.integ.pedido(self.rafael, "desfazer", [rafael[0]["id"]]))["ok"])
        self.assertFalse((await self.integ.pedido(self.theo, "desfazer", [rafael[0]["id"]]))["ok"])

    async def test_a_crianca_nao_desfaz_nem_pela_conversa(self):
        await self.theo_com_consentimento()
        await self.pedir(self.theo, "apaga", [("aparelho", {"id": "luz-theo", "ligado": False})])
        fala = (await self.m(self.theo))["conversa"][-1]
        self.assertNotIn("desfazer", fala)
        r = await self.integ.pedido(self.theo, "responderMordomo", [fala["id"], "desfazer"])
        self.assertFalse(r["ok"])
        self.assertEqual(self.casa.comandos[-1], ("luz-theo", {"ligado": False}))

    async def test_o_cerebro_que_quebra_nao_deixa_sem_resposta(self):
        async def quebra(*_):
            raise AttributeError("x")
        self.cerebro.conversar = quebra
        self.assertTrue((await self.pedir(self.marina, "oi"))["ok"])
        self.assertTrue((await self.m(self.marina))["conversa"][-1]["texto"].startswith("Não consigo entender"))

    async def test_a_crianca_nao_mexe_fora_do_que_foi_liberado(self):
        await self.theo_com_consentimento()
        await self.pedir(self.theo, "apaga a sala", [("aparelho", {"id": "luz-teto", "ligado": False}),
                                                    ("porta", {"id": "porta-frente", "trancar": False})])
        self.assertFalse(self.cerebro.resultados[0]["ok"])
        self.assertEqual(self.cerebro.resultados[1]["motivo"], "Isso eu não consigo fazer para você.")
        self.assertEqual(self.casa.comandos, [])

    # O sim: a pergunta é da Central
    async def test_a_porta_espera_o_sim_e_a_pergunta_e_da_central(self):
        self.cerebro.texto = "Vou destrancar tudo, ok?"
        await self.pedir(self.marina, "tranca a porta", [("porta", {"id": "porta-frente", "trancar": True})])
        self.assertEqual(self.casa.comandos, [])
        fala = (await self.m(self.marina))["conversa"][-1]
        self.assertEqual(fala["texto"], "Vou trancar a porta da frente. Confirma?")
        self.assertEqual(fala["acoes"], [["sim", "Trancar", True], ["nao", "Não"]])
        self.assertTrue((await self.integ.pedido(self.marina, "responderMordomo", [fala["id"], "sim"]))["ok"])
        self.assertTrue(self.casa.seg["portas"][0]["trancada"])
        estado = (await self.integ.pedido(self.marina, "estado"))["estado"]
        self.assertEqual(estado["agiu"][0]["oque"], "Trancou a porta")
        self.assertNotIn("desfazer", estado["mordomo"]["conversa"][-1])
        # O sim vale uma vez só
        r = await self.integ.pedido(self.marina, "responderMordomo", [fala["id"], "sim"])
        self.assertEqual(r["motivo"], "Esse pedido já passou. Peça de novo.")

    async def test_o_nao_e_o_silencio(self):
        await self.pedir(self.marina, "arma o alarme", [("alarme", {"armar": True})])
        fala = (await self.m(self.marina))["conversa"][-1]
        self.assertTrue((await self.integ.pedido(self.marina, "responderMordomo", [fala["id"], "nao"]))["ok"])
        self.assertEqual((await self.m(self.marina))["conversa"][-1]["texto"], "Tudo bem, não fiz nada.")
        await self.pedir(self.marina, "arma o alarme", [("alarme", {"armar": True})])
        fala = (await self.m(self.marina))["conversa"][-1]
        self.rel.andar(timedelta(minutes=6))
        self.assertNotIn("acoes", (await self.m(self.marina))["conversa"][-1])
        self.assertFalse((await self.integ.pedido(self.marina, "responderMordomo", [fala["id"], "sim"]))["ok"])
        self.assertEqual(self.casa.seg["alarme"]["estado"], "desarmado")

    async def test_um_pedido_por_vez_espera_o_sim(self):
        await self.pedir(self.marina, "tranca e arma", [("porta", {"id": "porta-frente", "trancar": True}),
                                                       ("alarme", {"armar": True})])
        self.assertEqual(self.cerebro.resultados[1]["motivo"], "Um pedido por vez espera o sim.")

    async def test_pelo_whatsapp_nunca_a_porta(self):
        sessao = await self.integ.entradas.conferir(self.marina)
        self.cerebro.roteiro = [("porta", {"id": "porta-frente", "trancar": True})]
        await self.integ.mordomo.pedir(sessao, "tranca a porta", canal="whatsapp")
        self.assertNotIn("porta", self.cerebro.recebeu[-1]["ferramentas"])
        self.assertEqual(self.cerebro.resultados[-1]["motivo"], "Isso eu não consigo fazer para você.")
        self.assertIn("WhatsApp", self.cerebro.recebeu[-1]["instrucoes"])

    async def test_criar_cena_e_renomear_com_o_sim(self):
        await self.pedir(self.marina, "cria a cena Leitura", [("criar_cena", {"nome": "Leitura", "estados": [
            {"id": "luz-teto", "ligado": True, "brilho": 40, "aberta": None, "temperatura": None}]})])
        fala = (await self.m(self.marina))["conversa"][-1]
        self.assertEqual(fala["texto"], "Vou criar a cena Leitura: pôs a luz do teto em 40%. Confirma?")
        await self.integ.pedido(self.marina, "responderMordomo", [fala["id"], "sim"])
        self.assertIsNotNone(await cena_guardada(self.arm, "leitura"))
        await self.pedir(self.marina, "chama o living de estar", [("renomear_ambiente", {"id": "living",
                                                                                         "nome": "Estar"})])
        fala = (await self.m(self.marina))["conversa"][-1]
        await self.integ.pedido(self.marina, "responderMordomo", [fala["id"], "sim"])
        self.assertEqual(self.casa.amb[0]["nome"], "Estar")
        # O morador não renomeia (DEC-048): a ferramenta nem vai
        await self.ajustar(self.rafael, "consentimento", {"qual": "mordomo", "dar": True})
        await self.pedir(self.rafael, "chama a cozinha de copa", [("renomear_ambiente", {"id": "cozinha",
                                                                                          "nome": "Copa"})])
        self.assertNotIn("renomear_ambiente", self.cerebro.recebeu[-1]["ferramentas"])
        self.assertEqual(self.casa.amb[1]["nome"], "Cozinha")

    # O caminho, o que ele lembra e a OpenAI fora do ar
    async def test_o_caminho_do_que_ele_nao_faz(self):
        await self.pedir(self.marina, "cancela a mensalidade", [("caminho", {"qual": "mensalidade"})])
        fala = (await self.m(self.marina))["conversa"][-1]
        self.assertEqual(fala["link"], ["#/ajustes/mensalidade", "Abrir a Mensalidade"])
        await self.ajustar(self.rafael, "consentimento", {"qual": "mordomo", "dar": True})
        await self.pedir(self.rafael, "cancela a mensalidade", [("caminho", {"qual": "mensalidade"})])
        self.assertFalse(self.cerebro.resultados[-1]["ok"])
        self.assertNotIn("link", (await self.m(self.rafael))["conversa"][-1])

    async def test_lembrar(self):
        await self.pedir(self.marina, "gosto da sala a 23 graus", [("lembrar", {"texto": "Gosta da sala a 23 graus"})])
        lembra = (await self.integ.pedido(self.marina, "estado"))["estado"]["ajustes"]["lembra"]
        self.assertEqual([x["texto"] for x in lembra], ["Gosta da sala a 23 graus"])
        await self.pedir(self.marina, "e agora?")
        self.assertIn("Gosta da sala a 23 graus", self.cerebro.recebeu[-1]["pedido"])

    async def test_a_openai_fora_do_ar_oferece_as_cenas(self):
        self.cerebro.fora = True
        self.assertTrue((await self.pedir(self.marina, "liga o jantar"))["ok"])
        fala = (await self.m(self.marina))["conversa"][-1]
        self.assertTrue(fala["texto"].startswith("Não consigo entender pedidos agora."))
        self.assertEqual(fala["acoes"][0], ["cena:sair", "Sair"])
        self.assertTrue((await self.integ.pedido(self.marina, "responderMordomo", [fala["id"], "cena:sair"]))["ok"])
        self.assertEqual((await self.m(self.marina))["conversa"][-1]["texto"], "Liguei a cena Sair.")
        r = await self.integ.pedido(self.marina, "responderMordomo", [fala["id"], "cena:jantar"])
        self.assertFalse(r["ok"])                                                   # só a cena oferecida

    # A conversa de cada um
    async def test_cada_um_ve_e_apaga_so_a_sua(self):
        await self.ajustar(self.rafael, "consentimento", {"qual": "mordomo", "dar": True})
        await self.pedir(self.marina, "oi")
        await self.pedir(self.rafael, "oi do Rafael")
        self.assertEqual([f["texto"] for f in (await self.m(self.rafael))["conversa"]], ["oi do Rafael", "Pronto."])
        alheia = (await self.m(self.marina))["conversa"][-1]["id"]
        self.assertFalse((await self.integ.pedido(self.rafael, "responderMordomo", [alheia, "desfazer"]))["ok"])
        self.assertTrue((await self.integ.pedido(self.rafael, "apagarConversa", []))["ok"])
        self.assertEqual((await self.m(self.rafael))["conversa"], [])
        self.assertEqual(len((await self.m(self.marina))["conversa"]), 2)

    async def test_o_primeiro_sim_ao_mordomo(self):
        self.assertTrue((await self.integ.pedido(self.rafael, "consentirMordomo", []))["ok"])
        self.assertEqual((await self.m(self.rafael))["situacao"], "atende")
        r = await self.integ.pedido(self.theo, "consentirMordomo", [])
        self.assertEqual(r["motivo"], "Quem autoriza por você é o seu responsável.")

    async def test_quem_sai_da_casa_leva_a_conversa(self):
        await self.ajustar(self.rafael, "consentimento", {"qual": "mordomo", "dar": True})
        await self.pedir(self.rafael, "acende a bancada", [("aparelho", {"id": "luz-cozinha", "ligado": True})])
        await self.ajustar(self.marina, "tirar", {"id": "rafael"})
        self.assertEqual(await self.arm.falas_de("rafael"), [])
        self.assertEqual(len(await self.arm.agiu_recente(10)), 1)                    # "A casa agiu" fica, sem quem


if __name__ == "__main__":
    unittest.main()
