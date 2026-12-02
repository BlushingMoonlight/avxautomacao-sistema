# avxautomacao-sistema

Sistema da **AVX** (automação residencial Bespoke): o produto, o fluxograma e, depois da Fase 1, o banco local, as
automações e os scripts. Repositório privado.

O site público fica no `BlushingMoonlight/avxautomacao` (GitHub Pages, avxautomacao.com.br).

## Onde está cada coisa

| Pasta ou arquivo | O que tem |
| --- | --- |
| `docs/produto/` | O que é o produto ([visao.md](docs/produto/visao.md)) |
| `docs/fluxo/` | O esqueleto, sem visual ([LEIA-ME.md](docs/fluxo/LEIA-ME.md): o método e a ordem dos documentos) |
| `docs/propostas/` | Propostas de ADR para o orquestrador ([acesso à frota](docs/propostas/adr-acesso-frota.md), que virou o ADR 0010) |
| `docs/planos/` | Planos em vários PRs ([o projeto próprio e o formulário](docs/planos/projeto-proprio.md), ADR 0011; [a Fase 2](docs/planos/fase-2.md), ADR 0004) |
| `docs/juridico/` | O que a Política e os Termos precisam dizer antes do primeiro cliente ([lista](docs/juridico/politica-e-termos.md)) |
| `docs/decisoes.md` | As decisões (`DEC-NNN`) |
| `docs/questoes-abertas.md` | O que falta o Jean decidir (`Q-NNN`) |
| `n8n/` | Os workflows do n8n da AVX ([LEIA-ME.md](n8n/LEIA-ME.md)): o 01 (falhas) e o 10 (formulário do site) |
| `scripts/` | O `verificar.mjs` (os documentos, em todo PR) e os do n8n (conferir, publicar, cópia diária) |
| `.github/` | O modelo de PR e as Actions "Conferir", "Conferir n8n", "Publicar no n8n" e "Cópia diária do n8n" |

A pasta `sql/` entra quando houver banco no servidor.

## Como se trabalha aqui

Tudo entra por pull request em português, lido por um revisor independente. O Merge é do orquestrador (a sessão do
`saas-standards`), com a CI verde (DEC-002). As regras estão no [CLAUDE.md](CLAUDE.md), que começa pelo bloco do
`saas-standards`. A regra principal: **primeiro o fluxo, depois o design**.

## Fases

1. **Fase 1** (a atual; a Fase 1 do produto, dentro da "Fase 3 — Produtos" do `saas-standards`): estrutura, visão e
   o fluxograma completo em `docs/fluxo/`, até a aprovação do Jean. O plano está na Issue "Fase 1 — índice" (#1).
2. **Fase 2** (depois da aprovação da Fase 1): o site novo, o App AVX e o painel técnico, por pesquisa de design
   profunda → protótipo em HTML → código, sem exceção (ADR 0004, DEC-079; [plano](docs/planos/fase-2.md)).

## Padrões

Este projeto segue os padrões do `saas-standards` (ver o bloco no topo do `CLAUDE.md`).
