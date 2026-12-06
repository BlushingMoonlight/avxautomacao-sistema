# avxautomacao-sistema

Sistema da **AVX** (automação residencial Bespoke): o produto, o fluxograma, o servidor (o n8n e o banco do
cadastro), a Central, as automações e os scripts. Repositório privado.

O site público fica no `BlushingMoonlight/avxautomacao` (GitHub Pages, avxautomacao.com.br).

## Onde está cada coisa

| Pasta ou arquivo | O que tem |
| --- | --- |
| `docs/produto/` | O que é o produto ([visao.md](docs/produto/visao.md)) |
| `docs/fluxo/` | O esqueleto, sem visual ([LEIA-ME.md](docs/fluxo/LEIA-ME.md): o método e a ordem dos documentos) |
| `docs/propostas/` | Propostas de ADR para o orquestrador ([acesso à frota](docs/propostas/adr-acesso-frota.md), que virou o ADR 0010) |
| `docs/planos/` | Planos em vários PRs ([o projeto próprio e o formulário](docs/planos/projeto-proprio.md), ADR 0011; [o design](docs/planos/fase-2.md), ADR 0004; [o cadastro de clientes](docs/planos/cadastro-clientes.md); [o projeto inteiro](docs/planos/projeto-inteiro.md), DEC-107; [a lista de compras da casa de teste](docs/planos/lista-de-compras.md), um registro, DEC-196) |
| `docs/juridico/` | O que a Política e os Termos precisam dizer antes do primeiro cliente ([lista](docs/juridico/politica-e-termos.md)) |
| `docs/decisoes.md` | As decisões (`DEC-NNN`) |
| `docs/questoes-abertas.md` | O que falta o Jean decidir (`Q-NNN`) |
| `n8n/` | Os workflows do n8n da AVX ([LEIA-ME.md](n8n/LEIA-ME.md)): o 00 (aplica o SQL), o 01 (falhas), o 02 (limpeza do cadastro), o 03 (pedido do titular), o 10 (formulário do site), o 11 (avisar a Maria) e o 12 (quem saiu da Maria) |
| `sql/` | O banco `avx` do servidor, com o cadastro de clientes ([LEIA-ME.md](sql/LEIA-ME.md), DEC-118) |
| `central/` | A configuração da Central: o Home Assistant, o Postgres local e o túnel ([LEIA-ME.md](central/LEIA-ME.md), DEC-163), e a integração da AVX, com o mordomo ([integracao/](central/integracao/LEIA-ME.md), DEC-121) |
| `servidor/` | O portão do App AVX, o Compose com o cliente do túnel e as regras do Headscale ([LEIA-ME.md](servidor/LEIA-ME.md), ADR 0013, DEC-204) |
| `painel/` | O painel técnico em código, com a frota simulada ([LEIA-ME.md](painel/LEIA-ME.md), DEC-213) |
| `app/` | O App AVX em código, uma seção por PR, com a Central simulada, a `CentralReal` (a Central de verdade, com a entrada pelo link) e os testes ([LEIA-ME.md](app/LEIA-ME.md), DEC-171) |
| `maria/` | O que a Maria pode dizer pela AVX ([conhecimento.md](maria/conhecimento.md), no tom de concierge) e as perguntas que a CI dela confere ([perguntas.json](maria/perguntas.json)), pelo ADR 0014 do `saas-standards`; o `scripts/maria_conhecimento.mjs` confere em todo PR, e a Action "Publicar na Maria" manda no Merge (desligada sem os segredos, DEC-192) |
| `scripts/` | O `verificar.mjs` (os documentos, em todo PR), os do n8n e do SQL (conferir, publicar, aplicar o SQL, cópia diária) e o `maria_conhecimento.mjs` (conferir e publicar o conhecimento da Maria) |
| `.github/` | O modelo de PR e as Actions "Conferir" (os documentos e o padrão do n8n e do SQL, em todo PR), "Conferir o App AVX", "Conferir a integração da Central", "Conferir o painel", "Conferir o servidor", "Publicar no banco e no n8n", "Publicar na Maria" e "Cópia diária do n8n" |

## Como se trabalha aqui

Tudo entra por pull request em português, lido por um revisor independente. O Merge é do orquestrador (a sessão do
`saas-standards`), com a CI verde (DEC-002). As regras estão no [CLAUDE.md](CLAUDE.md), que começa pelo bloco do
`saas-standards`. A regra principal: **primeiro o fluxo, depois o design**.

## Fases

O projeto inteiro anda junto, até o produto pronto para a primeira casa de cliente (DEC-107, DEC-196), pelo
[plano do projeto inteiro](docs/planos/projeto-inteiro.md); o índice é a Issue #1. O fluxograma vem antes de cada peça.

1. **O fluxograma** (`docs/fluxo/`): estrutura, visão e o esqueleto completo.
2. **O design e o código**: o site novo, o App AVX e o painel técnico, por pesquisa de design profunda → protótipo em
   HTML → código, sem exceção (ADR 0004, DEC-079; [passo a passo](docs/planos/fase-2.md)); o servidor e o banco, a
   Central, o mordomo, o Headscale e a Evolution, cada um depois do trecho do fluxograma que o desenha.

## Padrões

Este projeto segue os padrões do `saas-standards` (ver o bloco no topo do `CLAUDE.md`).
