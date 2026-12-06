"""O banco local (banco.py): as tabelas que a integração aplica ao subir e o armazém do Postgres, com os mesmos
testes do núcleo (test_entrada.py e test_pedidos.py) rodando sobre ele.

Precisa de um Postgres de teste com o central/postgres/001_casa.sql aplicado e do asyncpg; o endereço vem em
AVX_POSTGRES (por exemplo, postgresql://avx_integracao@127.0.0.1:5432/casa). A Action sobe um e exige
(AVX_EXIGIR_POSTGRES=1); na máquina sem ele, estes testes são pulados.
"""

import os
import unittest

import testes.test_entrada as te
import testes.test_mordomo as tm
import testes.test_pedidos as tp

DSN = os.environ.get("AVX_POSTGRES", "")
try:
    import asyncpg  # noqa: F401

    from avx import banco
    PRONTO = bool(DSN)
except ImportError:
    PRONTO = False
if os.environ.get("AVX_EXIGIR_POSTGRES") == "1" and not PRONTO:
    raise RuntimeError("AVX_EXIGIR_POSTGRES=1, mas falta o asyncpg ou o AVX_POSTGRES")


class ComPostgres:
    async def novo_armazem(self):
        self.pool = await banco.abrir(DSN)
        armazem = banco.ArmazemPostgres(self.pool)
        await armazem.apagar_tudo()
        return armazem

    async def asyncTearDown(self):
        await self.pool.close()


@unittest.skipUnless(PRONTO, "sem o Postgres de teste")
class TesteEntradaPostgres(ComPostgres, te.TesteEntrada):
    pass


@unittest.skipUnless(PRONTO, "sem o Postgres de teste")
class TestePedidosPostgres(ComPostgres, tp.TestePedidos):
    pass


@unittest.skipUnless(PRONTO, "sem o Postgres de teste")
class TesteMordomoPostgres(ComPostgres, tm.TesteMordomo):
    pass


@unittest.skipUnless(PRONTO, "sem o Postgres de teste")
class TesteAplicar(unittest.IsolatedAsyncioTestCase):
    async def test_aplicar_de_novo_nao_faz_nada(self):
        pool = await banco.abrir(DSN)
        try:
            self.assertEqual(await banco.aplicar(pool), [])
            numeros = [r["numero"] for r in await pool.fetch("SELECT numero FROM avx.versoes ORDER BY numero")]
            self.assertEqual(numeros, [n for n, _ in banco.arquivos_sql()])
        finally:
            await pool.close()

    async def test_entregar_a_casa_limpa_todas_as_tabelas(self):
        pool = await banco.abrir(DSN)
        try:
            tabelas = {r["tablename"] for r in await pool.fetch(
                "SELECT tablename FROM pg_tables WHERE schemaname = 'avx'")}
            self.assertEqual(tabelas - {"versoes"}, set(banco.ArmazemPostgres.TABELAS))
        finally:
            await pool.close()

    def test_os_nomes_dos_arquivos(self):
        numeros = [n for n, _ in banco.arquivos_sql()]
        self.assertEqual(numeros, list(range(1, len(numeros) + 1)))


if __name__ == "__main__":
    unittest.main()
