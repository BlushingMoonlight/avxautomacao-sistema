-- 001_sistema.sql — O sistema: os SQL aplicados e o aplicador.
--
-- O que é: a tabela avx.sql_aplicados e a função avx.aplicar_sql, que o workflow 00 chama para aplicar cada arquivo
--   de sql/ uma vez só, inteiro ou nada (DEC-118, o padrão do toada-sistema e do ADR 0003).
-- Quem usa: o workflow 00 (00 - Sistema - Aplicar SQL (GitHub)), pela Action "Publicar no banco e no n8n".
-- Pode rodar de novo: sim. Tudo é IF NOT EXISTS ou CREATE OR REPLACE. É o primeiro arquivo: antes dele, o workflow 00
--   cria só a avx.sql_aplicados e a avx.aplicar_sql com o mesmo texto daqui (sql/LEIA-ME.md, "O primeiro arquivo").
-- Banco: avx. Esquema: avx. Dono: avx_n8n (DEC-106, ADR 0012). Sem dado de pessoa nestas tabelas.
-- Sem BEGIN/COMMIT: o arquivo inteiro já roda numa transação.

SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '60s';

-- ---------------------------------------------------------------------------------------------------------------
-- 1. Os SQL aplicados (o workflow 00 anota cada arquivo de sql/ que rodou)
-- ---------------------------------------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS avx.sql_aplicados (
  arquivo     text        PRIMARY KEY CHECK (arquivo ~ '^[0-9]{3}_[a-z0-9_]+\.sql$'),
  resumo      text        NOT NULL CHECK (resumo ~ '^[0-9a-f]{64}$'),
  aplicado_em timestamptz NOT NULL DEFAULT now()
);
COMMENT ON TABLE  avx.sql_aplicados IS 'Cada arquivo de sql/ que o workflow 00 já aplicou. Arquivo aplicado não roda de novo (DEC-118).';
COMMENT ON COLUMN avx.sql_aplicados.arquivo IS 'O nome do arquivo (NNN_assunto.sql).';
COMMENT ON COLUMN avx.sql_aplicados.resumo IS 'O SHA-256 do texto do arquivo, como a Action mandou: mostra se o arquivo mudou depois de aplicado.';
COMMENT ON COLUMN avx.sql_aplicados.aplicado_em IS 'Quando foi aplicado.';

-- ---------------------------------------------------------------------------------------------------------------
-- 2. O aplicador (um arquivo por vez, inteiro ou nada, uma vez só)
-- ---------------------------------------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION avx.aplicar_sql(p_arquivo text, p_sql text, p_resumo text)
RETURNS text
LANGUAGE plpgsql
SET search_path = avx, public
AS $fn$
DECLARE
  v_resumo text;
BEGIN
  IF p_arquivo IS NULL OR p_arquivo !~ '^[0-9]{3}_[a-z0-9_]+\.sql$' THEN
    RAISE EXCEPTION 'nome de arquivo inválido';
  END IF;
  IF p_resumo IS NULL OR p_resumo !~ '^[0-9a-f]{64}$' THEN
    RAISE EXCEPTION 'resumo inválido';
  END IF;
  -- Um pedido de cada vez: duas publicações juntas esperam uma pela outra.
  PERFORM pg_advisory_xact_lock(hashtext('avx.aplicar_sql'));
  SELECT s.resumo INTO v_resumo FROM avx.sql_aplicados s WHERE s.arquivo = p_arquivo;
  IF FOUND THEN
    RETURN CASE WHEN v_resumo = p_resumo THEN 'ja_aplicado' ELSE 'ja_aplicado_diferente' END;
  END IF;
  EXECUTE p_sql;
  INSERT INTO avx.sql_aplicados (arquivo, resumo) VALUES (p_arquivo, p_resumo);
  RETURN 'aplicado';
END
$fn$;
COMMENT ON FUNCTION avx.aplicar_sql(text, text, text) IS 'Workflow 00: aplica um arquivo de sql/ uma vez só, inteiro ou nada, e anota em sql_aplicados.';

-- ---------------------------------------------------------------------------------------------------------------
-- 3. Ninguém além do dono (avx_n8n) lê, grava ou chama nada do esquema avx
-- ---------------------------------------------------------------------------------------------------------------
REVOKE ALL ON ALL TABLES IN SCHEMA avx FROM PUBLIC;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA avx FROM PUBLIC;
REVOKE ALL ON ALL FUNCTIONS IN SCHEMA avx FROM PUBLIC;
-- Sem IN SCHEMA: só a regra geral do dono tira o EXECUTE que o PUBLIC ganha em toda função nova.
ALTER DEFAULT PRIVILEGES REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC;
