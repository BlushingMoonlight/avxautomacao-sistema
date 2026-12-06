# Plano: o projeto próprio da AVX e o formulário fora do RXSync

O plano para aplicar o ADR 0011 do `saas-standards` na AVX (DEC-053): o projeto da AVX no Dokploy, com n8n e
Evolution próprios, e a troca do formulário do site, que passava pelo workflow 41 do RXSync. Escrito em 01/12/2026,
com as respostas do Jean às Q-081 a Q-085, Q-090, Q-092 e Q-093 (DEC-054 a DEC-058, DEC-063 e DEC-065) e o que ficou
pronto nesse dia (DEC-074), para o orquestrador montar o passo a passo do Jean e para as sessões do Claude seguirem.

**Concluído na parte do formulário (02/12/2026, DEC-079):** os três PRs da seção 4 entraram. O pipeline e os
workflows 01 e 10 estão no n8n da AVX (#15), o site aponta para ele com a Política 2026-12-v3 (avxautomacao#9), o
teste até o `sac@` passou, e o `rxsync-sistema` tirou a parte da AVX dos workflows 41 e 02 e apagou os avisos da AVX
da Central RXSync (a decisão 229 de lá). Falta só o que está em "Falta", na seção 3.

## 1. O que existia antes

```mermaid
flowchart LR
  SITE[Site da AVX<br/>index.html] -- POST /webhook/formulario-avx<br/>x-avx-origem --> W41[Workflow 41<br/>n8n do RXSync]
  W41 -- categoria avx --> W02[Workflow 02<br/>n8n do RXSync]
  W02 --> CA[Central RXSync › Avisos<br/>assunto AVX, com os dados, 90 dias]
  CA --> NT[Notificações da Central<br/>sem conteúdo]
```

- O site manda o formulário (nome, e-mail, telefone, tipo de projeto, UF, cidade e mensagem, com o campo escondido
  `website`) para o endereço `/webhook/formulario-avx` do n8n do RXSync, com o cabeçalho `x-avx-origem`. O webhook só
  aceita os endereços `avxautomacao.com.br` e `www.avxautomacao.com.br`. O `verificar_site.mjs` do `avxautomacao`
  confere o endereço e o cabeçalho.
- O 41 confere os campos e manda o aviso, com os dados, pela categoria `avx` do workflow 02 do RXSync. Desde o
  `sql/083` do RXSync (conferido no `rxsync-sistema` em 01/12/2026), o 02 grava o aviso na **Central RXSync › Avisos**,
  com o assunto AVX, **com os dados** (números longos, como o telefone, só com os 4 últimos dígitos), por **90 dias**, e
  manda às notificações da Central um sinal sem conteúdo. A categoria `avx` também está na lista de assuntos da função
  da Central (`sql/083`).
- A **Política do site** disse isso nas versões **2026-12-v1** e **2026-12-v2** (DEC-058).

## 2. O que existe agora (o fluxo novo)

```mermaid
flowchart TD
  SITE[Site da AVX<br/>index.html] -- POST /webhook/formulario-avx<br/>x-avx-origem --> WH[10 - Site - Formulário de contato<br/>n8n da AVX]
  WH --> CF{Conferir o contato}
  CF -- origem errada ou campo inválido --> R400[Recusa, com a mensagem<br/>o site mostra e a pessoa corrige]
  CF -- campo escondido preenchido --> ROBO[Responde ok<br/>e não manda nada]
  CF -- mais de 30 contatos na hora --> R429[Pede para tentar<br/>de novo em minutos]
  CF -- tudo certo --> MAIL[E-mail ao sac@<br/>pelo Resend da AVX]
  MAIL -- saiu --> OK[Responde ok<br/>o site agradece]
  MAIL -- não saiu --> R503[Responde erro<br/>a pessoa tenta de novo]
  R503 --> F01[01 - Sistema - Falhas<br/>e-mail ao sac@ sem os dados]
```

- O formulário vai ao **n8n da AVX**, no endereço automático do Dokploy (`sslip.io`, DEC-054), no workflow
  **`10 - Site - Formulário de contato`** (DEC-057), com os mesmos campos, o mesmo cabeçalho (`x-avx-origem`), os mesmos
  endereços aceitos e as mesmas conferências do 41 (campos, tamanhos, campo escondido, UF, telefone de 10 a 13 dígitos,
  mensagem até 3.000 letras).
- **O limite de envios** (DEC-074): até **30 contatos por hora**, o mesmo número do limite do formulário no RXSync.
  Acima disso, a pessoa vê "tente de novo em alguns minutos". Sem banco, a conta fica nos dados do próprio workflow
  (só os horários dos envios, nenhum dado da pessoa). No 41, o caminho da AVX não tinha limite.
- O aviso vai **por e-mail ao `sac@avxautomacao.com.br`**, pelo domínio da AVX no Resend (DEC-055, DEC-063), com o
  e-mail da pessoa no "responder para", **sem guardar o contato em tabela**. Nada passa pelo RXSync.
- **Se o e-mail não sair**, a pessoa vê o erro do site e tenta de novo (o contato não fica guardado em lugar nenhum), e o
  `01 - Sistema - Falhas` avisa por e-mail ao `sac@`, só com o workflow, o nó e o tipo do erro (DEC-074; para onde vai a
  falha é a DEC-076).
- As execuções não ficam guardadas no n8n: nem as que dão certo, nem as de erro, nem as manuais (DEC-056).
- O cadastro de clientes próprio (DEC-022) veio depois: o 10 grava o contato no cadastro (DEC-119) e, desde a
  DEC-192, grava primeiro e manda o e-mail depois, com o aviso à Maria (o fluxo de hoje está no
  [`venda.md`](../fluxo/venda.md), seção 2).

## 3. O projeto da AVX no Dokploy

**Pronto em 01/12/2026** (o Jean, pelo painel):

| O quê | Como está |
| --- | --- |
| **Projeto `avx` do Dokploy** | Criado, só da AVX |
| **n8n** | Versão 2.40.5, fuso de Brasília, sem guardar execuções (de sucesso, de erro nem manuais), endereço automático com HTTPS, dono `n8n@avxautomacao.com.br` com verificação em duas etapas; vazio até o PR 1 |
| **Conector `n8n AVX` no Claude** | Só leitura (ADR 0005) |
| **Segredos do `avxautomacao-sistema`** | `N8N_URL` e `N8N_API_KEY` |
| **Resend** | O domínio `avxautomacao.com.br` verificado, envio pela região São Paulo (DEC-063, DEC-065), e a chave da API da AVX, só de envio e restrita ao domínio |
| **A variável `NODE_FUNCTION_ALLOW_BUILTIN=crypto`** | No `environment:` do serviço **`n8n`** do Compose (não no do `postgres`), para o workflow 00 conferir a prova do GitHub (DEC-118; o passo a passo em [`sql/LEIA-ME.md`](../../sql/LEIA-ME.md)); certa desde 03/12/2026 |
| **Credencial `Resend (envio AVX)`** | No n8n da AVX: Header Auth, cabeçalho `Authorization`, valor `Bearer ` + a chave; o id dela está nos workflows 01 e 10 |

Até a DEC-118, sem banco no servidor, a AVX não tinha SQL para publicar nem chave de publicação de SQL: o segredo e a
credencial que existiam foram apagados pelo Jean em 01/12/2026 (DEC-077). Com o cadastro de clientes, o banco `avx` e o
pipeline de SQL voltaram (DEC-118).

**Falta:**

- a **Evolution** e o **Headscale**, que o Jean monta juntos, quando a primeira Central for instalada.

### A Evolution sem gravar as conversas (DEC-220)

Quando o Jean montar a Evolution da AVX, **dentro do projeto `avx` do Dokploy** (nada fora dele), com o modelo de
Compose da Evolution. São só as variáveis e o registro do contêiner dela:

1. No Dokploy, abra o projeto `avx` e o serviço da Evolution.
2. Em "Environment", deixe estas linhas exatamente assim (troque as que já existirem com outro valor; as outras
   variáveis do modelo ficam como estão):

   ```
   DATABASE_SAVE_DATA_INSTANCE=true
   DATABASE_SAVE_DATA_NEW_MESSAGE=false
   DATABASE_SAVE_MESSAGE_UPDATE=false
   DATABASE_SAVE_DATA_CHATS=false
   DATABASE_SAVE_DATA_CONTACTS=false
   DATABASE_SAVE_DATA_HISTORIC=false
   DATABASE_SAVE_DATA_LABELS=false
   DATABASE_SAVE_IS_ON_WHATSAPP=false
   DATABASE_DELETE_MESSAGE=false
   LOG_LEVEL=ERROR,WARN,INFO,LOG
   CHATWOOT_ENABLED=false
   S3_ENABLED=false
   OPENAI_ENABLED=false
   TYPEBOT_ENABLED=false
   DIFY_ENABLED=false
   N8N_ENABLED=false
   EVOAI_ENABLED=false
   TELEMETRY_ENABLED=false
FLOWISE_ENABLED=false
WEBSOCKET_ENABLED=false
RABBITMQ_ENABLED=false
SQS_ENABLED=false
PUSHER_ENABLED=false
KAFKA_ENABLED=false
NATS_ENABLED=false
   ```

3. No Compose do serviço da Evolution (não no do banco), acrescente embaixo do serviço:

   ```yaml
       logging:
         driver: "none"
   ```

4. Salve e clique em "Deploy". Para investigar uma falha, tire as duas linhas do `logging`, faça o "Deploy", veja o
   registro e ponha as duas linhas de volta.

O webhook da instância, com o áudio no próprio aviso (`base64: true`), é montado pelo workflow do WhatsApp, quando o n8n
estiver no túnel ([`mordomo.md`](mordomo.md), seção 4).

## 4. A troca do formulário, em PRs (concluída)

Os três PRs entraram, nesta ordem: o PR 1 (#15), o PR 2 (avxautomacao#9) e o PR 3 (no `rxsync-sistema`, a decisão 229
de lá). O desenho fica abaixo como registro.

```mermaid
flowchart TD
  P0[Jean: a credencial Resend envio AVX<br/>com a chave do orquestrador] --> ID[O id da credencial<br/>nos dois arquivos de n8n/]
  ID --> P1[PR 1 · avxautomacao-sistema<br/>o pipeline e os workflows 01 e 10]
  P1 --> T1[Teste com um envio de mentira]
  T1 --> P2[PR 2 · avxautomacao<br/>o site aponta para o n8n da AVX<br/>e a Política nova]
  P2 --> V[Uma semana sem envio<br/>no /formulario-avx do RXSync]
  V --> P3[PR 3 · rxsync-sistema<br/>sai a parte da AVX do 41 e do 02<br/>e os avisos da AVX da Central RXSync]
```

1. **PR 1, `avxautomacao-sistema`** (DEC-074): o pipeline do ADR 0003 (DEC-056), adaptado do
   `toada-sistema` sem a parte do SQL: as Actions **"Publicar no n8n"** (no Merge que muda `n8n/`; hoje "Publicar no banco e no n8n", DEC-118), **"Cópia diária do
   n8n"** (todo dia e quando o `.github/backup-agora` muda) e **"Conferir n8n"** (em todo PR que mexe em `n8n/`; desde o ADR 0016, um passo da "Conferir", em todo PR), e os
   scripts `conferir_n8n.mjs`, `publicar_n8n.mjs`, `backup_n8n.mjs`, `conferir_publicacao.mjs` e `n8n_api.mjs`; e os
   workflows **`01 - Sistema - Falhas`** e **`10 - Site - Formulário de contato`**. Entra quando o id da credencial
   estiver nos arquivos; publicado, o 10 é testado com um envio de mentira (o e-mail chega ao `sac@`).
2. **PR 2, `avxautomacao` (público):** o `index.html` (o `action` do formulário) e o `verificar_site.mjs` (a constante
   do n8n) passam para o endereço do n8n da AVX; o cabeçalho `x-avx-origem` continua. A **Política** ganha versão nova:
   sai a RXSync como quem recebe o formulário, entra o n8n da AVX (Hostinger, Brasil) e o e-mail ao `sac@` pelo Resend
   (envio por São Paulo, dados nos Estados Unidos, 30 dias, DEC-065); o aviso não fica guardado no n8n. O `lastmod` do
   sitemap acompanha. **Ordem do Merge:** o PR 1 entra, é publicado e testado; depois o PR 2.
3. **PR 3, `rxsync-sistema`** (uma semana depois do PR 2; aqui só o plano): depois de uma semana sem nenhum envio no
   `/formulario-avx` do RXSync (conferido pelos avisos da categoria `avx` na Central RXSync, porque o n8n de lá não
   guarda as execuções que dão certo):
   - saem do **41** os nós da AVX: "Webhook (formulário AVX)", "Montar contato AVX", "Qual resposta?", "Notificar
     (contato AVX)", "Responder (contato AVX)" e "Recusar (contato AVX)";
   - sai a categoria `avx` do **02** ("Conferir aviso") e, num **SQL novo**, a `avx` da lista de assuntos da Central
     (`sql/083`);
   - o mesmo SQL **apaga os avisos de assunto AVX** guardados na Central RXSync (DEC-058): o PR apaga dado em produção
     e precisa do **ok do Jean** (e do snapshot da Hostinger do dia, pela regra do RXSync) antes do Merge;
   - o mapa do RXSync (`site.md`, `sistema.md`, `funcionalidades.md`) e a decisão de lá sobre o formulário da AVX (a 128
     do `rxsync-sistema`) são atualizados;
   - junto, um PR de fechamento aqui no `avxautomacao-sistema` tirou o workflow 41 do `fluxo/dados.md`, da
     `produto/visao.md` e deste plano, que passou a dizer "concluído" (DEC-079).

Com o PR 3, o bloco dos `CLAUDE.md` passou à versão v9 do `saas-standards` (ADR 0011, item 4): a VPS é única, sem
citar o workflow 41. Os dois `CLAUDE.md` da AVX estão no v9 (DEC-079), e o fechamento daqui (o 41 fora do
`fluxo/dados.md`, da `produto/visao.md` e deste plano) entrou junto.

## 5. O que depende do Jean (o detalhe; a lista é a saas-standards#2, ADR 0015)

- ~~Conferir no `sac@` o primeiro aviso de teste~~: feito, o teste passou.
- ~~Dar o ok ao PR 3~~: feito, os avisos da AVX saíram da Central RXSync.
- **Conta própria da OpenAI** (ADR 0011, item 3), para o mordomo, antes da entrega que construir o mordomo: o passo a
  passo é o item 5 da seção 4 do [plano do projeto inteiro](projeto-inteiro.md).

## Questões abertas para o Jean

Nenhuma. As Q-081 a Q-085 viraram as DEC-054 a DEC-058; a Q-090 e a Q-092, a DEC-063; a Q-093, a DEC-065; a Q-104, a
DEC-076; a Q-105, a DEC-077.
