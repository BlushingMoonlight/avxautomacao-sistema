# Decisões

Toda decisão do produto AVX, da mais nova para a mais antiga. O próximo número entra **no topo**. Decisão que muda
outra marca a antiga como "substituída por DEC-NNN". PRs e Issues citam o número. Decisão transversal (que vale para
vários SaaS) é ADR no `saas-standards`, e o ADR vence a DEC.

Próximo número livre: **DEC-005**.

## DEC-004 — A arquitetura de partida: local-first, Home Assistant, mordomo e gêmeo digital

01/12/2026. A visão que o Jean descreveu para o produto, registrada como ponto de partida do fluxograma:

- **Local-first.** A casa funciona com ou sem internet (o claim do site: "processamento 100% local — a casa funciona
  com ou sem internet").
- **Um Raspberry em cada cliente**, com o **Home Assistant** e um **Postgres local** (ADR 0002 do `saas-standards`).
  Não há Supabase nem banco em nuvem para o dado da casa.
- **O mordomo:** uma IA que conversa com o morador e age sobre a casa pelo Home Assistant.
- **O gêmeo digital 3D:** a casa desenhada em 3D, onde o morador vê e comanda o que acontece.

O resto (o que o mordomo faz sozinho, onde roda a IA, o hardware, o acesso à frota, o preço) está em
[questoes-abertas.md](questoes-abertas.md). O acesso remoto à frota de Raspberrys vira ADR no `saas-standards` quando o
fluxograma chegar lá. Decisão do Jean.

## DEC-003 — Primeiro o fluxo, depois o design; a Fase 1 é só documento

01/12/2026. O produto segue o `standards/fluxograma.md` do `saas-standards`: o fluxograma completo (fluxo, dados,
conexões e toques, sem visual) vem antes da pesquisa de design, do Figma e do código. O método fica em
[fluxo/LEIA-ME.md](fluxo/LEIA-ME.md). Na Fase 1 não se escreve código do produto. A fase vai da estrutura à visão e ao
fluxograma completo, e fecha com a aprovação do Jean (Issue #1). Pedido do Jean.

## DEC-002 — O repositório adota o `saas-standards`

01/12/2026. O `CLAUDE.md` começa pelo bloco v6 do `saas-standards`, na variante privada, e o `.gitignore` é o do
modelo. Tudo entra por PR em português, com revisor independente; o Merge é do orquestrador (a sessão do
`saas-standards`), com a CI verde (ADR 0008); PR que apaga dado em produção precisa antes do ok do Jean. Pedido do Jean.

## DEC-001 — Dois repositórios

01/12/2026. `BlushingMoonlight/avxautomacao-sistema` (este, privado, criado em 01/12/2026): o produto, o fluxograma e,
depois, o banco local, as automações e os scripts; é o único com Issues. `BlushingMoonlight/avxautomacao` (público,
GitHub Pages): o site, a demonstração do App AVX e o padrão de marca; nada interno, nenhuma senha, token ou dado de
cliente. Pedido do Jean.
