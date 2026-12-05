-- 004_maria_volta.sql — A volta da Maria: a pessoa que saiu (pessoa.saiu) para de gerar avisos a ela.
--
-- O que é: o lado da AVX do caminho de volta da Maria (seção 3.16 do docs/fluxo/negocios.md do marialuisa-sistema,
--   DEC-279 de lá; DEC-202 daqui). Quando a pessoa diz "pare" à Maria, ou o Jean manda a Maria esquecê-la, a Maria
--   manda o pessoa.saiu ao webhook /webhook/maria/saida do n8n da AVX (o workflow 12). A AVX acha a pessoa pelo número
--   do contato (ref_externa), anota que ela saiu, tira da fila o formulario.enviado que ainda não foi e não manda mais
--   esse aviso dela. O cadastro fica: sair da Maria não apaga a pessoa (o apagar é o pedido do titular, o workflow 03).
-- Quem usa: o workflow 12 (avx.maria_receber_saida); o 10, pelo gatilho do sql/003 (avx.maria_formulario, aqui com a
--   pessoa que saiu de fora).
-- Pode rodar de novo: sim. Tudo é IF NOT EXISTS, CREATE OR REPLACE ou ON CONFLICT DO NOTHING.
-- NASCE DESLIGADO: enquanto a "chave_maria_sha256" da avx.maria_config estiver vazia, toda chamada recebe 401 e nada
--   muda. O Jean cola o SHA-256 da chave quando ligar, no terminal do Postgres (nunca no repositório).
-- Banco: avx. Esquema: avx. Dono: avx_n8n. Dados pessoais (LGPD): nada daqui sai em PR, Issue, commit nem log.
-- Sem BEGIN/COMMIT: o arquivo inteiro já roda numa transação.

SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '60s';

-- ---------------------------------------------------------------------------------------------------------------
-- 1. A chave da Maria para a AVX: só o SHA-256 (vazio = desligado)
-- ---------------------------------------------------------------------------------------------------------------
ALTER TABLE avx.maria_config DROP CONSTRAINT IF EXISTS maria_config_nome_check;
ALTER TABLE avx.maria_config ADD CONSTRAINT maria_config_nome_check
  CHECK (nome IN ('tipos', 'url', 'chave_eventos', 'chave_maria_sha256'));
COMMENT ON COLUMN avx.maria_config.nome IS 'tipos (os tipos de aviso que entram na fila, separados por vírgula; muda por SQL num PR), url (o endereço do n8n da Maria, https), chave_eventos (a chave da AVX para os eventos, com pelo menos 32 caracteres) ou chave_maria_sha256 (o SHA-256, em 64 letras de 0 a 9 e a a f, da chave da Maria para a AVX, que chega no x-ml-chave do pessoa.saiu; sql/004).';
INSERT INTO avx.maria_config (nome, valor) VALUES ('chave_maria_sha256', '')
ON CONFLICT (nome) DO NOTHING;

-- ---------------------------------------------------------------------------------------------------------------
-- 2. Quem saiu da Maria (avx.clientes)
-- ---------------------------------------------------------------------------------------------------------------
ALTER TABLE avx.clientes ADD COLUMN IF NOT EXISTS maria_saiu_em     timestamptz;
ALTER TABLE avx.clientes ADD COLUMN IF NOT EXISTS maria_saiu_motivo text CHECK (maria_saiu_motivo IN ('pare', 'esquecer'));
COMMENT ON COLUMN avx.clientes.maria_saiu_em IS 'maria_saiu: quando a Maria avisou que a pessoa saiu (pessoa.saiu); daí em diante, nenhum aviso dela vai à Maria (sql/004, DEC-202). Vazio = nunca saiu.';
COMMENT ON COLUMN avx.clientes.maria_saiu_motivo IS 'maria_saiu: pare (a pessoa pediu à Maria para parar) ou esquecer (o Jean mandou a Maria esquecê-la); o esquecer fica, se vierem os dois.';

-- ---------------------------------------------------------------------------------------------------------------
-- 3. Os pessoa.saiu recebidos (o repetido é ignorado; 30 dias)
-- ---------------------------------------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS avx.maria_entrada (
  evento_id     uuid        PRIMARY KEY,
  conteudo_hash text        NOT NULL CHECK (conteudo_hash ~ '^[0-9a-f]{64}$'),
  recebido_em   timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS maria_entrada_recebido ON avx.maria_entrada (recebido_em);
COMMENT ON TABLE  avx.maria_entrada IS 'Os pessoa.saiu que a Maria mandou, só para reconhecer o repetido (seção 3.16 do plano dela): sem a referência, o telefone nem o motivo; cada linha sai em 30 dias (sql/004, DEC-202).';
COMMENT ON COLUMN avx.maria_entrada.evento_id IS 'O id do evento, o mesmo em todo reenvio da Maria.';
COMMENT ON COLUMN avx.maria_entrada.conteudo_hash IS 'O SHA-256 do corpo recebido: o mesmo id com outro conteúdo recebe 409.';
COMMENT ON COLUMN avx.maria_entrada.recebido_em IS 'Quando chegou; conta também o limite de 60 por minuto.';

-- ---------------------------------------------------------------------------------------------------------------
-- 4. Receber o pessoa.saiu (workflow 12): devolve o código HTTP e o corpo da resposta
-- ---------------------------------------------------------------------------------------------------------------
-- As respostas são as do contrato da Maria (seção 3.16): 202 recebido; 200 o repetido com o mesmo conteúdo; 409 o
-- mesmo evento_id com outro conteúdo; 401 a chave que não confere (e toda chamada, enquanto a AVX estiver desligada);
-- 403 outro tipo; 400 campo faltando, a mais ou fora do formato; 429 60 ou mais no último minuto. O contato que a
-- AVX não conhece (ou que já foi apagado) também recebe 202 e nada muda. A chave chega só para virar SHA-256 aqui.
CREATE OR REPLACE FUNCTION avx.maria_receber_saida(p_chave text, p_corpo text)
RETURNS TABLE (codigo integer, corpo jsonb)
LANGUAGE plpgsql
SET search_path = avx, public
AS $fn$
DECLARE
  v_esperado text;
  v_corpo    jsonb;
  v_hash     text;
  v_visto    text;
  v_id       uuid;
  v_motivo   text;
  v_ref      text;
  v_cliente  bigint;
  v_campos   text[] := ARRAY['dados', 'evento_id', 'ocorrido_em', 'pessoa', 'ref_externa', 'tipo', 'versao'];
  v_faltou   text;
BEGIN
  -- A chave: sem o SHA-256 configurado, nada passa (desligado)
  SELECT lower(btrim(valor)) INTO v_esperado FROM avx.maria_config WHERE nome = 'chave_maria_sha256';
  IF coalesce(v_esperado, '') !~ '^[0-9a-f]{64}$' OR coalesce(p_chave, '') = ''
     OR encode(sha256(convert_to(p_chave, 'UTF8')), 'hex') <> v_esperado THEN
    RETURN QUERY SELECT 401, jsonb_build_object('erro', 'chave'); RETURN;
  END IF;

  -- O corpo: um objeto JSON com exatamente os campos do contrato
  BEGIN
    v_corpo := p_corpo::jsonb;
  EXCEPTION WHEN OTHERS THEN
    v_corpo := NULL;
  END;
  IF v_corpo IS NULL OR jsonb_typeof(v_corpo) <> 'object' THEN
    RETURN QUERY SELECT 400, jsonb_build_object('erro', 'campo', 'campo', 'corpo'); RETURN;
  END IF;
  SELECT x INTO v_faltou FROM unnest(v_campos) x WHERE NOT v_corpo ? x ORDER BY x LIMIT 1;
  IF v_faltou IS NULL THEN
    SELECT k INTO v_faltou FROM jsonb_object_keys(v_corpo) k WHERE k <> ALL (v_campos) ORDER BY k LIMIT 1;
  END IF;
  IF v_faltou IS NOT NULL THEN
    RETURN QUERY SELECT 400, jsonb_build_object('erro', 'campo', 'campo', v_faltou); RETURN;
  END IF;
  IF jsonb_typeof(v_corpo->'tipo') <> 'string' THEN
    RETURN QUERY SELECT 400, jsonb_build_object('erro', 'campo', 'campo', 'tipo'); RETURN;
  END IF;
  IF v_corpo->>'tipo' <> 'pessoa.saiu' THEN
    RETURN QUERY SELECT 403, jsonb_build_object('erro', 'tipo_nao_permitido'); RETURN;
  END IF;
  v_faltou := CASE
    WHEN v_corpo->'versao' <> '1'::jsonb THEN 'versao'
    WHEN jsonb_typeof(v_corpo->'evento_id') <> 'string'
      OR v_corpo->>'evento_id' !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' THEN 'evento_id'
    WHEN jsonb_typeof(v_corpo->'ocorrido_em') <> 'string'
      OR v_corpo->>'ocorrido_em' !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}(\.[0-9]{1,6})?([+-][0-9]{2}:[0-9]{2}|Z)$'
      THEN 'ocorrido_em'
    WHEN jsonb_typeof(v_corpo->'ref_externa') <> 'string' OR length(v_corpo->>'ref_externa') NOT BETWEEN 1 AND 64
      THEN 'ref_externa'
    WHEN jsonb_typeof(v_corpo->'pessoa') <> 'object' OR (SELECT count(*) FROM jsonb_object_keys(v_corpo->'pessoa')) <> 1
      OR jsonb_typeof(v_corpo->'pessoa'->'telefone_hmac') <> 'string'
      OR v_corpo->'pessoa'->>'telefone_hmac' !~ '^[0-9a-f]{64}$' THEN 'pessoa'
    WHEN jsonb_typeof(v_corpo->'dados') <> 'object' OR (SELECT count(*) FROM jsonb_object_keys(v_corpo->'dados')) <> 1
      OR jsonb_typeof(v_corpo->'dados'->'motivo') <> 'string'
      OR v_corpo->'dados'->>'motivo' NOT IN ('pare', 'esquecer') THEN 'dados'
  END;
  IF v_faltou IS NOT NULL THEN
    RETURN QUERY SELECT 400, jsonb_build_object('erro', 'campo', 'campo', v_faltou); RETURN;
  END IF;
  BEGIN
    PERFORM (v_corpo->>'ocorrido_em')::timestamptz;
  EXCEPTION WHEN OTHERS THEN
    RETURN QUERY SELECT 400, jsonb_build_object('erro', 'campo', 'campo', 'ocorrido_em'); RETURN;
  END;

  v_id     := (v_corpo->>'evento_id')::uuid;
  v_motivo := v_corpo->'dados'->>'motivo';
  v_ref    := v_corpo->>'ref_externa';
  -- O jsonb guarda as chaves sempre na mesma ordem: o mesmo conteúdo dá o mesmo SHA-256
  v_hash   := encode(sha256(convert_to(v_corpo::text, 'UTF8')), 'hex');

  -- O repetido: o mesmo conteúdo é ignorado; outro conteúdo, 409
  DELETE FROM avx.maria_entrada e WHERE e.recebido_em < now() - interval '30 days';
  SELECT e.conteudo_hash INTO v_visto FROM avx.maria_entrada e WHERE e.evento_id = v_id;
  IF FOUND THEN
    IF v_visto = v_hash THEN
      RETURN QUERY SELECT 200, jsonb_build_object('recebido', true, 'evento_id', v_id, 'duplicado', true); RETURN;
    END IF;
    RETURN QUERY SELECT 409, jsonb_build_object('erro', 'evento_id_repetido'); RETURN;
  END IF;

  -- O limite: 60 por minuto (a Maria manda um por pessoa; mais que isso é engano ou abuso)
  IF (SELECT count(*) FROM avx.maria_entrada e WHERE e.recebido_em > now() - interval '1 minute') >= 60 THEN
    RETURN QUERY SELECT 429, jsonb_build_object('erro', 'limite', 'tente_depois_min', 1); RETURN;
  END IF;

  INSERT INTO avx.maria_entrada (evento_id, conteudo_hash) VALUES (v_id, v_hash)
  ON CONFLICT (evento_id) DO NOTHING;
  IF NOT FOUND THEN   -- duas chamadas juntas com o mesmo id: a outra gravou primeiro
    SELECT e.conteudo_hash INTO v_visto FROM avx.maria_entrada e WHERE e.evento_id = v_id;
    IF v_visto = v_hash THEN
      RETURN QUERY SELECT 200, jsonb_build_object('recebido', true, 'evento_id', v_id, 'duplicado', true); RETURN;
    END IF;
    RETURN QUERY SELECT 409, jsonb_build_object('erro', 'evento_id_repetido'); RETURN;
  END IF;

  -- A pessoa: pelo número do contato (o que a AVX mandou como ref_externa). O HMAC do telefone é da chave da Maria,
  -- que a AVX não tem: não acha ninguém e não é guardado.
  IF v_ref ~ '^[0-9]{1,18}$' THEN
    SELECT t.cliente_id INTO v_cliente FROM avx.contatos t WHERE t.id = v_ref::bigint;
  END IF;
  IF v_cliente IS NOT NULL THEN
    UPDATE avx.clientes c
       SET maria_saiu_em = coalesce(c.maria_saiu_em, now()),
           maria_saiu_motivo = CASE WHEN c.maria_saiu_motivo = 'esquecer' OR v_motivo = 'esquecer' THEN 'esquecer'
                                    ELSE 'pare' END
     WHERE c.id = v_cliente;
    -- O formulario.enviado que ainda não saiu não sai mais
    DELETE FROM avx.maria_saida s
     WHERE s.estado = 'pendente' AND s.tipo = 'formulario.enviado'
       AND s.ref_externa IN (SELECT t.id::text FROM avx.contatos t WHERE t.cliente_id = v_cliente);
  END IF;
  RETURN QUERY SELECT 202, jsonb_build_object('recebido', true, 'evento_id', v_id, 'duplicado', false);
END
$fn$;
COMMENT ON FUNCTION avx.maria_receber_saida(text, text) IS 'Workflow 12: confere a chave (pelo SHA-256 da avx.maria_config; vazia = 401 para tudo) e o corpo do pessoa.saiu, ignora o repetido e anota na pessoa (pelo número do contato) que ela saiu da Maria, sem apagar o cadastro. Devolve o código HTTP e o corpo da resposta (sql/004, DEC-202).';

-- ---------------------------------------------------------------------------------------------------------------
-- 5. O formulario.enviado deixa de fora quem saiu da Maria (o resto como no sql/003)
-- ---------------------------------------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION avx.maria_formulario(p_contato bigint)
RETURNS uuid
LANGUAGE plpgsql
SET search_path = avx, public
AS $fn$
DECLARE
  v_tipos text[];
  v_id    uuid := gen_random_uuid();
  v_corpo jsonb;
  t       avx.contatos;
  c       avx.clientes;
BEGIN
  SELECT string_to_array(regexp_replace(valor, '\s', '', 'g'), ',') INTO v_tipos FROM avx.maria_config WHERE nome = 'tipos';
  IF v_tipos IS NULL OR NOT ('formulario.enviado' = ANY (v_tipos)) THEN RETURN NULL; END IF;
  SELECT * INTO t FROM avx.contatos WHERE id = p_contato;
  IF NOT FOUND THEN RETURN NULL; END IF;
  SELECT * INTO c FROM avx.clientes WHERE id = t.cliente_id;
  -- Quem saiu da Maria (o pare ou o esquecer, sql/004) não volta a ela pelo formulário
  IF c.maria_saiu_em IS NOT NULL THEN RETURN NULL; END IF;
  v_corpo := jsonb_build_object(
    'versao', 1,
    'evento_id', v_id,
    'tipo', 'formulario.enviado',
    'ocorrido_em', avx.maria_hora(t.recebido_em),
    'ref_externa', t.id::text,
    'pessoa', jsonb_build_object('nome', c.nome, 'telefone', avx.maria_telefone(c.celular), 'email', c.email,
                                 'cidade', c.cidade),
    'origem', jsonb_build_object('canal', 'formulario', 'pagina', t.origem_pagina, 'referrer', t.origem_referrer,
                                 'utm_source', t.utm_source, 'utm_medium', t.utm_medium, 'utm_campaign', t.utm_campaign),
    'consentimento', jsonb_build_object('whatsapp', t.aceite_mensagem, 'texto_versao', t.aceite_texto_versao,
                                        'marcado_em', avx.maria_hora(t.aceite_em)),
    'dados', jsonb_build_object('formulario', 'contato', 'assunto', t.tipo_projeto, 'cidade', c.cidade, 'uf', c.uf,
                                'mensagem', t.mensagem));
  INSERT INTO avx.maria_saida (evento_id, tipo, ref_externa, corpo)
  VALUES (v_id, 'formulario.enviado', t.id::text, v_corpo)
  ON CONFLICT (tipo, ref_externa) DO NOTHING;
  RETURN CASE WHEN FOUND THEN v_id END;
EXCEPTION WHEN OTHERS THEN
  -- Só o código: a mensagem do Postgres traria a linha com os dados da pessoa.
  RAISE WARNING 'maria: o aviso do contato não entrou na fila (código %)', SQLSTATE;
  RETURN NULL;
END
$fn$;
COMMENT ON FUNCTION avx.maria_formulario(bigint) IS 'Grava na avx.maria_saida o formulario.enviado do contato, se o tipo estiver ligado na avx.maria_config e a pessoa não tiver saído da Maria; um por contato; nunca dá erro (sql/003, DEC-192; quem saiu, sql/004, DEC-202).';

-- ---------------------------------------------------------------------------------------------------------------
-- 6. Ninguém além do dono (avx_n8n)
-- ---------------------------------------------------------------------------------------------------------------
REVOKE ALL ON ALL TABLES IN SCHEMA avx FROM PUBLIC;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA avx FROM PUBLIC;
REVOKE ALL ON ALL FUNCTIONS IN SCHEMA avx FROM PUBLIC;
