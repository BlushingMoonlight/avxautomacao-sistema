"""Os sinais técnicos da Central (J7, DEC-212): lidos de arquivos do sistema, com None no que não se mede."""

import os
import tempfile
import unittest

import testes.base  # noqa: F401  (o caminho do componente)
from avx import sinais


class TesteSinais(unittest.TestCase):
    def setUp(self):
        self.pasta = tempfile.mkdtemp()
        self.uptime = os.path.join(self.pasta, "uptime")
        self.thermal = os.path.join(self.pasta, "thermal")

    def zona(self, nome, tipo, mili):
        os.makedirs(os.path.join(self.thermal, nome))
        with open(os.path.join(self.thermal, nome, "type"), "w") as f:
            f.write(tipo + "\n")
        with open(os.path.join(self.thermal, nome, "temp"), "w") as f:
            f.write(f"{mili}\n")

    def test_le_o_que_existe(self):
        with open(self.uptime, "w") as f:
            f.write("273600.55 1000.00\n")                         # 3 dias e 4 horas
        self.zona("thermal_zone0", "gpu-thermal", 41000)
        self.zona("thermal_zone1", "cpu-thermal", 47600)
        s = sinais.ler(self.pasta, "0.1.0", self.uptime, self.thermal)
        self.assertEqual((s["ligadaHa"], s["temperatura"], s["temperaturaNormal"], s["versao"]), (3, 48, True, "0.1.0"))
        self.assertTrue(0 <= s["espaco"] <= 100)
        self.assertIn(s["espacoFolga"], (True, False))

    def test_quente(self):
        self.zona("thermal_zone0", "soc", 81200)
        s = sinais.ler(self.pasta, "", self.uptime, self.thermal)
        self.assertEqual((s["temperatura"], s["temperaturaNormal"], s["versao"]), (81, False, None))

    def test_sem_a_medida(self):
        s = sinais.ler(os.path.join(self.pasta, "nao-existe"), None, self.uptime, self.thermal)
        self.assertEqual(s, {"ligadaHa": None, "espaco": None, "espacoFolga": None, "temperatura": None,
                             "temperaturaNormal": None, "versao": None})


if __name__ == "__main__":
    unittest.main()
