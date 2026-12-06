# SQL

O banco do servidor da AVX: o banco `avx` do Postgres do modelo "n8n with Postgres", no projeto `avx` do Dokploy,
separado do banco do n8n (DEC-106, DEC-118, ADR 0012). Para quem mexe no banco (as sessões do Claude e o orquestrador)
e, nos passos à mão, para o Jean. O dado da casa **não** entra aqui: ele fica no Postgres local de cada Central
(DEC-004).

Os arquivos são numerados `NNN_assunto.sql` (`001_sistema.sql`), no padrão do `toada-sistema`. As tabelas ficam no
esquema `avx`, nunca no `public`. O usuário `avx_n8n` é o dono do banco e do esquema e aplica os arquivos pelo workflow
00.

- Sempre o próximo número livre.
- **Um arquivo aplicado nunca é editado.** Para corrigir, crie outro.
- Cada arquivo começa com um cabeçalho: o que é, quem usa, se pode rodar de novo. Use `IF NOT EXISTS` e um comentário
  por coluna.
- Os dois primeiros comandos são `SET LOCAL lock_timeout = '5s';` e `SET LOCAL statement_timeout = '60s';`.
- Sem `BEGIN`/`COMMIT`: o arquivo inteiro já roda numa transação.
- Nada de `$1`, `$2`... fora de um corpo de função com nome nos parâmetros: o arquivo roda pelo `EXECUTE` da
  `avx.aplicar_sql`. Use `$fn$` para o corpo das funções.
- As regras ficam em funções do esquema `avx`; os workflows só as chamam.
- O cadastro tem dados pessoais de clientes (LGPD): nada dele entra em PR, Issue, commit ou log.

| Arquivo | O que faz |
| --- | --- |
| `001_sistema.sql` | A `avx.sql_aplicados` e a `avx.aplicar_sql` (o aplicador) |
| `002_cadastro.sql` | O cadastro de clientes ([plano](../docs/planos/cadastro-clientes.md)): as 5 tabelas, a `avx.gravar_contato` (o workflow 10), a `avx.limpeza_cadastro` (os prazos da DEC-031 e da DEC-108) e o pedido do titular (`avx.ver_cliente`, `avx.corrigir_cliente`, `avx.apagar_cliente`) |
| `003_maria_saida.sql` | O aviso à Maria ([DEC-192](../docs/decisoes.md)): a origem, a campanha e o aceite do contato, a `avx.receber_contato` (o workflow 10 grava antes do e-mail), a fila `avx.maria_saida` e a `avx.maria_config` (desligadas), as funções do workflow 11 e o `pessoa.esquecer` no pedido do titular |
| `004_maria_volta.sql` | A volta da Maria ([DEC-202](../docs/decisoes.md)): o `pessoa.saiu` pelo workflow 12 (`avx.maria_receber_saida`), o SHA-256 da chave da Maria na `avx.maria_config` (vazio = desligado), os eventos recebidos (`avx.maria_entrada`, 30 dias), quem saiu (`maria_saiu_em` e `maria_saiu_motivo` em `avx.clientes`) e o `formulario.enviado` sem quem saiu |

## Como um arquivo chega ao banco (DEC-118, ADR 0003)

```mermaid
flowchart LR
    M["Merge na main<br/>com sql/ novo"] --> A["Action: Publicar no banco e no n8n"]
    A -->|"o token e a prova do GitHub"| W["Workflow 00<br/>Aplicar SQL (GitHub)"]
    W --> F["avx.aplicar_sql<br/>uma transação, uma vez só"]
    F --> T[("avx.sql_aplicados")]
```

1. No Merge, a Action manda ao 00, em ordem, cada arquivo que ainda não está em `avx.sql_aplicados`, com o resumo
   (SHA-256) do texto.
2. O 00 confere o token (a credencial "Token do deploy (GitHub)") e a prova do GitHub (OIDC) de que o pedido vem da
   Action na `main` do `avxautomacao-sistema`, e chama `avx.aplicar_sql`: o arquivo roda inteiro ou nada, e fica
   anotado. Pedido recusado não roda nada: o 00 responde o motivo e para com erro, e o 01 avisa o `sac@` (DEC-076).
3. Arquivo já aplicado não roda de novo. Se ele mudou depois de aplicado, a Action avisa (amarelo) e não roda.

**O primeiro arquivo:** o `001_sistema.sql` cria a própria `avx.aplicar_sql`. Enquanto ela não existe, o 00 aceita só
o `001_sistema.sql`: primeiro cria só a `avx.sql_aplicados` e a `avx.aplicar_sql`, com o mesmo texto deste arquivo (nó
"Criar o aplicador"; o `scripts/conferir_n8n.mjs` confere), e depois manda o 001 por ela, como os outros.

**O SQL nunca vai dentro do texto da consulta por expressão:** o nó Postgres do n8n troca a expressão pelo valor com o
`String.replace` do JavaScript e estraga o SQL. Os valores vão sempre como parâmetro (`$1`, `$2`... nas "Query
Parameters"), e o conferidor barra consulta montada por expressão.

## O que o Jean fez, uma vez, antes do primeiro Merge com `sql/`

**Feito em 02/12/2026** (DEC-106, DEC-118). Fica como registro e como o passo a passo, se um dia precisar refazer.

Tudo pelo iPad, no navegador. Nenhuma senha nem token vai para o GitHub, PR ou chat.

### 1. O usuário, o banco e o esquema (DEC-106)

1. O snapshot do dia da VPS na Hostinger (ADR 0012, item 4).
2. A senha nova do `avx_n8n`: gerada no gerenciador de senhas, longa e aleatória, só com letras e números, e guardada
   lá.
3. Dokploy › projeto **avx** › o serviço Compose ("n8n with Postgres") › aba **Docker** › o contêiner do **Postgres**
   (não o do n8n) › **Terminal** › `sh` › **Connect**, e entrar no Postgres com o usuário do próprio modelo:

   ```sh
   psql -U "$POSTGRES_USER" -d "$POSTGRES_DB"
   ```

4. Em três colagens, uma de cada vez; nenhuma linha pode mostrar `ERROR` (se mostrar, parar e chamar o orquestrador):
   - **Colagem A**, o usuário:

     ```sql
     \set ON_ERROR_STOP on
     CREATE ROLE avx_n8n LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE;
     ```

     Depois, **digitar** `\password avx_n8n` e a senha nova duas vezes.
   - **Colagem B**, o banco:

     ```sql
     \set ON_ERROR_STOP on
     CREATE DATABASE avx OWNER avx_n8n;
     REVOKE ALL ON DATABASE avx FROM PUBLIC;
     \c avx
     ```

     Conferir que o começo da linha mudou para `avx=#`.
   - **Colagem C**, o esquema, já dentro do banco `avx`:

     ```sql
     \set ON_ERROR_STOP on
     CREATE SCHEMA avx AUTHORIZATION avx_n8n;
     REVOKE ALL ON SCHEMA public FROM PUBLIC;
     ALTER ROLE avx_n8n IN DATABASE avx SET search_path = avx, public;
     ALTER DEFAULT PRIVILEGES FOR ROLE avx_n8n IN SCHEMA avx REVOKE ALL ON TABLES FROM PUBLIC;
     ALTER DEFAULT PRIVILEGES FOR ROLE avx_n8n IN SCHEMA avx REVOKE ALL ON SEQUENCES FROM PUBLIC;
     ALTER DEFAULT PRIVILEGES FOR ROLE avx_n8n REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC;
     ```

5. Conferir com `\l avx` e `\dn avx` (os dois com o dono `avx_n8n`) e sair com `\q`.

### 2. A variável do n8n (para conferir a prova do GitHub)

Dokploy › projeto **avx** › o serviço Compose › o editor do `docker-compose.yml` › no bloco do serviço **`n8n:`** (o
que tem `image: n8nio/n8n`), dentro do `environment:` **dele**, acrescentar a linha
`- NODE_FUNCTION_ALLOW_BUILTIN=crypto` › **Save** › **Deploy**. **Não** no bloco `postgres:`, que também tem um
`environment:`: lá a variável não chega ao n8n, e o 00 recusa a publicação (foi o que aconteceu na primeira
publicação, em 03/12/2026). Conferir que a imagem continua na versão 2.40.5. Sem essa variável no n8n, o 00 recusa todo
pedido.

### 3. As duas credenciais no n8n

No n8n da AVX › **Credentials** › **Create credential**:

- **`Postgres (cadastro AVX)`**, do tipo **Postgres**: **Host** = o mesmo valor de `DB_POSTGRESDB_HOST` do
  `environment:` do serviço `n8n` no Compose (o nome interno do Postgres; no projeto `avx`, `postgres`); **Database** `avx`; **User** `avx_n8n`;
  **Password** a senha do passo 1; **Port** `5432`; **SSL** `disable`. **Save**: o n8n mostra "Connection tested
  successfully".
- **`Token do deploy (GitHub)`**, do tipo **Header Auth**: **Name** `X-Deploy-Token`; **Value** um token novo, gerado no
  gerenciador de senhas (longo e aleatório, só letras e números) e guardado lá. **Save**.

Depois, avisar a sessão: ela lê os dois ids pelo conector `n8n AVX` (só leitura) e os põe no workflow 00, num commit do
PR. Sem os ids, a publicação para sem publicar nada.

### 4. O segredo do GitHub

GitHub › `BlushingMoonlight/avxautomacao-sistema` › **Settings** › **Secrets and variables** › **Actions** › **New
repository secret**: **Name** `DEPLOY_TOKEN`, **Secret** o mesmo token da credencial `Token do deploy (GitHub)` ›
**Add secret**. Os outros dois (`N8N_URL` e `N8N_API_KEY`) já existem.

### 5. O Merge e a conferência

O orquestrador dá o Merge. A Action "Publicar no banco e no n8n" publica o 00 e manda o `001_sistema.sql` e o
`002_cadastro.sql`; o resumo dela mostra "001_sistema.sql aplicado" e "002_cadastro.sql aplicado". Se ela falhar:
GitHub › **Actions** › "Publicar no banco e no n8n" › **Run workflow**.
