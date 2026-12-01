# Plano: o projeto próprio da AVX e o formulário fora do RXSync

O plano para aplicar o ADR 0011 do `saas-standards` na AVX (DEC-053): o projeto da AVX no Dokploy, com n8n e
Evolution próprios, e a troca do formulário do site, que hoje passa pelo workflow 41 do RXSync. Escrito em 01/12/2026,
para o orquestrador montar o passo a passo do Jean e para as sessões do Claude seguirem. **Nada daqui foi executado
ainda**: cada passo é um PR ou uma tarefa do Jean, na ordem abaixo.

## 1. O que existe hoje

```mermaid
flowchart LR
  SITE[Site da AVX<br/>index.html] -- POST /webhook/formulario-avx<br/>x-avx-origem --> W41[Workflow 41<br/>n8n do RXSync]
  W41 -- categoria avx --> W02[Workflow 02<br/>n8n do RXSync]
  W02 --> CA[Central RXSync › Avisos<br/>assunto AVX, com os dados, 90 dias]
  CA --> NT[Notificações da Central]
```

- O site manda o formulário (nome, e-mail, telefone, tipo de projeto, UF, cidade e mensagem, com o campo escondido
  `website`) para o endereço `/webhook/formulario-avx` do n8n do RXSync, com o cabeçalho `x-avx-origem`. O webhook só
  aceita os endereços `avxautomacao.com.br` e `www.avxautomacao.com.br`. O `verificar_site.mjs` do `avxautomacao`
  confere o endereço e o cabeçalho.
- O 41 confere os campos e manda o aviso, com os dados, pela categoria `avx` do workflow 02 do RXSync.
- **Conferido no `rxsync-sistema` em 01/12/2026:** desde o `sql/083` (o PR 8 da #225 de lá, a decisão 184 de lá), o 02 **não
  manda nada ao Telegram**. O aviso da AVX vai à **Central RXSync › Avisos**, com o assunto AVX, **com os dados**, por
  90 dias, e às notificações da Central. A categoria `avx` também está na lista de assuntos da função da Central
  (`sql/083`).
- **A Política publicada da AVX está errada desde então** (versão 2026-10-v1, seções 3, 5, 7 e 10): diz que o aviso vai
  ao Telegram, que a automação **não grava o contato em nenhuma tabela** e que os dados não se misturam com os de outros
  clientes da RXSync. Hoje o contato fica numa tabela da Central do RXSync. É a Q-085, e corrigir a Política não espera
  este plano.

## 2. O que fica depois

```mermaid
flowchart LR
  SITE[Site da AVX<br/>index.html] -- POST /webhook/formulario-avx<br/>x-avx-origem --> WF[Workflow do formulário<br/>n8n da AVX]
  WF --> AV[O aviso à equipe da AVX<br/>canal: Q-082]
```

- O formulário vai ao **n8n da AVX**, com os mesmos campos, o mesmo cabeçalho, os mesmos endereços aceitos e as mesmas
  conferências que o 41 faz hoje (campos, tamanhos, campo escondido, UF, telefone de 10 a 13 dígitos, mensagem até
  3.000 letras).
- O aviso vai à equipe da AVX pelo canal da Q-082, sem passar pelo RXSync. Se guarda o contato e onde é parte da mesma
  questão; a Política nova diz exatamente o que acontecer.
- O cadastro de clientes próprio (DEC-022) vem depois, numa entrega desenhada no fluxograma; este plano só muda o
  caminho do formulário.

## 3. O que o Jean monta no Dokploy

Um **projeto novo do Dokploy, só da AVX** (o nome sugerido é `avx`). A VPS e o Dokploy são de todos: o orquestrador
escreve o passo a passo e confere com o Jean antes, sem tocar nos projetos do RXSync, do Toada nem da Maria Luísa.

| O quê | Para quê | Observação |
| --- | --- | --- |
| **n8n** | Os workflows da AVX (o formulário primeiro) | Com HTTPS pelo Traefik do Dokploy; o endereço é a Q-081 |
| **Postgres do n8n** | O banco do próprio n8n | Só do n8n; não é banco de dado da casa (a casa usa o Postgres da Central, DEC-009) |
| **Evolution** | O mordomo pelo WhatsApp (DEC-018, DEC-043) | Com o banco dela; o número da AVX e a instância nascem aqui; só quando o mordomo for construído |
| **Headscale** | O túnel da frota (ADR 0010, DEC-023) | Só quando a primeira Central for instalada |

E, para o formulário:

- a **chave da API do n8n da AVX** e os segredos das Actions, se o repositório seguir o pipeline do ADR 0003 (Q-083);
- a credencial do canal do aviso (Q-082);
- o **domínio** do n8n, se for um subdomínio da AVX (Q-081).

## 4. A troca do formulário, em PRs

```mermaid
flowchart TD
  P0[Jean: projeto avx no Dokploy<br/>com o n8n e as credenciais] --> P1
  P1[PR 1 · avxautomacao-sistema<br/>o workflow do formulário] --> T1[Teste com um envio de mentira]
  T1 --> P2[PR 2 · avxautomacao<br/>o site aponta para o n8n da AVX<br/>e a Política nova]
  P2 --> V[Uma semana sem envio<br/>no /formulario-avx do RXSync]
  V --> P3[PR 3 · rxsync-sistema<br/>sai a parte da AVX do 41 e do 02]
```

1. **PR 1, `avxautomacao-sistema`:** a pasta `n8n/` com o primeiro workflow, o do formulário (nome pelo padrão
   `NN - Área - Nome`; as faixas são a Q-084), feito a partir dos nós da AVX no 41 (o webhook, a conferência dos campos,
   o aviso, as duas respostas), com os mesmos endereços aceitos, **sem** a categoria do 02 nem nada da Central RXSync. Se o repositório adotar o pipeline
   do ADR 0003 (Q-083), entram também a Cópia diária e o Publicar. O mapa (`docs/fluxo/arquitetura.md`) ganha o
   workflow. Testado com um envio de mentira no n8n da AVX antes do PR 2.
2. **PR 2, `avxautomacao` (público):** o `index.html` (o `action` do formulário e o `fetch`) e o `verificar_site.mjs`
   (a constante do n8n e a conferência do endereço; hoje ela só reconhece endereços `sslip.io`, e com um subdomínio da
   AVX, Q-081, a regra muda) passam para o n8n da AVX; o cabeçalho `x-avx-origem` continua. A **Política** ganha versão
   nova: sai a RXSync como quem recebe o formulário, entra o n8n da própria AVX (Hostinger, Brasil), e o canal da
   Q-082. O `lastmod` do sitemap acompanha. **Ordem do Merge:** o PR 1 entra e é publicado
   antes; depois o PR 2.
3. **PR 3, `rxsync-sistema`:** depois de uma semana sem nenhum envio no `/formulario-avx` do RXSync (conferido pelos
   avisos da categoria `avx` na Central RXSync, porque o n8n não guarda as execuções que dão certo), saem do 41 os nós
   da AVX (o webhook do formulário da AVX, a conferência, o aviso e as respostas), a categoria `avx` do 02 e, num SQL
   novo, a `avx` da lista de assuntos da Central (`sql/083`); o mapa do
   RXSync (`site.md`, `sistema.md`, `funcionalidades.md`) e a decisão de lá sobre o formulário da AVX (a 128 do `rxsync-sistema`) são atualizados. Se a Central RXSync guarda
   avisos da AVX, o que fazer com eles é a Q-085; se for apagar, o PR apaga dado em produção e precisa do ok do Jean
   antes do Merge.

Quando o PR 3 entrar, o bloco dos `CLAUDE.md` muda de versão no `saas-standards` (ADR 0011, item 4): a VPS é única,
sem citar o workflow 41.

## 5. O que depende do Jean

- Montar o projeto `avx` no Dokploy (seção 3), pelo passo a passo do orquestrador.
- Responder às Q-081 a Q-085.
- Conferir o primeiro aviso de teste, no canal da Q-082, antes do PR 2.
- **Urgente, antes deste plano:** a Política publicada da AVX não bate com o que acontece hoje (seção 1, Q-085).

## Questões abertas para o Jean

Também em [questoes-abertas.md](../questoes-abertas.md), com uma sugestão cada:

- **Q-081** O endereço do n8n da AVX.
- **Q-082** O canal do aviso do formulário.
- **Q-083** Se o repositório segue o pipeline do ADR 0003 desde o primeiro workflow.
- **Q-084** As faixas de número dos workflows da AVX.
- **Q-085** A Política publicada da AVX, que não bate com o que acontece hoje, e os contatos da AVX na Central RXSync.
