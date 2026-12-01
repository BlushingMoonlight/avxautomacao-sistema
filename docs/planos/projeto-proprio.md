# Plano: o projeto próprio da AVX e o formulário fora do RXSync

O plano para aplicar o ADR 0011 do `saas-standards` na AVX (DEC-053): o projeto da AVX no Dokploy, com n8n e
Evolution próprios, e a troca do formulário do site, que hoje passa pelo workflow 41 do RXSync. Escrito em 01/12/2026,
com as respostas do Jean às Q-081 a Q-085 e Q-090 (DEC-054 a DEC-058 e DEC-063), para o orquestrador montar o passo a passo do Jean e
para as sessões do Claude seguirem. A Política do site já foi corrigida (DEC-058); o resto do plano **ainda não foi
executado**: cada passo é um PR ou uma tarefa do Jean, na ordem abaixo.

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

## 2. O que fica depois

```mermaid
flowchart LR
  SITE[Site da AVX<br/>index.html] -- POST /webhook/formulario-avx<br/>x-avx-origem --> WF[10 - Site - Formulário de contato<br/>n8n da AVX]
  WF -- e-mail --> SAC[sac@avxautomacao.com.br]
```

- O formulário vai ao **n8n da AVX**, no endereço automático do Dokploy (`sslip.io`, DEC-054), no workflow
  **`10 - Site - Formulário de contato`** (DEC-057), com os mesmos campos, o mesmo cabeçalho, os mesmos endereços
  aceitos e as mesmas conferências que o 41 faz hoje (campos, tamanhos, campo escondido, UF, telefone de 10 a 13
  dígitos, mensagem até 3.000 letras).
- O aviso vai **por e-mail ao `sac@avxautomacao.com.br`**, **sem guardar o contato em tabela** (DEC-055). Nada passa
  pelo RXSync.
- O cadastro de clientes próprio (DEC-022) vem depois, numa entrega desenhada no fluxograma; este plano só muda o
  caminho do formulário.

## 3. O que o Jean monta no Dokploy

Um **projeto novo do Dokploy, só da AVX** (o nome sugerido é `avx`). A VPS e o Dokploy são de todos: o orquestrador
escreve o passo a passo e confere com o Jean antes, sem tocar nos projetos do RXSync, do Toada nem da Maria Luísa.

| O quê | Para quê | Observação |
| --- | --- | --- |
| **n8n** | Os workflows da AVX (o formulário primeiro) | Com HTTPS pelo Traefik do Dokploy, no endereço automático (`sslip.io`), sem DNS (DEC-054) |
| **Postgres do n8n** | O banco do próprio n8n | Só do n8n; não é banco de dado da casa (a casa usa o Postgres da Central, DEC-009) |
| **Evolution** | O mordomo pelo WhatsApp (DEC-018, DEC-043) | Com o banco dela; o número da AVX e a instância nascem aqui; só quando o mordomo for construído |
| **Headscale** | O túnel da frota (ADR 0010, DEC-023) | Só quando a primeira Central for instalada |

E, para o formulário:

- a **chave da API do n8n da AVX** e os segredos das Actions do ADR 0003 (`N8N_URL`, `N8N_API_KEY`), porque o
  repositório segue a cópia diária e o publicar no Merge desde o primeiro workflow (DEC-056);
- a **conta própria da AVX no Resend**, com o domínio `avxautomacao.com.br` verificado nela (os registros no DNS do
  domínio), e uma **chave da API só de envio, restrita ao domínio**, guardada numa credencial do n8n da AVX (DEC-063).
  O Jean cria a conta e o DNS com o passo a passo do orquestrador. A Política de hoje já cita o Resend para os e-mails
  `@avxautomacao.com.br`: se o domínio já estiver verificado em outra conta, o passo a passo o tira de lá antes de
  verificar na conta nova. A região do domínio é a Q-092.

## 4. A troca do formulário, em PRs

```mermaid
flowchart TD
  P0[Jean: projeto avx no Dokploy<br/>com o n8n e o e-mail de envio] --> P1
  P1[PR 1 · avxautomacao-sistema<br/>o workflow 10 e as Actions] --> T1[Teste com um envio de mentira]
  T1 --> P2[PR 2 · avxautomacao<br/>o site aponta para o n8n da AVX<br/>e a Política nova]
  P2 --> V[Uma semana sem envio<br/>no /formulario-avx do RXSync]
  V --> P3[PR 3 · rxsync-sistema<br/>sai a parte da AVX do 41 e do 02<br/>e os avisos da AVX da Central RXSync]
```

1. **PR 1, `avxautomacao-sistema`:** a pasta `n8n/` com o `10 - Site - Formulário de contato` (DEC-057), feito a
   partir dos nós da AVX no 41 (o webhook, a conferência dos campos, as duas respostas), com os mesmos endereços
   aceitos, mandando o aviso por e-mail ao `sac@` (DEC-055), **sem** a categoria do 02 nem nada da Central RXSync. Entram
   também as Actions do ADR 0003: a cópia diária do n8n e o publicar no Merge (DEC-056). O mapa
   (`docs/fluxo/arquitetura.md`) ganha o workflow. Testado com um envio de mentira no n8n da AVX antes do PR 2.
2. **PR 2, `avxautomacao` (público):** o `index.html` (o `action` do formulário e o `fetch`) e o `verificar_site.mjs`
   (a constante do n8n e a conferência do endereço, ainda `sslip.io`) passam para o n8n da AVX; o cabeçalho
   `x-avx-origem` continua. A **Política** ganha versão nova: sai a RXSync como quem recebe o formulário, entra o n8n da
   própria AVX (Hostinger, Brasil) e o e-mail ao `sac@` pelo Resend da AVX, com a região do domínio (Q-092) e o prazo
   de guarda do plano contratado (DEC-063). O
   `lastmod` do sitemap acompanha. **Ordem do Merge:** o PR 1 entra e é publicado antes; depois o PR 2.
3. **PR 3, `rxsync-sistema`:** depois de uma semana sem nenhum envio no `/formulario-avx` do RXSync (conferido pelos
   avisos da categoria `avx` na Central RXSync, porque o n8n não guarda as execuções que dão certo), saem do 41 os nós
   da AVX (o webhook do formulário da AVX, a conferência, o aviso e as respostas), a categoria `avx` do 02 e, num SQL
   novo, a `avx` da lista de assuntos da Central (`sql/083`) e **os avisos de assunto AVX guardados na Central RXSync**
   (DEC-058). O PR apaga dado em produção: precisa do **ok do Jean** antes do Merge. O mapa do RXSync (`site.md`,
   `sistema.md`, `funcionalidades.md`) e a decisão de lá sobre o formulário da AVX (a 128 do `rxsync-sistema`) são
   atualizados.

Quando o PR 3 entrar, o bloco dos `CLAUDE.md` muda de versão no `saas-standards` (ADR 0011, item 4): a VPS é única,
sem citar o workflow 41.

## 5. O que depende do Jean

- Montar o projeto `avx` no Dokploy (seção 3), pelo passo a passo do orquestrador.
- **Contas próprias da AVX** (ADR 0011, item 3), que ainda não existem:
  - **o e-mail de envio**: a conta própria da AVX no Resend, com o domínio verificado e a chave só de envio (DEC-063),
    para o aviso do formulário e, depois, os e-mails do produto;
  - **a OpenAI**, para o mordomo (DEC-009), antes da entrega que construir o mordomo.
- Responder à Q-092 (a região do domínio no Resend da AVX).
- Conferir no `sac@` o primeiro aviso de teste, antes do PR 2.
- Dar o ok ao PR 3, que apaga os avisos da AVX da Central RXSync.

## Questões abertas para o Jean

As Q-081 a Q-085 viraram as DEC-054 a DEC-058, e a Q-090, a DEC-063. Ficou, também em
[questoes-abertas.md](../questoes-abertas.md):

- **Q-092** Em que região o domínio fica na conta própria da AVX no Resend.
