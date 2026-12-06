<!-- bloco-saas-standards v11 — início (copiado do saas-standards; não editar à mão). ADICIONADO no topo do CLAUDE.md do repo; o conteúdo local continua abaixo. -->
Este repositório segue os padrões de `saas-standards` (fonte única da verdade).
**Em conflito entre este bloco e o conteúdo local abaixo, o bloco vence** (ex.: fluxo, PR, revisão, merge).

- **Fluxograma primeiro:** toda feature nova **ou mudança de comportamento** passa pelo fluxograma antes do design. Depois: pesquisa → protótipo em HTML → código. O fluxograma é fluxo/dados/conexões/toques, não visual.
- **Git é a única via de escrita em produção;** MCP é leitura/rascunho.
- **Tudo por PR em português, com revisor independente; nunca push na `main`.** Quem dá o merge é o **orquestrador** (sessão do `saas-standards`), com a CI verde; PR que apaga dado em produção precisa do ok do Jean antes. Esta sessão abre o PR e para; não mergeia.
- **Alinhamento perfeito:** o PR escreve a doc no estado de **depois do merge** ("saiu", "concluída", nunca "aberto" sobre si mesmo); o último PR de um trabalho fecha tudo; Issues e índice são atualizados logo depois do merge.
- **Transversal é ADR; local é DEC; ADR vence DEC.**
- **Banco:** mora no projeto de cada um no Dokploy, no Postgres do modelo "n8n with Postgres", num banco separado do banco do n8n (ADR 0012). **Sem Supabase.** Mudança de banco só por plano aprovado — não migre nem adapte por conta própria.
- **Tarefas do Jean:** a lista única do que o Jean faz à mão é a Issue "Tarefas do Jean" do `saas-standards` (saas-standards#2, ADR 0015); só o orquestrador escreve nela. A sessão não mantém lista própria: termina cada resultado com "O que o Jean faz à mão", só o obrigatório, passo a passo.
- **GitHub Actions econômico (ADR 0016):** todo workflow de PR com `concurrency` e `cancel-in-progress` (a publicação e a cópia não cancelam), `timeout-minutes`, `paths` nos testes pesados (os de tela só quando mexe em tela; PR só de `docs/` roda só a conferência leve), o leve antes do pesado, cache, só `ubuntu-latest` e rotina agendada no mínimo necessário.
- **Recurso compartilhado: pare e pergunte.** A VPS da Hostinger e o Dokploy são de todos os projetos (ADR 0011); dentro deles, cada projeto tem o seu n8n, banco e Evolution, sem nada dividido entre projetos. A "Central RXSync" é o painel admin do RXSync e **fica**.
<!-- bloco-saas-standards v11 — fim -->

# Instruções para o Claude neste repositório

O que vem abaixo vale só para este repositório e segue o bloco acima.

A AVX vende automação residencial Bespoke ("A casa que age."). Este repositório (privado) guarda o produto: os
documentos, o fluxograma e, mais tarde, o banco local, as automações e os scripts. O site público fica no
`BlushingMoonlight/avxautomacao` (GitHub Pages). A visão do produto está em
[`docs/produto/visao.md`](docs/produto/visao.md).

## Como trabalhar

- O dono, Jean, trabalha **só pelo iPad**. Toda entrega é um **pull request em português**, pequeno e fácil de ler no
  iPad, no modelo [`.github/pull_request_template.md`](.github/pull_request_template.md).
- **Nunca** faça merge nem push direto na `main`. Esta sessão roda o `node scripts/verificar.mjs`, abre um revisor
  independente, abre o PR e para. **Quem faz o Merge é o orquestrador** (a sessão do `saas-standards`), com a CI verde
  e o revisor sem bloqueio (DEC-002).
- Diagramas em Mermaid dentro do Markdown (o GitHub mostra no iPad). Nada de imagem que o Jean não consiga abrir.
- Cada arquivo começa dizendo o que é e para quem.
- O que você não souber vai para "Questões abertas para o Jean", no fim do documento, e para
  [`docs/questoes-abertas.md`](docs/questoes-abertas.md); nunca para dentro do texto como se estivesse decidido.
- Datas no horário de Brasília.

## Primeiro o fluxo, depois o design

O método está em [`docs/fluxo/LEIA-ME.md`](docs/fluxo/LEIA-ME.md) (DEC-003):

1. **O fluxo, sem visual.** Quem usa, o que precisa resolver, em que ordem, onde é o lugar natural, quantos toques (ou
   frases, na voz). Nos documentos de `docs/fluxo/` **não** se escreve cor, fonte, tamanho, ícone nem nome de
   componente visual.
2. **O encaixe:** em que ponto da árvore a tela ou a ação entra, com os nomes do dicionário.
3. **Só então o visual:** pesquisa de design profunda (com fontes e datas) → protótipo em HTML (o padrão de marca do
   `avxautomacao` mandando nos valores, com capturas para o Jean aprovar no iPad) → código (ADR 0004 do
   `saas-standards`, sem exceção: o site novo, o App AVX e o painel técnico; DEC-079; o passo a passo em
   [`docs/planos/fase-2.md`](docs/planos/fase-2.md)).

**O projeto inteiro, agora (DEC-107):** todas as peças (o fluxograma que falta, o design em HTML, o servidor e o banco,
a Central, o App AVX, o painel técnico, o mordomo, o Headscale e a Evolution) andam juntas, até o produto pronto para a
primeira casa de cliente, pelo plano [`docs/planos/projeto-inteiro.md`](docs/planos/projeto-inteiro.md). Substitui a
regra de a Fase 1 ser só documentos. **O teste do Jean não é etapa nem código (DEC-196):** quando uma parte fica
pronta, o relatório diz "pode testar X", com um "como testar" curto; o retorno dele vira PR. Nada é feito só para a
casa dele. O fluxograma continua vindo antes de cada peça: nada é construído sem o trecho de
`docs/fluxo/` que o desenha. O índice é a Issue #1.

## Decisões, questões e Issues

- Toda decisão entra em [`docs/decisoes.md`](docs/decisoes.md) como `DEC-NNN` (o próximo número no topo), no mesmo PR
  que a aplica. Decisão que muda outra marca a antiga como "substituída por DEC-NNN".
- Questões têm número `Q-NNN` em [`docs/questoes-abertas.md`](docs/questoes-abertas.md). Quando o Jean responde, a
  resposta vira `DEC-NNN` e a questão sai da lista, no mesmo PR.
- **Issues só neste repositório.** O `avxautomacao` é público.

## Arquitetura de partida (DEC-004, detalhada nas DEC-005 a DEC-064)

- **Local-first.** A casa funciona com ou sem internet. Cada cliente tem um Raspberry com o Home Assistant e um
  **Postgres local**: o dado da casa fica nesse Postgres, na própria casa (ADR 0002, mantido para a AVX pelo item 6 do
  ADR 0012). A linha "Banco" do bloco (o Postgres do projeto no Dokploy) vale só para o servidor da AVX: o banco `avx`,
  com o cadastro de clientes (DEC-106, DEC-118). Não crie banco em nuvem para dado da casa.
- O "mordomo" (a IA) e o gêmeo digital 3D ficam em cima disso. A IA do mordomo é a OpenAI, por API (DEC-009): a voz
  vira texto lá (DEC-020), e vão junto o contexto completo (nomes e histórico) e, quando o morador pergunta, a foto da
  câmera, sem guardar no App AVX; pelo WhatsApp, a foto fica na conversa (DEC-035, DEC-052). Sai da casa o que for preciso, numa lista fechada no [`docs/fluxo/dados.md`](docs/fluxo/dados.md) (DEC-015); sem
  internet, param só o mordomo e o acesso de fora. Sem cópia do banco fora da casa (DEC-017).
- **Projeto próprio** (ADR 0011, DEC-053): a AVX tem **n8n e Evolution próprios**, num projeto só dela do Dokploy;
  nada da AVX usa o RXSync (nenhum workflow, instância, banco ou credencial de lá); o formulário do site passa pelo
  workflow 10 do n8n da AVX (DEC-074). O n8n fica no endereço automático do Dokploy (DEC-054), os workflows seguem
  as faixas da DEC-057 e as Actions do ADR 0003 (DEC-056), e nada da AVX usa o Telegram (DEC-055, ADR 0011). O plano
  está em
  [`docs/planos/projeto-proprio.md`](docs/planos/projeto-proprio.md).
- **Acesso remoto à frota** de Raspberrys: o **ADR 0010** do `saas-standards` (DEC-023): o Headscale no projeto da AVX
  do Dokploy e o cliente do Tailscale em cada Central, uma chave por Central, sem porta aberta no roteador. Quem monta
  é o Jean, com o passo a passo do orquestrador. Não monte VPN, túnel nem conta em serviço externo por conta própria.

## Recursos compartilhados (pare e pergunte)

- A **VPS da Hostinger e o Dokploy** são de todos os projetos (ADR 0011): mexer neles fora do projeto da AVX é recurso
  compartilhado. O que fica **dentro** do projeto da AVX (o n8n, a Evolution e o Headscale dela) é da AVX, mas quem
  monta e muda pelo painel é o Jean, com o passo a passo do orquestrador.

## Marca e site

- O padrão de marca (nome, tagline, claims com redação fechada, paleta, tipografia, categorias) mora no `CLAUDE.md` do
  `avxautomacao` e é a fonte única. Os documentos daqui usam os mesmos nomes e as mesmas frases; não invente claim,
  projeto, cliente, número nem certificação.
- Os nomes que o site já usa para os produtos (AVX-Touchpad, AVX-H&T, AVX-MMWave, AVX-IP, AVX-Curtain, AVX-Socket,
  AVX-Pro-Server, App AVX) e as categorias estão no dicionário ([`docs/fluxo/dados.md`](docs/fluxo/dados.md)), até o
  Jean decidir outra coisa. Nome novo entra lá no mesmo PR que o usa.
- **WhatsApp nunca no site.** No produto, o mordomo atende também pelo WhatsApp, pela Evolution da AVX (DEC-007,
  DEC-018, DEC-053).

## Dados da casa são pessoais

Presença, rotinas, horários, quem mora na casa, voz, imagem, fechaduras, a planta e o endereço do imóvel revelam a vida
de quem mora ali (LGPD). Voz, imagem e biometria são sensíveis (DEC-012, DEC-014); a biometria fica na fechadura. Por isso:

- nunca coloque dado de cliente, planta, endereço, foto de casa real, token, senha ou chave em PR, Issue, commit ou log;
- exemplos usam só casas e pessoas inventadas (como a cobertura simulada do `app.html` do site);
- peça só o que é usado e diga para que; o morador vê, corrige e apaga.

## Nomes e pastas

- `docs/`: `produto/` (o que é a AVX), `fluxo/` (o esqueleto: dados, árvore, jornadas, mordomo, arquitetura),
  `propostas/` (propostas de ADR para o orquestrador; a do acesso à frota virou o ADR 0010, e a do servidor no túnel, o ADR 0013), `planos/` (planos de
  trabalho em vários PRs, como o do projeto próprio) e `juridico/` (o que a Política e os Termos precisam dizer).
- `scripts/`: cada script explica no topo o que faz e como rodar. O `verificar.mjs` roda em todo PR (Action "Conferir").
- `n8n/` (DEC-056, DEC-074): um arquivo por workflow, `NN - Área - Nome` nas faixas da DEC-057, com o mesmo nome no
  arquivo; nós em português, começando pelo que fazem. A Action "Publicar no banco e no n8n" publica no Merge (e manda os
  `sql/` novos ao workflow 00); a "Cópia diária do
  n8n" grava o que está no n8n (commit `[backup]` na `main`, feito pela própria Action, a exceção do `saas-standards`);
  a "Conferir" roda o `scripts/conferir_n8n.mjs` em todo PR, junto com o `verificar.mjs` (ADR 0016). Antes de editar um workflow, peça
  uma cópia nova (rode a "Cópia diária do n8n" pelo "Run workflow", pela API do GitHub) e trabalhe em cima dela;
  nunca edite só na tela do n8n. Credencial entra no arquivo pelo nome e pelo id, nunca o valor; o id se lê pelo
  conector `n8n AVX` (só leitura). Mais em [`n8n/LEIA-ME.md`](n8n/LEIA-ME.md).
- `sql/` (DEC-118): o banco `avx` do servidor, em `NNN_assunto.sql`, sempre o próximo número; um arquivo aplicado nunca
  é editado. Mais em [`sql/LEIA-ME.md`](sql/LEIA-ME.md).
- `central/` (DEC-121, DEC-163): o que roda na casa: a configuração do Home Assistant, o Postgres local e o cliente do
  túnel, e a integração da AVX (`central/integracao/`, com o mordomo, DEC-215), que atende o App AVX e o servidor pelo
  túnel; a Action "Conferir a integração da Central" roda os testes dela. Mais em [`central/LEIA-ME.md`](central/LEIA-ME.md).
- `app/` (DEC-120, DEC-171): o App AVX em código, uma seção por PR, a partir da prancheta aprovada; o design é a cópia fixa
  do `avxautomacao` (`app/design/ORIGEM.md`), e a Action "Conferir o App AVX" roda os testes das telas. Mais em
  [`app/LEIA-ME.md`](app/LEIA-ME.md).
- `painel/` (DEC-213): o painel técnico em código, uma seção por PR, a partir da prancheta aprovada (DEC-160), com a
  frota simulada até o servidor mandar a de verdade; a Action "Conferir o painel" roda os testes das telas. Mais em
  [`painel/LEIA-ME.md`](painel/LEIA-ME.md).
- `servidor/` (ADR 0013, DEC-204): o que não é workflow no servidor da AVX: o portão do App AVX (um nginx que serve as
  telas e repassa pelo túnel à Central, sem guardar nada), o Compose do Dokploy com o cliente do túnel e as regras do
  Headscale. O `scripts/portao_teste.mjs` confere na Action "Conferir o servidor". Mais em
  [`servidor/LEIA-ME.md`](servidor/LEIA-ME.md).
- `maria/` (ADR 0014, DEC-192): o que a Maria pode dizer pela AVX (`conhecimento.md`, no modelo
  `templates/maria-conhecimento.md` do `saas-standards`) e as perguntas (`perguntas.json`); o
  `scripts/maria_conhecimento.mjs` confere na "Conferir", e a Action "Publicar na Maria" manda no Merge. O aviso do
  contato à Maria (o `sql/003` e o workflow 11) e a publicação nascem desligados; o endereço e as chaves nunca entram
  no repositório.

## Antes de abrir o PR

`node scripts/verificar.mjs` (links, títulos, numeração das DECs e das questões, nada de visual em `docs/fluxo/`, nada
parecido com senha ou token).
