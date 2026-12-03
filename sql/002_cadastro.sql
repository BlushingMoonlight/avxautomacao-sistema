-- 002_cadastro.sql — O cadastro de clientes: as tabelas, a gravação do contato do site e a limpeza pelos prazos.
--
-- O que é: as 5 tabelas do plano docs/planos/cadastro-clientes.md (seção 2) e as funções que os workflows chamam.
--   As regras ficam aqui, no banco; os workflows só chamam as funções.
-- Quem usa: o workflow 10 (avx.gravar_contato), a limpeza diária (avx.limpeza_cadastro), o pedido do titular
--   pelo workflow 03, só para o Jean logado no n8n (avx.ver_cliente, avx.corrigir_cliente, avx.apagar_cliente) e, depois,
--   o painel da AVX
--   (a seção "Clientes", pela venda e pelo administrador, DEC-029, DEC-034).
-- Pode rodar de novo: sim. Tudo é IF NOT EXISTS ou CREATE OR REPLACE.
-- Banco: avx. Esquema: avx. Dono: avx_n8n (DEC-106, ADR 0012). Dados pessoais de clientes (LGPD): nada daqui sai em
--   PR, Issue, commit nem log. Prazos da DEC-031 e da DEC-108.
-- Sem BEGIN/COMMIT: o arquivo inteiro já roda numa transação.

SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '60s';

-- ---------------------------------------------------------------------------------------------------------------
-- 1. Os clientes (uma pessoa ou empresa que pediu proposta, comprou ou indicou, DEC-022)
-- ---------------------------------------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS avx.clientes (
  id             bigint      GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nome           text        NOT NULL CHECK (length(nome) BETWEEN 1 AND 120),
  tipo           text        NOT NULL DEFAULT 'nao_definido'
                             CHECK (tipo IN ('morador', 'incorporadora', 'arquiteto', 'nao_definido')),
  email          text        NOT NULL CHECK (length(email) BETWEEN 3 AND 160 AND email LIKE '%@%'),
  celular        text        CHECK (celular ~ '^[0-9]{10,13}$'),
  uf             text        CHECK (uf ~ '^[A-Z]{2}$'),
  cidade         text        CHECK (length(cidade) <= 80),
  indicado_por   bigint      REFERENCES avx.clientes (id) ON DELETE SET NULL,
  endereco_obra  text        CHECK (length(endereco_obra) <= 300),
  ultimo_contato timestamptz NOT NULL DEFAULT now(),
  criado_em      timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS clientes_email_unico ON avx.clientes (lower(email));
COMMENT ON TABLE  avx.clientes IS 'O cadastro de clientes (DEC-022, DEC-098): quem pediu proposta, comprou ou indicou. Um por e-mail.';
COMMENT ON COLUMN avx.clientes.id IS 'O número do cliente.';
COMMENT ON COLUMN avx.clientes.nome IS 'cliente_nome: o nome da pessoa ou da empresa.';
COMMENT ON COLUMN avx.clientes.tipo IS 'cliente_tipo: morador, incorporadora ou arquiteto (DEC-005); nao_definido até a venda confirmar.';
COMMENT ON COLUMN avx.clientes.email IS 'cliente_contato: o e-mail, que identifica o cliente (sem diferenciar maiúsculas).';
COMMENT ON COLUMN avx.clientes.celular IS 'cliente_contato: o celular, só os números (10 a 13).';
COMMENT ON COLUMN avx.clientes.uf IS 'cliente_local: a sigla do estado do projeto.';
COMMENT ON COLUMN avx.clientes.cidade IS 'cliente_local: a cidade do projeto.';
COMMENT ON COLUMN avx.clientes.indicado_por IS 'indicado_por: o arquiteto que indicou, quando quem compra é o cliente dele (DEC-025).';
COMMENT ON COLUMN avx.clientes.endereco_obra IS 'endereco_obra: só para a visita técnica antes da venda (DEC-099, DEC-105); depois da venda, passa à casa vendida.';
COMMENT ON COLUMN avx.clientes.ultimo_contato IS 'ultimo_contato: o último contato, que conta o prazo de quem não comprou (DEC-031).';
COMMENT ON COLUMN avx.clientes.criado_em IS 'Quando o cliente entrou no cadastro.';

-- ---------------------------------------------------------------------------------------------------------------
-- 2. Os contatos (cada envio do formulário do site)
-- ---------------------------------------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS avx.contatos (
  id                bigint      GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  cliente_id        bigint      NOT NULL REFERENCES avx.clientes (id) ON DELETE CASCADE,
  recebido_em       timestamptz NOT NULL DEFAULT now(),
  tipo_projeto      text        NOT NULL CHECK (length(tipo_projeto) BETWEEN 1 AND 60),
  mensagem          text        CHECK (length(mensagem) <= 3000),
  projeto_simulador jsonb
);
CREATE INDEX IF NOT EXISTS contatos_cliente ON avx.contatos (cliente_id);
COMMENT ON TABLE  avx.contatos IS 'Cada envio do formulário do site (workflow 10). Sai com o cliente, pelos prazos da DEC-031.';
COMMENT ON COLUMN avx.contatos.id IS 'O número do contato.';
COMMENT ON COLUMN avx.contatos.cliente_id IS 'O cliente que mandou.';
COMMENT ON COLUMN avx.contatos.recebido_em IS 'Quando chegou.';
COMMENT ON COLUMN avx.contatos.tipo_projeto IS 'O tipo de projeto escolhido no formulário (só residencial, DEC-102).';
COMMENT ON COLUMN avx.contatos.mensagem IS 'A mensagem, até 3.000 letras (o resumo do simulador vem nela, como texto).';
COMMENT ON COLUMN avx.contatos.projeto_simulador IS 'projeto_simulador: os ambientes e os aparelhos, quando o site mandar como dado (venda.md).';

-- ---------------------------------------------------------------------------------------------------------------
-- 3. As propostas (cada versão; na incorporadora, uma por empreendimento, DEC-103)
-- ---------------------------------------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS avx.propostas (
  id               bigint        GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  cliente_id       bigint        NOT NULL REFERENCES avx.clientes (id) ON DELETE CASCADE,
  versao           integer       NOT NULL CHECK (versao >= 1),
  empreendimento   text          CHECK (length(empreendimento) <= 120),
  enviada_em       date          NOT NULL DEFAULT current_date,
  valida_ate       date          NOT NULL DEFAULT (current_date + 15),
  valor_projeto    numeric(12,2) CHECK (valor_projeto >= 0),
  valor_instalacao numeric(12,2) CHECK (valor_instalacao >= 0),
  mensalidade      numeric(10,2) CHECK (mensalidade >= 0),
  arquivo          text          CHECK (arquivo ~ '^[A-Za-z0-9._-]{1,120}$'),
  UNIQUE (cliente_id, versao)
);
COMMENT ON TABLE  avx.propostas IS 'proposta: cada versão enviada, em PDF, válida por 15 dias (DEC-100).';
COMMENT ON COLUMN avx.propostas.id IS 'O número da proposta.';
COMMENT ON COLUMN avx.propostas.cliente_id IS 'Para quem.';
COMMENT ON COLUMN avx.propostas.versao IS 'A versão (1, 2, 3...): o ajuste vira uma versão nova.';
COMMENT ON COLUMN avx.propostas.empreendimento IS 'Na incorporadora, o empreendimento, com as unidades listadas no PDF (DEC-103).';
COMMENT ON COLUMN avx.propostas.enviada_em IS 'Quando foi enviada.';
COMMENT ON COLUMN avx.propostas.valida_ate IS 'Até quando vale: 15 dias depois do envio (DEC-100).';
COMMENT ON COLUMN avx.propostas.valor_projeto IS 'O projeto, pago uma vez (DEC-011).';
COMMENT ON COLUMN avx.propostas.valor_instalacao IS 'A instalação, paga uma vez (DEC-011).';
COMMENT ON COLUMN avx.propostas.mensalidade IS 'A mensalidade opcional, se proposta (DEC-011).';
COMMENT ON COLUMN avx.propostas.arquivo IS 'Só o nome do PDF, que fica num volume do projeto avx, fora do banco (DEC-109).';

-- ---------------------------------------------------------------------------------------------------------------
-- 4. As vendas (a proposta aceita pelo contrato assinado no gov.br, DEC-100, DEC-101)
-- ---------------------------------------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS avx.vendas (
  id               bigint        GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  proposta_id      bigint        NOT NULL UNIQUE REFERENCES avx.propostas (id) ON DELETE CASCADE,
  contrato_em      date          NOT NULL,
  contrato_arquivo text          CHECK (contrato_arquivo ~ '^[A-Za-z0-9._-]{1,120}$'),
  sinal_valor      numeric(12,2) CHECK (sinal_valor >= 0),
  sinal_pago_em    date,
  restante_valor   numeric(12,2) CHECK (restante_valor >= 0),
  restante_pago_em date
);
COMMENT ON TABLE  avx.vendas IS 'venda: a proposta aceita, com o sinal na assinatura e o restante na entrega, por Pix ou boleto (DEC-101).';
COMMENT ON COLUMN avx.vendas.id IS 'O número da venda.';
COMMENT ON COLUMN avx.vendas.proposta_id IS 'A proposta aceita.';
COMMENT ON COLUMN avx.vendas.contrato_em IS 'A data do contrato assinado no gov.br (DEC-100).';
COMMENT ON COLUMN avx.vendas.contrato_arquivo IS 'Só o nome do contrato assinado, que fica num volume do projeto avx (DEC-109).';
COMMENT ON COLUMN avx.vendas.sinal_valor IS 'O sinal, pago na assinatura (DEC-101).';
COMMENT ON COLUMN avx.vendas.sinal_pago_em IS 'Quando o sinal foi pago.';
COMMENT ON COLUMN avx.vendas.restante_valor IS 'O restante, que vence na data do termo de entrega (DEC-101, DEC-112).';
COMMENT ON COLUMN avx.vendas.restante_pago_em IS 'Quando o restante foi pago.';

-- ---------------------------------------------------------------------------------------------------------------
-- 5. As casas vendidas (uma por unidade da incorporadora, DEC-103)
-- ---------------------------------------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS avx.casas_vendidas (
  id                    bigint      GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  venda_id              bigint      NOT NULL REFERENCES avx.vendas (id) ON DELETE CASCADE,
  unidade               text        CHECK (length(unidade) <= 60),
  morador_final_nome    text        CHECK (length(morador_final_nome) <= 120),
  morador_final_celular text        CHECK (morador_final_celular ~ '^[0-9]{10,13}$'),
  endereco_obra         text        CHECK (length(endereco_obra) <= 300),
  instalador            text        CHECK (length(instalador) <= 120),
  termo_entrega_em      date
);
CREATE INDEX IF NOT EXISTS casas_vendidas_venda ON avx.casas_vendidas (venda_id);
COMMENT ON TABLE  avx.casas_vendidas IS 'Cada casa vendida: o morador final, o endereço da obra e o instalador (DEC-025, DEC-104, DEC-105).';
COMMENT ON COLUMN avx.casas_vendidas.id IS 'O número da casa vendida.';
COMMENT ON COLUMN avx.casas_vendidas.venda_id IS 'A venda.';
COMMENT ON COLUMN avx.casas_vendidas.unidade IS 'Na incorporadora, a unidade (DEC-103).';
COMMENT ON COLUMN avx.casas_vendidas.morador_final_nome IS 'morador_final: o nome de quem será o titular, informado antes da entrega (DEC-025).';
COMMENT ON COLUMN avx.casas_vendidas.morador_final_celular IS 'morador_final: o celular, só os números; o instalador lê até a entrega (DEC-034).';
COMMENT ON COLUMN avx.casas_vendidas.endereco_obra IS 'endereco_obra: gravado depois do aceite; o instalador lê até a entrega (DEC-105).';
COMMENT ON COLUMN avx.casas_vendidas.instalador IS 'O instalador credenciado que o administrador escolheu (DEC-104).';
COMMENT ON COLUMN avx.casas_vendidas.termo_entrega_em IS 'termo_entrega: a data do termo assinado no gov.br, que começa a garantia (DEC-112).';

-- ---------------------------------------------------------------------------------------------------------------
-- 6. Gravar o contato do site (workflow 10): o cliente pelo e-mail, e o envio
-- ---------------------------------------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION avx.gravar_contato(
  p_nome text, p_email text, p_celular text, p_tipo_projeto text, p_uf text, p_cidade text, p_mensagem text)
RETURNS bigint
LANGUAGE plpgsql
SET search_path = avx, public
AS $fn$
DECLARE
  v_cliente bigint;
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
BEGIN
  -- O e-mail identifica o cliente: sem ele, nada é gravado. A mensagem de erro nunca leva dado da pessoa.
  IF v_email !~ '^[^@[:space:]]+@[^@[:space:]]+$' OR length(v_email) > 160 THEN
    RAISE EXCEPTION 'cadastro: e-mail inválido';
  END IF;
  -- O que não bate com o formato vira vazio, em vez de perder o contato.
  IF v_celular !~ '^[0-9]{10,13}$' THEN v_celular := NULL; END IF;
  IF v_uf !~ '^[A-Z]{2}$' THEN v_uf := NULL; END IF;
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
    INSERT INTO avx.contatos (cliente_id, tipo_projeto, mensagem)
    VALUES (v_cliente, left(coalesce(nullif(p_tipo_projeto, ''), 'outro'), 60), left(p_mensagem, 3000));
  EXCEPTION WHEN OTHERS THEN
    -- Só o código do erro: o DETAIL do Postgres traria a linha com os dados da pessoa.
    RAISE EXCEPTION 'cadastro: não gravou (código %)', SQLSTATE;
  END;
  RETURN v_cliente;
END
$fn$;
COMMENT ON FUNCTION avx.gravar_contato(text, text, text, text, text, text, text) IS 'Workflow 10: grava o contato do site no cadastro (um cliente por e-mail) e devolve o número do cliente.';

-- ---------------------------------------------------------------------------------------------------------------
-- 7. A limpeza pelos prazos (DEC-031, DEC-108), uma vez por dia
-- ---------------------------------------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION avx.limpeza_cadastro()
RETURNS integer
LANGUAGE plpgsql
SET search_path = avx, public
AS $fn$
DECLARE
  v_apagados integer;
BEGIN
  DELETE FROM avx.clientes c
  WHERE (
    -- Quem não comprou: 2 anos depois do último contato (DEC-031), contando o formulário e a última proposta enviada.
    NOT EXISTS (SELECT 1 FROM avx.propostas p JOIN avx.vendas v ON v.proposta_id = p.id WHERE p.cliente_id = c.id)
    AND greatest(c.ultimo_contato,
                 (SELECT max(p.enviada_em)::timestamptz FROM avx.propostas p WHERE p.cliente_id = c.id))
        < now() - interval '2 years'
  ) OR (
    -- Quem comprou: o contrato e a garantia (5 anos desde o termo de entrega, DEC-112) mais o prazo fiscal de 5 anos
    -- (DEC-108). Enquanto alguma casa dele não tiver o termo, nada sai.
    EXISTS (SELECT 1 FROM avx.propostas p JOIN avx.vendas v ON v.proposta_id = p.id WHERE p.cliente_id = c.id)
    AND NOT EXISTS (
      SELECT 1 FROM avx.propostas p
      JOIN avx.vendas v ON v.proposta_id = p.id
      LEFT JOIN avx.casas_vendidas k ON k.venda_id = v.id
      WHERE p.cliente_id = c.id
        AND (k.id IS NULL OR k.termo_entrega_em IS NULL OR k.termo_entrega_em > current_date - interval '10 years')
    )
  )
  -- Quem indicou alguém (o arquiteto, DEC-025) fica enquanto o indicado estiver no cadastro (Q-152).
  AND NOT EXISTS (SELECT 1 FROM avx.clientes i WHERE i.indicado_por = c.id);
  GET DIAGNOSTICS v_apagados = ROW_COUNT;
  RETURN v_apagados;
END
$fn$;
COMMENT ON FUNCTION avx.limpeza_cadastro() IS 'A limpeza diária: apaga o cliente (e, em cascata, os contatos, as propostas, as vendas e as casas vendidas) que passou do prazo (DEC-031, DEC-108), menos quem indicou alguém que ainda está no cadastro. Devolve quantos saíram.';

-- ---------------------------------------------------------------------------------------------------------------
-- 8. O pedido do titular (LGPD, art. 18): ver, corrigir e apagar, pelo e-mail, pelo workflow 03, à mão
-- ---------------------------------------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION avx.ver_cliente(p_email text)
RETURNS jsonb
LANGUAGE sql
STABLE
SET search_path = avx, public
AS $fn$
  SELECT jsonb_build_object(
    'cliente', to_jsonb(c) - 'id' - 'indicado_por',
    'contatos', coalesce((SELECT jsonb_agg(to_jsonb(t) - 'id' - 'cliente_id' ORDER BY t.recebido_em)
                          FROM avx.contatos t WHERE t.cliente_id = c.id), '[]'::jsonb),
    'propostas', coalesce((SELECT jsonb_agg(to_jsonb(p) - 'id' - 'cliente_id' ORDER BY p.versao)
                           FROM avx.propostas p WHERE p.cliente_id = c.id), '[]'::jsonb),
    'vendas', coalesce((SELECT jsonb_agg(to_jsonb(v) - 'id' - 'proposta_id' ORDER BY v.contrato_em)
                        FROM avx.propostas p JOIN avx.vendas v ON v.proposta_id = p.id WHERE p.cliente_id = c.id), '[]'::jsonb),
    'casas_vendidas', coalesce((SELECT jsonb_agg(to_jsonb(k) - 'id' - 'venda_id' ORDER BY k.id)
                                FROM avx.propostas p JOIN avx.vendas v ON v.proposta_id = p.id
                                JOIN avx.casas_vendidas k ON k.venda_id = v.id WHERE p.cliente_id = c.id), '[]'::jsonb))
  FROM avx.clientes c
  WHERE lower(c.email) = lower(btrim(p_email));
$fn$;
COMMENT ON FUNCTION avx.ver_cliente(text) IS 'Workflow 03 (o pedido do titular): devolve tudo o que o cadastro tem de uma pessoa, pelo e-mail: o cliente, os contatos, as propostas, as vendas e as casas vendidas (nada, se não houver).';

CREATE OR REPLACE FUNCTION avx.corrigir_cliente(p_email text, p_campo text, p_valor text)
RETURNS integer
LANGUAGE plpgsql
SET search_path = avx, public
AS $fn$
DECLARE
  v_linhas integer;
  v_valor  text := nullif(btrim(coalesce(p_valor, '')), '');
BEGIN
  IF p_campo = 'nome' THEN
    UPDATE avx.clientes SET nome = coalesce(left(v_valor, 120), '(sem nome)') WHERE lower(email) = lower(btrim(p_email));
  ELSIF p_campo = 'celular' THEN
    v_valor := regexp_replace(coalesce(v_valor, ''), '[^0-9]', '', 'g');
    IF v_valor <> '' AND v_valor !~ '^[0-9]{10,13}$' THEN RAISE EXCEPTION 'cadastro: celular inválido'; END IF;
    UPDATE avx.clientes SET celular = nullif(v_valor, '') WHERE lower(email) = lower(btrim(p_email));
  ELSIF p_campo = 'uf' THEN
    v_valor := upper(coalesce(v_valor, ''));
    IF v_valor <> '' AND v_valor !~ '^[A-Z]{2}$' THEN RAISE EXCEPTION 'cadastro: UF inválida'; END IF;
    UPDATE avx.clientes SET uf = nullif(v_valor, '') WHERE lower(email) = lower(btrim(p_email));
  ELSIF p_campo = 'cidade' THEN
    UPDATE avx.clientes SET cidade = left(v_valor, 80) WHERE lower(email) = lower(btrim(p_email));
  ELSE
    RAISE EXCEPTION 'cadastro: campo que não se corrige por aqui (nome, celular, uf ou cidade)';
  END IF;
  GET DIAGNOSTICS v_linhas = ROW_COUNT;
  RETURN v_linhas;
END
$fn$;
COMMENT ON FUNCTION avx.corrigir_cliente(text, text, text) IS 'Workflow 03 (o pedido do titular): corrige o nome, o celular, a UF ou a cidade de uma pessoa, pelo e-mail. Devolve quantas linhas mudaram.';

CREATE OR REPLACE FUNCTION avx.apagar_cliente(p_email text)
RETURNS integer
LANGUAGE plpgsql
SET search_path = avx, public
AS $fn$
DECLARE
  v_apagados integer;
BEGIN
  -- Quem comprou fica pelo prazo fiscal e do contrato (DEC-031, DEC-108): o pedido não apaga a venda.
  IF EXISTS (SELECT 1 FROM avx.clientes c JOIN avx.propostas p ON p.cliente_id = c.id JOIN avx.vendas v ON v.proposta_id = p.id
             WHERE lower(c.email) = lower(btrim(p_email))) THEN
    RAISE EXCEPTION 'cadastro: esta pessoa comprou; os dados ficam pelo prazo do contrato e fiscal';
  END IF;
  -- Quem indicou um cliente que comprou (o arquiteto, DEC-025) faz parte daquela venda e fica com ela (Q-152).
  IF EXISTS (SELECT 1 FROM avx.clientes c JOIN avx.clientes i ON i.indicado_por = c.id
             JOIN avx.propostas p ON p.cliente_id = i.id JOIN avx.vendas v ON v.proposta_id = p.id
             WHERE lower(c.email) = lower(btrim(p_email))) THEN
    RAISE EXCEPTION 'cadastro: esta pessoa indicou um cliente que comprou; fica pelo prazo daquela venda';
  END IF;
  DELETE FROM avx.clientes WHERE lower(email) = lower(btrim(p_email));
  GET DIAGNOSTICS v_apagados = ROW_COUNT;
  RETURN v_apagados;
END
$fn$;
COMMENT ON FUNCTION avx.apagar_cliente(text) IS 'Workflow 03 (o pedido do titular): apaga uma pessoa que não comprou nem indicou quem comprou (com os contatos e as propostas), pelo e-mail. Devolve quantas saíram (0 ou 1).';

-- ---------------------------------------------------------------------------------------------------------------
-- 9. Ninguém além do dono (avx_n8n)
-- ---------------------------------------------------------------------------------------------------------------
REVOKE ALL ON ALL TABLES IN SCHEMA avx FROM PUBLIC;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA avx FROM PUBLIC;
REVOKE ALL ON ALL FUNCTIONS IN SCHEMA avx FROM PUBLIC;
