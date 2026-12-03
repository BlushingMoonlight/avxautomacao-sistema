-- O banco local da casa, na Central (DEC-009, DEC-121).
-- Quem usa: quem prepara a Central na base (DEC-110), uma vez, pelo psql do complemento do Postgres, como o usuário
-- administrador do complemento. Pode rodar de novo? Não por inteiro: o CREATE DATABASE falha se o banco já existe.
-- Roda uma vez, com psql -f e sem -1 (o CREATE DATABASE não roda dentro de uma transação), como diz o
-- central/postgres/LEIA-ME.md.
-- Nenhuma senha aqui: cada uma é posta depois, com \password, a partir do gerenciador de senhas.
-- O dado da casa fica só aqui, na Central; não há cópia fora da casa (DEC-017; ADR 0012, item 6).

-- 1. Os dois usuários: o histórico do Home Assistant e a integração da AVX.
CREATE ROLE ha_historico LOGIN;      -- o recorder do Home Assistant (o histórico)
CREATE ROLE avx_integracao LOGIN;    -- a integração da AVX: as pessoas, as regras, os avisos, a conversa e o gêmeo
COMMENT ON ROLE ha_historico IS 'O histórico do Home Assistant (recorder), dono do esquema public do banco casa.';
COMMENT ON ROLE avx_integracao IS 'A integração da AVX na Central, dona do esquema avx do banco casa (DEC-121).';

-- 2. O banco da casa, de dono o histórico (o recorder cria as tabelas dele no esquema public).
CREATE DATABASE casa OWNER ha_historico ENCODING 'UTF8' TEMPLATE template0;

-- 3. Dentro do banco casa (\connect casa): o esquema da integração da AVX, separado do histórico.
-- Só os dois usuários entram no banco casa; nenhum outro usuário do complemento.
REVOKE ALL ON DATABASE casa FROM PUBLIC;
GRANT CONNECT ON DATABASE casa TO ha_historico, avx_integracao;
\connect casa
REVOKE ALL ON SCHEMA public FROM PUBLIC;
GRANT USAGE, CREATE ON SCHEMA public TO ha_historico;
CREATE SCHEMA IF NOT EXISTS avx AUTHORIZATION avx_integracao;
COMMENT ON SCHEMA avx IS 'A integração da AVX: o mordomo, o gêmeo, as pessoas, as regras e os avisos (DEC-009). As tabelas entram com o App AVX (PR 15) e o mordomo (PR 17).';
-- A integração da AVX lê o histórico (o que o mordomo responde sobre a casa), mas não grava nele.
GRANT USAGE ON SCHEMA public TO avx_integracao;
ALTER DEFAULT PRIVILEGES FOR ROLE ha_historico IN SCHEMA public GRANT SELECT ON TABLES TO avx_integracao;
