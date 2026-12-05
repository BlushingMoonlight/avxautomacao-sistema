# O Postgres local da Central

Para quem prepara a Central na base (DEC-110) e para as sessões do Claude. O Postgres local é um só, dentro da Central
(DEC-009). Ele guarda o histórico do Home Assistant e, num esquema próprio, o que a integração da AVX guarda. O dado da
casa fica só nele e não tem cópia fora da casa (DEC-017; ADR 0012, item 6).

## O que tem

| Peça | O que é | Dono |
| --- | --- | --- |
| Banco `casa` | O banco da casa | `ha_historico` |
| Esquema `public` | O histórico do Home Assistant (o `recorder`), que cria as tabelas dele | `ha_historico` |
| Esquema `avx` | A integração da AVX: as pessoas, as entradas dos celulares, as cenas da família e as favoritas; depois, as regras, os avisos, a conversa, o mordomo e o gêmeo. A própria integração cria e atualiza as tabelas ao subir (DEC-194), com os arquivos do [`sql/` dela](../integracao/custom_components/avx/sql/001_entrada.sql) | `avx_integracao` |

A integração da AVX lê o histórico (o mordomo responde sobre a casa), mas não grava nele.

## Como montar (na base, com o Raspberry na mão)

1. No Home Assistant OS, instalar o complemento do Postgres. Qual complemento usar é a confirmar no primeiro Raspberry
   (seção "O que só dá para testar com o Raspberry", no [`../LEIA-ME.md`](../LEIA-ME.md)).
2. Abrir o `psql` do complemento como o administrador dele e rodar o [`001_casa.sql`](001_casa.sql) com
   `psql -f` (sem `-1`). Ele cria os dois usuários, o banco `casa` e o esquema `avx`.
3. Pôr a senha de cada usuário com `\password ha_historico` e `\password avx_integracao`. As senhas saem do gerenciador
   de senhas, são diferentes em cada Central e nunca entram no repositório. Dentro do `recorder_db_url`, a senha vai
   codificada para endereço se tiver `@`, `:` ou `/`.
4. Escrever o `recorder_db_url` no `secrets.yaml` da Central (o modelo está em
   [`../homeassistant/secrets.exemplo.yaml`](../homeassistant/secrets.exemplo.yaml)) e reiniciar o Home Assistant.
5. Conferir que o histórico aparece no banco `casa`, e não no arquivo padrão do Home Assistant.

## O que nunca fazer

- Abrir a porta do Postgres para fora da Central: ele só atende o próprio Home Assistant OS. Na aba "Rede" do
  complemento, o mapeamento da porta 5432 fica vazio.
- Copiar o banco para fora da casa, nem para o servidor da AVX (DEC-017). O que sai da casa é só a lista fechada do
  [`dados.md`](../../docs/fluxo/dados.md), seção 9.
