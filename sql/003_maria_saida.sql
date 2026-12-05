-- 003_maria_saida.sql — A saída para a Maria: a origem, a campanha e o aceite do contato, e a fila dos avisos.
--
-- O que é: o lado da AVX do passo 13 do plano da Maria (docs/planos/maria-funcionaria.md do marialuisa-sistema, seções
--   7.8 e 8; ADR 0014 do saas-standards; DEC-192). O contato do site passa a guardar de onde veio (a página, o
--   referrer e a campanha) e o aceite da caixa "por mensagem no celular", e o workflow 10 grava antes do e-mail
--   (avx.receber_contato). Ao gravar, o aviso formulario.enviado entra na fila avx.maria_saida na mesma transação, e o
--   workflow 11 manda e reenvia. O pedido do titular que apaga uma pessoa manda o pessoa.esquecer.
-- Quem usa: o workflow 10 (avx.receber_contato), o 11 (avx.maria_saida_lote e avx.maria_saida_resultado) e o 03, pela
--   avx.apagar_cliente.
-- Pode rodar de novo: sim. Tudo é IF NOT EXISTS, CREATE OR REPLACE ou ON CONFLICT DO NOTHING.
-- NASCE DESLIGADO: nada entra na fila enquanto a lista "tipos" da avx.maria_config estiver vazia (liga por SQL num PR),
--   e nada sai enquanto a "url" e a "chave_eventos" não estiverem lá (o Jean cola no terminal do Postgres quando ligar;
--   nunca no repositório).
-- Banco: avx. Esquema: avx. Dono: avx_n8n. Dados pessoais (LGPD): nada daqui sai em PR, Issue, commit nem log.
-- Sem BEGIN/COMMIT: o arquivo inteiro já roda numa transação.

SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '60s';

-- ---------------------------------------------------------------------------------------------------------------
-- 1. De onde veio o contato e o aceite (avx.contatos)
-- ---------------------------------------------------------------------------------------------------------------
ALTER TABLE avx.contatos ADD COLUMN IF NOT EXISTS origem_pagina       text CHECK (length(origem_pagina) <= 200);
ALTER TABLE avx.contatos ADD COLUMN IF NOT EXISTS origem_referrer     text CHECK (length(origem_referrer) <= 200);
ALTER TABLE avx.contatos ADD COLUMN IF NOT EXISTS utm_source          text CHECK (length(utm_source) <= 100);
ALTER TABLE avx.contatos ADD COLUMN IF NOT EXISTS utm_medium          text CHECK (length(utm_medium) <= 100);
ALTER TABLE avx.contatos ADD COLUMN IF NOT EXISTS utm_campaign        text CHECK (length(utm_campaign) <= 100);
ALTER TABLE avx.contatos ADD COLUMN IF NOT EXISTS aceite_mensagem     boolean NOT NULL DEFAULT false;
ALTER TABLE avx.contatos ADD COLUMN IF NOT EXISTS aceite_texto_versao text CHECK (aceite_texto_versao ~ '^[0-9]{4}-[0-9]{2}-v[0-9]{1,3}$');
ALTER TABLE avx.contatos ADD COLUMN IF NOT EXISTS aceite_em           timestamptz;
COMMENT ON COLUMN avx.contatos.origem_pagina IS 'contato_origem: a página do site de onde o formulário foi enviado (só o caminho, sem o que vem depois do "?").';
COMMENT ON COLUMN avx.contatos.origem_referrer IS 'contato_origem: o site de onde a pessoa chegou (só o domínio), ou vazio se veio direto.';
COMMENT ON COLUMN avx.contatos.utm_source IS 'contato_campanha: o utm_source do endereço, quando a pessoa veio de uma campanha.';
COMMENT ON COLUMN avx.contatos.utm_medium IS 'contato_campanha: o utm_medium do endereço.';
COMMENT ON COLUMN avx.contatos.utm_campaign IS 'contato_campanha: o utm_campaign do endereço.';
COMMENT ON COLUMN avx.contatos.aceite_mensagem IS 'aceite_mensagem: a caixa "Aceito que a AVX fale comigo por mensagem no celular, inclusive pela assistente virtual dela", desmarcada por padrão e nunca obrigatória (seção 11.4 do plano da Maria).';
COMMENT ON COLUMN avx.contatos.aceite_texto_versao IS 'aceite_mensagem: a versão do texto da caixa que a pessoa viu (AAAA-MM-vN).';
COMMENT ON COLUMN avx.contatos.aceite_em IS 'aceite_mensagem: quando a pessoa enviou o formulário com a caixa marcada.';

-- ---------------------------------------------------------------------------------------------------------------
-- 2. A configuração do aviso à Maria (vazia = desligado)
-- ---------------------------------------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS avx.maria_config (
  nome  text PRIMARY KEY CHECK (nome IN ('tipos', 'url', 'chave_eventos')),
  valor text NOT NULL DEFAULT ''
);
COMMENT ON TABLE  avx.maria_config IS 'O aviso à Maria (sql/003, DEC-192): os tipos ligados, o endereço do n8n dela e a chave dos eventos da AVX. Vazio = desligado.';
COMMENT ON COLUMN avx.maria_config.nome IS 'tipos (os tipos de aviso que entram na fila, separados por vírgula; muda por SQL num PR), url (o endereço do n8n da Maria, https) ou chave_eventos (a chave da AVX para os eventos, com pelo menos 32 caracteres).';
COMMENT ON COLUMN avx.maria_config.valor IS 'O valor. A url e a chave_eventos o Jean cola no terminal do Postgres quando ligar: nunca no repositório, num PR ou no chat.';
INSERT INTO avx.maria_config (nome, valor) VALUES ('tipos', ''), ('url', ''), ('chave_eventos', '')
ON CONFLICT (nome) DO NOTHING;

-- ---------------------------------------------------------------------------------------------------------------
-- 3. A fila (seção 8.6 do plano da Maria)
-- ---------------------------------------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS avx.maria_saida (
  evento_id     uuid        PRIMARY KEY,
  tipo          text        NOT NULL CHECK (tipo IN ('formulario.enviado', 'pessoa.esquecer')),
  ref_externa   text        NOT NULL CHECK (ref_externa ~ '^[0-9]{1,18}$'),
  corpo         jsonb,
  tentativas    integer     NOT NULL DEFAULT 0,
  proxima_em    timestamptz NOT NULL DEFAULT now(),
  estado        text        NOT NULL DEFAULT 'pendente' CHECK (estado IN ('pendente', 'entregue', 'erro', 'desistiu')),
  ultimo_codigo integer,
  criado_em     timestamptz NOT NULL DEFAULT now(),
  fim_em        timestamptz,
  UNIQUE (tipo, ref_externa)
);
CREATE INDEX IF NOT EXISTS maria_saida_pendente ON avx.maria_saida (proxima_em) WHERE estado = 'pendente';
COMMENT ON TABLE  avx.maria_saida IS 'Os avisos à Maria, com reenvio (seção 8.6 do plano da Maria): o corpo sai quando o aviso termina, e a linha 30 dias depois (sql/003, DEC-192).';
COMMENT ON COLUMN avx.maria_saida.evento_id IS 'O id do evento, gerado aqui e o mesmo em todo reenvio (a Maria ignora o repetido).';
COMMENT ON COLUMN avx.maria_saida.tipo IS 'formulario.enviado (o contato do site) ou pessoa.esquecer (o titular pediu para apagar).';
COMMENT ON COLUMN avx.maria_saida.ref_externa IS 'O número do contato (avx.contatos.id), que a Maria guarda como a referência da AVX. Um aviso por tipo e contato.';
COMMENT ON COLUMN avx.maria_saida.corpo IS 'O envelope inteiro (seção 8.3), com o nome, o telefone e o e-mail; vira nulo quando o aviso é entregue, recusado ou desistido.';
COMMENT ON COLUMN avx.maria_saida.tentativas IS 'Quantas vezes o workflow 11 tentou mandar.';
COMMENT ON COLUMN avx.maria_saida.proxima_em IS 'Quando o 11 tenta de novo (espera dobrada: 1, 2, 4, 8 minutos... até 24 horas).';
COMMENT ON COLUMN avx.maria_saida.estado IS 'pendente, entregue (2xx), erro (400, 401, 403 ou 409: tentar de novo não adianta) ou desistiu (7 dias sem entregar).';
COMMENT ON COLUMN avx.maria_saida.ultimo_codigo IS 'O último código HTTP da Maria (0 = sem resposta).';
COMMENT ON COLUMN avx.maria_saida.criado_em IS 'Quando o aviso entrou na fila.';
COMMENT ON COLUMN avx.maria_saida.fim_em IS 'Quando saiu de pendente; a linha é apagada 30 dias depois.';

-- ---------------------------------------------------------------------------------------------------------------
-- 4. Montar e gravar um aviso
-- ---------------------------------------------------------------------------------------------------------------
-- O telefone só com dígitos e com o 55 na frente (o celular do cadastro tem de 10 a 13 dígitos). O que a Maria não
-- aceitaria (sem o 55, DDD inválido) vai vazio: ela recusaria o evento inteiro com 400 por causa do telefone.
CREATE OR REPLACE FUNCTION avx.maria_telefone(p_celular text)
RETURNS text
LANGUAGE sql
IMMUTABLE
SET search_path = avx, public
AS $fn$
  SELECT CASE WHEN t ~ '^55[1-9][1-9][0-9]{8,9}$' THEN t END
  FROM (SELECT CASE WHEN length(d) IN (10, 11) THEN '55' || d ELSE d END AS t
        FROM (SELECT regexp_replace(coalesce(p_celular, ''), '[^0-9]', '', 'g') AS d) x) y;
$fn$;
COMMENT ON FUNCTION avx.maria_telefone(text) IS 'O celular do cadastro como a Maria recebe: só dígitos, com o 55 na frente (sql/003).';

-- A hora no formato do envelope, no horário de Brasília.
CREATE OR REPLACE FUNCTION avx.maria_hora(p_hora timestamptz)
RETURNS text
LANGUAGE sql
STABLE
SET search_path = avx, public
AS $fn$
  SELECT CASE WHEN p_hora IS NOT NULL THEN to_char(p_hora AT TIME ZONE 'America/Sao_Paulo', 'YYYY-MM-DD"T"HH24:MI:SS') || '-03:00' END;
$fn$;
COMMENT ON FUNCTION avx.maria_hora(timestamptz) IS 'A hora como o envelope da Maria pede (ISO, horário de Brasília) (sql/003).';

-- O formulario.enviado de um contato: entra na fila só se o tipo estiver ligado. Nunca dá erro: o aviso à Maria nunca
-- derruba a gravação do contato.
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
COMMENT ON FUNCTION avx.maria_formulario(bigint) IS 'Grava na avx.maria_saida o formulario.enviado do contato, se o tipo estiver ligado na avx.maria_config; um por contato; nunca dá erro (sql/003, DEC-192).';

CREATE OR REPLACE FUNCTION avx.maria_gatilho_contato()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = avx, public
AS $fn$
BEGIN
  PERFORM avx.maria_formulario(NEW.id);
  RETURN NULL;
END
$fn$;
COMMENT ON FUNCTION avx.maria_gatilho_contato() IS 'O contato novo do site vira o formulario.enviado, na mesma transação (sql/003).';
DROP TRIGGER IF EXISTS maria_contato ON avx.contatos;
CREATE TRIGGER maria_contato AFTER INSERT ON avx.contatos
  FOR EACH ROW EXECUTE FUNCTION avx.maria_gatilho_contato();

-- ---------------------------------------------------------------------------------------------------------------
-- 5. Gravar o contato do site antes do e-mail (workflow 10)
-- ---------------------------------------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION avx.receber_contato(
  p_nome text, p_email text, p_celular text, p_tipo_projeto text, p_uf text, p_cidade text, p_mensagem text,
  p_origem jsonb, p_aceite boolean, p_aceite_versao text)
RETURNS bigint
LANGUAGE plpgsql
SET search_path = avx, public
AS $fn$
DECLARE
  v_cliente bigint;
  v_contato bigint;
  v_tipo    text := CASE p_tipo_projeto
                      WHEN 'incorporadora' THEN 'incorporadora'
                      WHEN 'parceria-arquiteto' THEN 'arquiteto'
                      WHEN 'projeto-residencial' THEN 'morador'
                      WHEN 'estudo-viabilidade' THEN 'morador'
                      ELSE 'nao_definido' END;
  v_email   text := lower(btrim(coalesce(p_email, '')));
  v_nome    text := coalesce(nullif(left(btrim(coalesce(p_nome, '')), 120), ''), '(sem nome)');
  v_celular text := regexp_replace(coalesce(p_celular, ''), '[^0-9]', '', 'g');
  v_uf      text := upper(btrim(coalesce(p_uf, '')));
  v_cidade  text := nullif(left(btrim(coalesce(p_cidade, '')), 80), '');
  v_origem  jsonb := CASE WHEN jsonb_typeof(p_origem) = 'object' THEN p_origem ELSE '{}'::jsonb END;
  v_versao  text := nullif(btrim(coalesce(p_aceite_versao, '')), '');
  v_aceite  boolean := coalesce(p_aceite, false);
BEGIN
  -- O e-mail identifica o cliente: sem ele, nada é gravado. A mensagem de erro nunca leva dado da pessoa.
  IF v_email !~ '^[^@[:space:]]+@[^@[:space:]]+$' OR length(v_email) > 160 THEN
    RAISE EXCEPTION 'cadastro: e-mail inválido';
  END IF;
  -- O que não bate com o formato vira vazio, em vez de perder o contato.
  IF v_celular !~ '^[0-9]{10,13}$' THEN v_celular := NULL; END IF;
  IF v_uf <> ALL (ARRAY['AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG','PA','PB','PR','PE','PI','RJ',
                         'RN','RS','RO','RR','SC','SP','SE','TO']) THEN v_uf := NULL; END IF;
  IF v_versao !~ '^[0-9]{4}-[0-9]{2}-v[0-9]{1,3}$' THEN v_versao := NULL; END IF;
  -- O aceite só vale com a versão do texto que a pessoa viu.
  IF v_versao IS NULL THEN v_aceite := false; END IF;
  BEGIN
    INSERT INTO avx.clientes (nome, tipo, email, celular, uf, cidade)
    VALUES (v_nome, v_tipo, v_email, v_celular, v_uf, v_cidade)
    ON CONFLICT (lower(email)) DO UPDATE
      SET nome = EXCLUDED.nome,
          celular = coalesce(EXCLUDED.celular, avx.clientes.celular),
          uf = coalesce(EXCLUDED.uf, avx.clientes.uf),
          cidade = coalesce(EXCLUDED.cidade, avx.clientes.cidade),
          tipo = CASE WHEN avx.clientes.tipo = 'nao_definido' THEN EXCLUDED.tipo ELSE avx.clientes.tipo END,
          ultimo_contato = now()
    RETURNING id INTO v_cliente;
    INSERT INTO avx.contatos (cliente_id, tipo_projeto, mensagem, origem_pagina, origem_referrer, utm_source, utm_medium,
                              utm_campaign, aceite_mensagem, aceite_texto_versao, aceite_em)
    VALUES (v_cliente, left(coalesce(nullif(p_tipo_projeto, ''), 'outro'), 60), left(p_mensagem, 3000),
            nullif(left(btrim(coalesce(v_origem->>'pagina', '')), 200), ''),
            nullif(left(btrim(coalesce(v_origem->>'referrer', '')), 200), ''),
            nullif(left(btrim(coalesce(v_origem->>'utm_source', '')), 100), ''),
            nullif(left(btrim(coalesce(v_origem->>'utm_medium', '')), 100), ''),
            nullif(left(btrim(coalesce(v_origem->>'utm_campaign', '')), 100), ''),
            v_aceite, CASE WHEN v_aceite THEN v_versao END, CASE WHEN v_aceite THEN now() END)
    RETURNING id INTO v_contato;
  EXCEPTION WHEN OTHERS THEN
    -- Só o código do erro: o DETAIL do Postgres traria a linha com os dados da pessoa.
    RAISE EXCEPTION 'cadastro: não gravou (código %)', SQLSTATE;
  END;
  RETURN v_cliente;
END
$fn$;
COMMENT ON FUNCTION avx.receber_contato(text, text, text, text, text, text, text, jsonb, boolean, text) IS 'Workflow 10, antes do e-mail: grava o contato do site no cadastro (um cliente por e-mail), com a origem, a campanha e o aceite, e devolve o número do cliente. O gatilho põe o aviso à Maria na fila, se ligado (sql/003, DEC-192).';

-- A função de antes (sql/002) continua valendo, sem a origem nem o aceite, para a publicação do 10 novo não perder
-- contato no minuto entre o SQL e o workflow.
CREATE OR REPLACE FUNCTION avx.gravar_contato(
  p_nome text, p_email text, p_celular text, p_tipo_projeto text, p_uf text, p_cidade text, p_mensagem text)
RETURNS bigint
LANGUAGE sql
SET search_path = avx, public
AS $fn$
  SELECT avx.receber_contato(p_nome, p_email, p_celular, p_tipo_projeto, p_uf, p_cidade, p_mensagem, NULL, false, NULL);
$fn$;
COMMENT ON FUNCTION avx.gravar_contato(text, text, text, text, text, text, text) IS 'A gravação de antes do sql/003, sem a origem nem o aceite: chama a avx.receber_contato. Sem uso pelo workflow 10 desde o sql/003.';

-- ---------------------------------------------------------------------------------------------------------------
-- 6. O workflow 11: o que mandar agora e o resultado de cada envio
-- ---------------------------------------------------------------------------------------------------------------
-- Devolve só o que está na hora e só com a url e a chave da Maria na avx.maria_config. Cada linha devolvida fica 5
-- minutos reservada (duas rodadas juntas não mandam o mesmo aviso duas vezes). Sem a url ou a chave, o que passou de 7
-- dias desiste sem aviso (nada foi tentado). A linha terminada há 30 dias sai.
CREATE OR REPLACE FUNCTION avx.maria_saida_lote(p_limite integer)
RETURNS TABLE (evento_id uuid, tipo text, url text, chave text, corpo jsonb)
LANGUAGE plpgsql
SET search_path = avx, public
AS $fn$
DECLARE
  v_url   text;
  v_chave text;
BEGIN
  DELETE FROM avx.maria_saida s WHERE s.estado <> 'pendente' AND s.fim_em < now() - interval '30 days';
  SELECT btrim(valor) INTO v_url FROM avx.maria_config WHERE nome = 'url';
  SELECT btrim(valor) INTO v_chave FROM avx.maria_config WHERE nome = 'chave_eventos';
  IF coalesce(v_url, '') !~ '^https://[^[:space:]/]+' OR length(coalesce(v_chave, '')) < 32 THEN
    UPDATE avx.maria_saida s SET estado = 'desistiu', corpo = NULL, fim_em = now()
     WHERE s.estado = 'pendente' AND s.criado_em < now() - interval '7 days';
    RETURN;
  END IF;
  RETURN QUERY
  WITH escolhidos AS (
    SELECT m.evento_id FROM avx.maria_saida m
     WHERE m.estado = 'pendente' AND m.proxima_em <= now()
     ORDER BY m.criado_em
     LIMIT greatest(1, least(coalesce(p_limite, 20), 100))
     FOR UPDATE SKIP LOCKED)
  UPDATE avx.maria_saida s SET proxima_em = now() + interval '5 minutes'
    FROM escolhidos e WHERE s.evento_id = e.evento_id
  RETURNING s.evento_id, s.tipo, rtrim(v_url, '/') || '/webhook/api/v1/eventos', v_chave, s.corpo;
END
$fn$;
COMMENT ON FUNCTION avx.maria_saida_lote(integer) IS 'Workflow 11: os avisos a mandar agora, com o endereço e a chave da Maria (da avx.maria_config); sem eles, nada (sql/003, DEC-192).';

-- 2xx = entregue; 400, 401, 403 e 409 = erro (tentar de novo não muda); o resto (429, 5xx, sem resposta) tenta de novo
-- com a espera dobrada, até 7 dias, e depois desiste. Devolve o estado novo ("reenviar" quando fica pendente).
CREATE OR REPLACE FUNCTION avx.maria_saida_resultado(p_evento uuid, p_codigo integer)
RETURNS text
LANGUAGE plpgsql
SET search_path = avx, public
AS $fn$
DECLARE
  v_estado text;
  v_t      integer;
  v_criado timestamptz;
BEGIN
  SELECT s.tentativas + 1, s.criado_em INTO v_t, v_criado
    FROM avx.maria_saida s WHERE s.evento_id = p_evento AND s.estado = 'pendente';
  IF NOT FOUND THEN RETURN 'ignorado'; END IF;
  v_estado := CASE WHEN p_codigo BETWEEN 200 AND 299 THEN 'entregue'
                   WHEN p_codigo IN (400, 401, 403, 409) THEN 'erro'
                   WHEN v_criado < now() - interval '7 days' THEN 'desistiu'
                   ELSE 'pendente' END;
  UPDATE avx.maria_saida s
     SET tentativas = v_t,
         ultimo_codigo = coalesce(p_codigo, 0),
         estado = v_estado,
         corpo = CASE WHEN v_estado = 'pendente' THEN s.corpo END,
         fim_em = CASE WHEN v_estado = 'pendente' THEN NULL ELSE now() END,
         proxima_em = CASE WHEN v_estado = 'pendente'
                           THEN now() + least(interval '1 minute' * power(2, least(v_t - 1, 11)), interval '24 hours')
                           ELSE s.proxima_em END
   WHERE s.evento_id = p_evento;
  RETURN CASE WHEN v_estado = 'pendente' THEN 'reenviar' ELSE v_estado END;
END
$fn$;
COMMENT ON FUNCTION avx.maria_saida_resultado(uuid, integer) IS 'Workflow 11: grava o código da Maria (2xx entregue; 400, 401, 403 e 409 erro; o resto tenta de novo com a espera dobrada, até 7 dias) e devolve o estado (sql/003, DEC-192).';

-- ---------------------------------------------------------------------------------------------------------------
-- 7. O pedido do titular que apaga: a Maria esquece a pessoa também (pessoa.esquecer, seção 8.4 do plano)
-- ---------------------------------------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION avx.apagar_cliente(p_email text)
RETURNS integer
LANGUAGE plpgsql
SET search_path = avx, public
AS $fn$
DECLARE
  v_apagados integer;
  c          avx.clientes;
  v_contato  bigint;
  v_id       uuid;
  v_tipos    text[];
BEGIN
  -- Quem comprou fica pelo prazo fiscal e do contrato (DEC-031, DEC-108): o pedido não apaga a venda.
  IF EXISTS (SELECT 1 FROM avx.clientes x JOIN avx.propostas p ON p.cliente_id = x.id JOIN avx.vendas v ON v.proposta_id = p.id
             WHERE lower(x.email) = lower(btrim(p_email))) THEN
    RAISE EXCEPTION 'cadastro: esta pessoa comprou; os dados ficam pelo prazo do contrato e fiscal';
  END IF;
  -- Quem indicou um cliente que comprou (o arquiteto, DEC-025) faz parte daquela venda e fica com ela (Q-152).
  IF EXISTS (SELECT 1 FROM avx.clientes x JOIN avx.clientes i ON i.indicado_por = x.id
             JOIN avx.propostas p ON p.cliente_id = i.id JOIN avx.vendas v ON v.proposta_id = p.id
             WHERE lower(x.email) = lower(btrim(p_email))) THEN
    RAISE EXCEPTION 'cadastro: esta pessoa indicou um cliente que comprou; fica pelo prazo daquela venda';
  END IF;
  SELECT * INTO c FROM avx.clientes WHERE lower(email) = lower(btrim(p_email));
  IF FOUND THEN
    -- O aviso que ainda não saiu não sai mais.
    DELETE FROM avx.maria_saida s
     WHERE s.estado = 'pendente' AND s.tipo = 'formulario.enviado'
       AND s.ref_externa IN (SELECT t.id::text FROM avx.contatos t WHERE t.cliente_id = c.id);
    -- Com "pessoa.esquecer" na lista dos tipos, ela esquece a pessoa também: um aviso por contato, porque a Maria
    -- guarda o primeiro contato que recebeu e procura pela referência ou pelo telefone (o de hoje, se mudou). Entra na
    -- fila mesmo se a url ou a chave sumirem depois: sem elas, o lote desiste em 7 dias.
    SELECT string_to_array(regexp_replace(valor, '\s', '', 'g'), ',') INTO v_tipos FROM avx.maria_config WHERE nome = 'tipos';
    IF v_tipos IS NOT NULL AND 'pessoa.esquecer' = ANY (v_tipos) THEN
      FOR v_contato IN SELECT t.id FROM avx.contatos t WHERE t.cliente_id = c.id ORDER BY t.id LOOP
        v_id := gen_random_uuid();
        INSERT INTO avx.maria_saida (evento_id, tipo, ref_externa, corpo)
        VALUES (v_id, 'pessoa.esquecer', v_contato::text, jsonb_build_object(
          'versao', 1, 'evento_id', v_id, 'tipo', 'pessoa.esquecer', 'ocorrido_em', avx.maria_hora(now()),
          'ref_externa', v_contato::text, 'pessoa', jsonb_build_object('telefone', avx.maria_telefone(c.celular))))
        ON CONFLICT (tipo, ref_externa) DO NOTHING;
      END LOOP;
    END IF;
  END IF;
  DELETE FROM avx.clientes WHERE lower(email) = lower(btrim(p_email));
  GET DIAGNOSTICS v_apagados = ROW_COUNT;
  RETURN v_apagados;
END
$fn$;
COMMENT ON FUNCTION avx.apagar_cliente(text) IS 'Workflow 03 (o pedido do titular): apaga uma pessoa que não comprou nem indicou quem comprou (com os contatos e as propostas), pelo e-mail, e, com "pessoa.esquecer" na lista dos tipos, põe na fila um pessoa.esquecer por contato. Devolve quantas saíram (0 ou 1) (sql/002; o aviso, sql/003).';

-- ---------------------------------------------------------------------------------------------------------------
-- 8. Ninguém além do dono (avx_n8n)
-- ---------------------------------------------------------------------------------------------------------------
REVOKE ALL ON ALL TABLES IN SCHEMA avx FROM PUBLIC;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA avx FROM PUBLIC;
REVOKE ALL ON ALL FUNCTIONS IN SCHEMA avx FROM PUBLIC;
