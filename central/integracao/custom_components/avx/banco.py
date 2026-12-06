"""O banco local da integração: o esquema avx do Postgres da Central (DEC-009, DEC-121).

- aplicar(): ao subir, a integração aplica os arquivos de sql/ que ainda faltam nesta Central, em ordem, cada um numa
  transação, com uma trava para duas integrações nunca aplicarem ao mesmo tempo, e anota o número em avx.versoes.
- ArmazemPostgres: o mesmo armazém do nucleo/armazem.py (a versão na memória, dos testes, é o modelo), guardado no
  Postgres. Os testes rodam os mesmos testes do núcleo com ele, num Postgres de teste (testes/test_banco.py).

Usa o asyncpg, que o manifest.json pede ao Home Assistant. Nenhum dado daqui sai da casa (DEC-017).
"""

import asyncio
import json
import re
from pathlib import Path

PASTA_SQL = Path(__file__).parent / "sql"
TRAVA = 2026_12_05   # o número da trava do Postgres que só a integração da AVX usa


def arquivos_sql():
    """[(número, caminho)] dos arquivos NNN_assunto.sql, em ordem."""
    lista = []
    for p in sorted(PASTA_SQL.glob("*.sql")):
        m = re.match(r"^(\d{3})_[a-z0-9_]+\.sql$", p.name)
        if not m:
            raise ValueError(f"nome fora do padrão: {p.name}")
        lista.append((int(m.group(1)), p))
    return lista


def ler_sql():
    """[(número, texto)] de cada arquivo de sql/, em ordem. Lê o disco: no Home Assistant, roda fora do loop."""
    return [(n, p.read_text(encoding="utf-8")) for n, p in arquivos_sql()]


def _json(valor):
    return json.dumps(valor, default=str)   # uma data vira texto ISO


async def _preparar(conexao):
    await conexao.set_type_codec("jsonb", encoder=_json, decoder=json.loads, schema="pg_catalog")


async def abrir(dsn, textos=None, tentativas=5, espera=3):
    """O conjunto de conexões ao banco casa, já com as tabelas em dia. O Postgres do complemento pode subir depois do
    Home Assistant: tenta algumas vezes antes de desistir. textos: o ler_sql() já feito fora do loop."""
    import asyncpg
    for vez in range(tentativas):
        try:
            pool = await asyncpg.create_pool(dsn, min_size=1, max_size=4, init=_preparar)
            break
        except (OSError, asyncpg.PostgresError):
            if vez == tentativas - 1:
                raise
            await asyncio.sleep(espera)
    await aplicar(pool, textos if textos is not None else ler_sql())
    return pool


async def aplicar(pool, textos=None):
    """Aplica os arquivos de sql/ que faltam; devolve os números aplicados agora."""
    textos = textos if textos is not None else ler_sql()
    aplicados = []
    async with pool.acquire() as c:
        await c.execute("SELECT pg_advisory_lock($1)", TRAVA)
        try:
            await c.execute("CREATE TABLE IF NOT EXISTS avx.versoes (numero integer PRIMARY KEY, "
                            "aplicado timestamptz NOT NULL DEFAULT now())")
            feitos = {r["numero"] for r in await c.fetch("SELECT numero FROM avx.versoes")}
            for numero, texto in textos:
                if numero in feitos:
                    continue
                async with c.transaction():
                    await c.execute(texto)
                    await c.execute("INSERT INTO avx.versoes (numero) VALUES ($1)", numero)
                aplicados.append(numero)
        finally:
            await c.execute("SELECT pg_advisory_unlock($1)", TRAVA)
    return aplicados


def _pessoa(r):
    if not r:
        return None
    p = {**(r["dados"] or {}), "id": r["id"], "nome": r["nome"], "papel": r["papel"], "celular": r["celular"]}
    if r["ambientes"]:
        p["ambientes"] = list(r["ambientes"])
    elif r["papel"] == "limites":
        p["ambientes"] = []
    if r["quarto"]:
        p["quarto"] = r["quarto"]
    if r["convidado_por"]:
        p["convidado_por"] = r["convidado_por"]
    return p


_CONSENTIMENTO = ("dado", "dado_em", "versao", "declarado_por", "declarado_nome", "retirado_em")

_COLUNAS = ("id", "nome", "papel", "ambientes", "quarto", "celular", "convidado_por")


class ArmazemPostgres:
    def __init__(self, pool):
        self.pool = pool

    # As pessoas
    async def pessoa(self, id_):
        if not isinstance(id_, str):
            return None
        return _pessoa(await self.pool.fetchrow("SELECT * FROM avx.pessoas WHERE id = $1", id_))

    async def pessoas_do_papel(self, papel):
        return [_pessoa(r) for r in await self.pool.fetch("SELECT * FROM avx.pessoas WHERE papel = $1", papel)]

    async def todas_as_pessoas(self):
        return [_pessoa(r) for r in await self.pool.fetch("SELECT * FROM avx.pessoas ORDER BY id")]

    async def gravar_pessoa(self, pessoa):
        resto = {k: v for k, v in pessoa.items() if k not in _COLUNAS}
        await self.pool.execute(
            """INSERT INTO avx.pessoas (id, nome, papel, ambientes, quarto, celular, convidado_por, dados)
               VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
               ON CONFLICT (id) DO UPDATE SET nome = $2, papel = $3, ambientes = $4, quarto = $5, celular = $6,
                 convidado_por = $7, dados = $8""",
            pessoa["id"], pessoa.get("nome") or "", pessoa["papel"], list(pessoa.get("ambientes") or []),
            pessoa.get("quarto"), pessoa.get("celular") or "", pessoa.get("convidado_por"), resto)

    async def apagar_pessoa(self, id_):
        await self.pool.execute("DELETE FROM avx.pessoas WHERE id = $1", id_)   # as entradas e as favoritas saem junto

    # Os códigos
    async def gravar_codigo(self, codigo):
        await self.pool.execute(
            "INSERT INTO avx.codigos (resumo, celular, tipo, pessoa, criado, vence) VALUES ($1, $2, $3, $4, $5, $6)",
            codigo["resumo"], codigo["celular"], codigo["tipo"], codigo["pessoa"], codigo["criado"], codigo["vence"])

    async def codigos_do_celular(self, celular):
        return [dict(r) for r in await self.pool.fetch("SELECT * FROM avx.codigos WHERE celular = $1", celular)]

    async def codigos_do_tipo(self, tipo):
        return [dict(r) for r in await self.pool.fetch("SELECT * FROM avx.codigos WHERE tipo = $1 ORDER BY criado", tipo)]

    async def apagar_codigo(self, resumo):
        await self.pool.execute("DELETE FROM avx.codigos WHERE resumo = $1", resumo)

    async def apagar_codigos_do_tipo(self, tipo):
        await self.pool.execute("DELETE FROM avx.codigos WHERE tipo = $1", tipo)

    async def apagar_codigos_do_celular(self, celular, tipo):
        await self.pool.execute("DELETE FROM avx.codigos WHERE celular = $1 AND tipo = $2", celular, tipo)

    async def apagar_convites_de(self, pessoa):
        await self.pool.execute("DELETE FROM avx.codigos WHERE pessoa->>'convidado_por' = $1", pessoa)

    async def apagar_codigos_vencidos(self, agora):
        await self.pool.execute("DELETE FROM avx.codigos WHERE vence <= $1", agora)

    # As entradas
    async def gravar_entrada(self, resumo, entrada):
        await self.pool.execute(
            "INSERT INTO avx.entradas (resumo, pessoa, celular, entrou) VALUES ($1, $2, $3, $4)",
            resumo, entrada["pessoa"], entrada["celular"], entrada["entrou"])

    async def entrada(self, resumo):
        r = await self.pool.fetchrow("SELECT pessoa, celular, entrou FROM avx.entradas WHERE resumo = $1",
                                     resumo)
        return dict(r) if r else None

    async def apagar_entrada(self, resumo):
        await self.pool.execute("DELETE FROM avx.entradas WHERE resumo = $1", resumo)

    async def apagar_entradas_da_pessoa(self, pessoa):
        await self.pool.execute("DELETE FROM avx.entradas WHERE pessoa = $1", pessoa)

    async def apagar_entradas_do_papel(self, papel):
        await self.pool.execute(
            "DELETE FROM avx.entradas WHERE pessoa IN (SELECT id FROM avx.pessoas WHERE papel = $1)", papel)

    # As tentativas e as esperas
    async def tentativas_de(self, quem):
        return [r["quando"] for r in await self.pool.fetch(
            "SELECT quando FROM avx.tentativas WHERE quem = $1 ORDER BY quando", quem)]

    async def gravar_tentativas(self, quem, lista):
        async with self.pool.acquire() as c, c.transaction():
            await c.execute("DELETE FROM avx.tentativas WHERE quem = $1", quem)
            await c.executemany("INSERT INTO avx.tentativas (quem, quando) VALUES ($1, $2)",
                                [(quem, q) for q in lista])

    async def espera_de(self, quem):
        return await self.pool.fetchval("SELECT ate FROM avx.esperas WHERE quem = $1", quem)

    async def gravar_espera(self, quem, ate):
        if ate is None:
            await self.pool.execute("DELETE FROM avx.esperas WHERE quem = $1", quem)
        else:
            await self.pool.execute("INSERT INTO avx.esperas (quem, ate) VALUES ($1, $2) "
                                    "ON CONFLICT (quem) DO UPDATE SET ate = $2", quem, ate)

    # As cenas da família e do mordomo
    async def todas_as_cenas(self):
        return [{**r["dados"], "id": r["id"]} for r in await self.pool.fetch(
            "SELECT id, dados FROM avx.cenas ORDER BY id")]

    async def gravar_cena(self, cena):
        dados = {k: v for k, v in cena.items() if k != "id"}
        await self.pool.execute("INSERT INTO avx.cenas (id, dados) VALUES ($1, $2) "
                                "ON CONFLICT (id) DO UPDATE SET dados = $2", cena["id"], dados)

    async def apagar_cena(self, id_):
        async with self.pool.acquire() as c, c.transaction():
            await c.execute("DELETE FROM avx.cenas WHERE id = $1", id_)
            await c.execute("DELETE FROM avx.favoritas WHERE cena = $1", id_)

    # As favoritas (a chave (pessoa, cena) não deixa repetir; o núcleo nunca repete)
    async def favoritas_de(self, pessoa):
        return [r["cena"] for r in await self.pool.fetch(
            "SELECT cena FROM avx.favoritas WHERE pessoa = $1 ORDER BY ordem", pessoa)]

    async def gravar_favoritas(self, pessoa, lista):
        async with self.pool.acquire() as c, c.transaction():
            await c.execute("DELETE FROM avx.favoritas WHERE pessoa = $1", pessoa)
            await c.executemany("INSERT INTO avx.favoritas (pessoa, cena, ordem) VALUES ($1, $2, $3)",
                                [(pessoa, cena, i) for i, cena in enumerate(lista)])

    # As preferências de avisos (J3; sql/003)
    async def avisos_de(self, pessoa):
        return await self.pool.fetchval("SELECT dados FROM avx.preferencias_avisos WHERE pessoa = $1", pessoa)

    async def gravar_avisos(self, pessoa, dados):
        await self.pool.execute("INSERT INTO avx.preferencias_avisos (pessoa, dados) VALUES ($1, $2) "
                                "ON CONFLICT (pessoa) DO UPDATE SET dados = $2", pessoa, dados)

    # Os consentimentos (J4; sql/004)
    async def consentimentos_de(self, pessoa):
        linhas = await self.pool.fetch("SELECT * FROM avx.consentimentos WHERE pessoa = $1", pessoa)
        return {r["finalidade"]: {k: r[k] for k in _CONSENTIMENTO} for r in linhas}

    async def gravar_consentimento(self, pessoa, finalidade, registro):
        await self.pool.execute(
            """INSERT INTO avx.consentimentos (pessoa, finalidade, dado, dado_em, versao, declarado_por, declarado_nome,
                 retirado_em) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
               ON CONFLICT (pessoa, finalidade) DO UPDATE SET dado = $3, dado_em = $4, versao = $5,
                 declarado_por = $6, declarado_nome = $7, retirado_em = $8""",
            pessoa, finalidade, *(registro.get(k) for k in _CONSENTIMENTO))

    # O que o mordomo lembra (J10; sql/005)
    async def lembrancas_de(self, pessoa):
        return [dict(r) for r in await self.pool.fetch(
            "SELECT id, pessoa, texto, quando FROM avx.lembrancas WHERE pessoa = $1 ORDER BY quando DESC", pessoa)]

    async def gravar_lembranca(self, item):
        await self.pool.execute(
            "INSERT INTO avx.lembrancas (id, pessoa, texto, quando) VALUES ($1, $2, $3, $4) "
            "ON CONFLICT (id) DO UPDATE SET texto = $3 WHERE avx.lembrancas.pessoa = $2", item["id"], item["pessoa"], item["texto"], item["quando"])

    async def apagar_lembrancas(self, pessoa, id_=None):
        if id_ is None:
            await self.pool.execute("DELETE FROM avx.lembrancas WHERE pessoa = $1", pessoa)
        else:
            await self.pool.execute("DELETE FROM avx.lembrancas WHERE pessoa = $1 AND id = $2", pessoa, id_)

    # A conversa com o mordomo (M; sql/006)
    async def falas_de(self, pessoa, limite=None):
        if limite:
            linhas = await self.pool.fetch(
                "SELECT id, pessoa, quem, quando, texto, canal, extra FROM (SELECT id, pessoa, quem, quando, texto, canal, extra, ordem FROM avx.falas WHERE pessoa = $1 "
                "ORDER BY quando DESC, ordem DESC LIMIT $2) x ORDER BY quando, ordem", pessoa, limite)
        else:
            linhas = await self.pool.fetch("SELECT id, pessoa, quem, quando, texto, canal, extra FROM avx.falas "
                                           "WHERE pessoa = $1 ORDER BY quando, ordem", pessoa)
        return [dict(r) for r in linhas]

    async def gravar_fala(self, fala):
        await self.pool.execute(
            "INSERT INTO avx.falas (id, pessoa, quem, quando, texto, canal, extra) VALUES ($1, $2, $3, $4, $5, $6, $7)",
            fala["id"], fala["pessoa"], fala["quem"], fala["quando"], fala["texto"], fala["canal"],
            fala.get("extra") or {})

    async def apagar_falas(self, pessoa):
        await self.pool.execute("DELETE FROM avx.falas WHERE pessoa = $1", pessoa)

    # "A casa agiu" (sql/006)
    @staticmethod
    def _agiu(r):
        return dict(r)

    async def agiu_recente(self, limite):
        return [self._agiu(r) for r in await self.pool.fetch(
            "SELECT id, quando, oque, porque, quem, pessoa, antes, desfeito FROM avx.agiu ORDER BY quando DESC LIMIT $1",
            limite)]

    async def um_agiu(self, id_):
        r = await self.pool.fetchrow(
            "SELECT id, quando, oque, porque, quem, pessoa, antes, desfeito FROM avx.agiu WHERE id = $1", id_)
        return self._agiu(r) if r else None

    async def gravar_agiu(self, item):
        await self.pool.execute(
            "INSERT INTO avx.agiu (id, quando, oque, porque, quem, pessoa, antes, desfeito) "
            "VALUES ($1, $2, $3, $4, $5, $6, $7, $8)", item["id"], item["quando"], item["oque"], item["porque"],
            item["quem"], item.get("pessoa"), item.get("antes"),
            bool(item.get("desfeito")))

    async def marcar_desfeito(self, id_):
        await self.pool.execute("UPDATE avx.agiu SET desfeito = true WHERE id = $1", id_)

    # Entregar a casa (J8): todas as tabelas do esquema, menos avx.versoes (o test_banco.py confere a lista)
    TABELAS = ("pessoas", "codigos", "entradas", "tentativas", "esperas", "cenas", "favoritas", "preferencias_avisos",
               "consentimentos", "lembrancas", "falas", "agiu")

    async def apagar_tudo(self):
        await self.pool.execute("TRUNCATE " + ", ".join(f"avx.{t}" for t in self.TABELAS))
