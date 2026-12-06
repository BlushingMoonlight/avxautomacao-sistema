"""A tradução entre o Home Assistant e o contrato do App AVX (ha_mapa.py), sem o Home Assistant."""

import unittest

import testes.base  # noqa: F401  (o caminho do componente)

from avx import ha_mapa


class TesteMapa(unittest.IsolatedAsyncioTestCase):
    def test_a_luz(self):
        a = ha_mapa.aparelho("light.teto", "Luz do teto", "on", {"brightness": 128})
        self.assertEqual(a, {"id": "light.teto", "nome": "Luz do teto", "tipo": "luz", "artigo": "a",
                             "responde": True, "ligado": True, "brilho": 50})
        self.assertFalse(ha_mapa.aparelho("light.teto", "Luz", "unavailable", {})["responde"])
        self.assertEqual(ha_mapa.aparelho("light.teto", "Luz", "on", {"brightness": 1})["brilho"], 1)

    def test_a_cortina_e_a_tv(self):
        self.assertTrue(ha_mapa.aparelho("cover.sala", "Cortina", "opening", {})["aberta"])
        self.assertFalse(ha_mapa.aparelho("cover.sala", "Cortina", "closed", {})["aberta"])
        self.assertFalse(ha_mapa.aparelho("media_player.tv", "TV", "standby", {})["ligado"])

    def test_o_que_nao_e_aparelho(self):
        self.assertIsNone(ha_mapa.aparelho("sensor.temperatura", "Temperatura", "22", {}))

    def test_o_clima_e_a_presenca(self):
        self.assertEqual(ha_mapa.clima("climate.sala", "cool", {"temperature": 23}),
                         {"id": "climate.sala", "ligado": True, "temperatura": 23, "responde": True})
        self.assertTrue(ha_mapa.presenca([("off", {"device_class": "door"}), ("on", {"device_class": "occupancy"})]))
        self.assertFalse(ha_mapa.presenca([("on", {"device_class": "door"})]))

    def test_os_servicos(self):
        self.assertEqual(ha_mapa.servicos("light.teto", {"ligado": False}),
                         [("light", "turn_off", {"entity_id": "light.teto"})])
        self.assertEqual(ha_mapa.servicos("light.teto", {"ligado": True, "brilho": 40}),
                         [("light", "turn_on", {"entity_id": "light.teto", "brightness_pct": 40})])
        self.assertEqual(ha_mapa.servicos("cover.sala", {"aberta": False}),
                         [("cover", "close_cover", {"entity_id": "cover.sala"})])
        self.assertEqual(ha_mapa.servicos("climate.sala", {"temperatura": 22}),
                         [("climate", "set_temperature", {"entity_id": "climate.sala", "temperature": 22})])
        self.assertEqual(ha_mapa.servicos("lock.frente", {"ligado": True}), [])

    def test_o_alarme(self):
        self.assertEqual(ha_mapa.alarme("armed_away"), "armado")
        self.assertEqual(ha_mapa.alarme("triggered"), "disparado")
        self.assertEqual(ha_mapa.alarme("disarmed"), "desarmado")
        self.assertEqual(ha_mapa.alarme("arming"), "armado")

    def test_o_clima_na_cena_vai_com_o_modo(self):
        ida = ha_mapa.cena_para_o_home_assistant({"id": "x", "nome": "X", "estados": [
            {"id": "climate.sala", "ligado": True, "temperatura": 22}, {"id": "climate.suite", "ligado": False}]},
            {"climate.sala": "cool"})
        self.assertEqual(ida["entities"]["climate.sala"], {"state": "cool", "temperature": 22})
        self.assertEqual(ida["entities"]["climate.suite"], {"state": "off"})

    def test_nenhuma_entidade_sai_sem_estado(self):
        ida = ha_mapa.cena_para_o_home_assistant({"id": "x", "nome": "X", "estados": [
            {"id": "climate.sala", "ligado": True}, {"id": "light.a", "brilho": 40}, {"id": "cover.b"},
            {"id": "media_player.tv"}, {"id": "light.c", "ligado": False}]})
        for entidade, alvo in ida["entities"].items():
            self.assertIsInstance(alvo.get("state"), str, entidade)
        self.assertEqual(set(ida["entities"]), {"light.a", "light.c"})
        self.assertEqual(ida["entities"]["light.a"], {"state": "on", "brightness": 102})

    def test_a_cena_vai_e_volta(self):
        do_ha = {"id": "1701", "name": "Jantar", "entities": {"light.teto": {"state": "on", "brightness": 153},
                                                             "cover.sala": {"state": "closed"},
                                                             "media_player.tv": "off"}}
        cena = ha_mapa.cena_de_entrega(do_ha)
        self.assertEqual(cena, {"id": "1701", "nome": "Jantar", "estados": [
            {"id": "light.teto", "ligado": True, "brilho": 60}, {"id": "cover.sala", "aberta": False},
            {"id": "media_player.tv", "ligado": False}]})
        de_volta = ha_mapa.cena_para_o_home_assistant(cena)
        self.assertEqual(de_volta["entities"]["light.teto"], {"state": "on", "brightness": 153})
        self.assertEqual(de_volta["entities"]["cover.sala"], {"state": "closed"})


if __name__ == "__main__":
    unittest.main()


class TesteRegra(unittest.TestCase):
    def test_a_descricao_em_tres_partes(self):
        r = ha_mapa.regra({"id": "1700", "alias": "A luz que segue o sol",
                           "description": "Quando: o sol se põe\nSe: alguém está em casa\nFaça: acender a varanda"}, "on")
        self.assertEqual(r, {"id": "1700", "nome": "A luz que segue o sol", "origem": "instalacao", "ligada": True,
                             "responde": True, "quando": "o sol se põe", "se": "alguém está em casa",
                             "faca": "acender a varanda"})

    def test_a_descricao_solta_e_a_regra_sem_entidade(self):
        r = ha_mapa.regra({"id": 42, "description": "Fecha as cortinas\nao meio-dia"}, None)
        self.assertEqual((r["id"], r["nome"], r["quando"], r["ligada"], r["responde"]),
                         ("42", "42", "Fecha as cortinas ao meio-dia", False, False))
        self.assertFalse(ha_mapa.regra({"id": "x"}, "off")["ligada"])
