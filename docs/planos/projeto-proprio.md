# Plano: o projeto próprio da AVX e o formulário fora do RXSync

O plano para aplicar o ADR 0011 do `saas-standards` na AVX (DEC-053): o projeto da AVX no Dokploy, com n8n e
Evolution próprios, e a troca do formulário do site, que passava pelo workflow 41 do RXSync. Escrito em 01/12/2026,
com as respostas do Jean às Q-081 a Q-085, Q-090, Q-092 e Q-093 (DEC-054 a DEC-058, DEC-063 e DEC-065) e o que ficou
pronto nesse dia (DEC-074), para o orquestrador montar o passo a passo do Jean e para as sessões do Claude seguirem.

**Onde está (01/12/2026):** o projeto `avx` do Dokploy e o n8n da AVX existem; o pipeline e o workflow do formulário
estão no repositório (PR 1, seção 4); faltam a credencial do Resend no n8n (e o id dela nos arquivos, antes de publicar), o PR 2 (o site) e o PR 3 (o RXSync).

## 1. O que existe hoje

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
- A **Política do site** diz isso desde a versão **2026-12-v1** (DEC-058).

## 2. O que fica depois (o fluxo novo)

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
  falha é a Q-104).
- As execuções não ficam guardadas no n8n: nem as que dão certo, nem as de erro, nem as manuais (DEC-056).
- O cadastro de clientes próprio (DEC-022) vem depois, numa entrega desenhada no fluxograma.

## 3. O projeto da AVX no Dokploy

**Pronto em 01/12/2026** (o Jean, pelo painel):

| O quê | Como está |
| --- | --- |
| **Projeto `avx` do Dokploy** | Criado, só da AVX |
| **n8n** | Versão 2.40.5, fuso de Brasília, sem guardar execuções (de sucesso, de erro nem manuais), endereço automático com HTTPS, dono `n8n@avxautomacao.com.br` com verificação em duas etapas; vazio até o PR 1 |
| **Conector `n8n AVX` no Claude** | Só leitura (ADR 0005) |
| **Segredos do `avxautomacao-sistema`** | `N8N_URL`, `N8N_API_KEY` e `DEPLOY_TOKEN` |
| **Credencial `Token do deploy (GitHub)`** | Header Auth (`X-Deploy-Token`), no n8n |
| **Resend** | O domínio `avxautomacao.com.br` verificado, envio pela região São Paulo (DEC-063, DEC-065) |

O `DEPLOY_TOKEN` e a credencial `Token do deploy (GitHub)` **não são usados agora**: no Toada, eles protegem o 00, que
aplica SQL no banco, e a AVX não tem banco no servidor nem o 00. Ficam guardados para quando houver (ou o Jean os apaga;
é a Q-105).

**Falta:**

- a **chave da API do Resend da AVX**, só de envio e restrita ao domínio: o orquestrador cria;
- a **credencial no n8n da AVX**: tipo **Header Auth**, nome **`Resend (envio AVX)`**, cabeçalho **`Authorization`**,
  valor **`Bearer ` + a chave** (o Jean cria, com a chave que o orquestrador passar). Depois, o id dela entra nos dois
  arquivos de `n8n/` (lido pelo conector `n8n AVX`, só leitura); a publicação para enquanto o id faltar;
- a **Evolution** (quando o mordomo for construído) e o **Headscale** (quando a primeira Central for instalada).

## 4. A troca do formulário, em PRs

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
   `toada-sistema` sem a parte do SQL: as Actions **"Publicar no n8n"** (no Merge que muda `n8n/`), **"Cópia diária do
   n8n"** (todo dia e quando o `.github/backup-agora` muda) e **"Conferir n8n"** (em todo PR que mexe em `n8n/`), e os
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
   - junto, um PR de fechamento aqui no `avxautomacao-sistema` tira o workflow 41 do `fluxo/dados.md`, da
     `produto/visao.md` e deste plano, que passa a dizer "concluído".

Quando o PR 3 entrar, o bloco dos `CLAUDE.md` muda de versão no `saas-standards` (ADR 0011, item 4): a VPS é única,
sem citar o workflow 41.

## 5. O que depende do Jean

- **Criar a credencial `Resend (envio AVX)`** no n8n da AVX (seção 3), com a chave que o orquestrador criar.
- **Passar o endereço do n8n da AVX** (o `N8N_URL`) para o PR 2: ele não aparece em nenhum lugar que a sessão do Claude
  leia (só nos segredos do GitHub e no Dokploy).
- Conferir no `sac@` o primeiro aviso de teste, antes do PR 2.
- Dar o ok ao PR 3, que apaga os avisos da AVX da Central RXSync.
- **Conta própria da OpenAI** (ADR 0011, item 3), para o mordomo, antes da entrega que construir o mordomo.
- Responder às Q-104 e Q-105.

## Questões abertas para o Jean

As Q-081 a Q-085 viraram as DEC-054 a DEC-058; a Q-090 e a Q-092, a DEC-063; a Q-093, a DEC-065. Ficaram, também em
[questoes-abertas.md](../questoes-abertas.md):

- **Q-104** Para onde vai o aviso de falha do n8n, e de quais endereços saem os e-mails do sistema.
- **Q-105** O que fazer com o `DEPLOY_TOKEN` e a credencial `Token do deploy (GitHub)`, que a AVX não usa agora.
