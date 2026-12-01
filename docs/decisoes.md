# Decisões

Toda decisão do produto AVX, da mais nova para a mais antiga. O próximo número entra **no topo**. Decisão que muda
outra marca a antiga como "substituída por DEC-NNN". PRs e Issues citam o número. Decisão transversal (que vale para
vários SaaS) é ADR no `saas-standards`, e o ADR vence a DEC.

Próximo número livre: **DEC-014**.

## DEC-013 — A meta de toques é a do Boora

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde à Q-036. O que é de **todo dia** fica a **1 ou 2
toques** (ou frases, na voz); o resto, a **até 3**. Aplicada em `fluxo/LEIA-ME.md`.

## DEC-012 — LGPD: quem controla o quê, o que é sensível e "entregar a casa"

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde às Q-029, Q-030, Q-031, Q-032, Q-033 e Q-035.

- **Controlador (Q-029):** a AVX é controladora do que ela trata (por exemplo, o suporte, a frota e o mordomo na nuvem); o que
  fica só na Central é do morador.
- **Dados sensíveis (Q-030):** voz e imagem. Decisão do Jean. Ponto de atenção: a biometria das fechaduras (digital ou
  rosto) é dado sensível pela LGPD mesmo assim (Q-037).
- **Encarregado de dados (Q-031):** o Jean. O canal público continua `privacidade@avxautomacao.com.br`.
- **"Entregar a casa" (Q-032):** quando o cliente cancela, muda ou vende o imóvel, apagam-se as contas, o histórico, as
  vozes e o gêmeo pessoal, desfaz-se o acesso e a Central fica pronta para o novo dono. Como se desfaz o acesso da AVX,
  que o cliente não pode cortar (DEC-010), é a Q-039.
- **Hóspedes e funcionários (Q-033):** o titular recebe um texto pronto de aviso para eles; o produto só percebe
  presença, não identifica pessoas.
- **Crianças (Q-035):** criança é moradora com limites (DEC-005); a voz não é guardada de ninguém. Onde a voz vira
  texto (na casa ou na OpenAI) é a Q-043.

Consequência: tudo o que o produto mandar para fora (DEC-009) entra na Política de Privacidade do site no PR que
trouxer o produto ao site (Q-038).

## DEC-011 — Preço, garantia, instalação e venda

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde às Q-024 a Q-028.

- **Preço (Q-024):** projeto e instalação pagos uma vez, mais uma **mensalidade opcional** (o mordomo na nuvem e o
  acesso de fora de casa).
- **Garantia (Q-025):** os "5 anos de garantia com check-ups anuais inclusos" cobrem os aparelhos, a mão de obra da
  instalação, as atualizações testadas e um check-up por ano; o que fica fora vai escrito nos Termos.
- **Quem instala (Q-026):** **parceiros credenciados**, com o papel "instalador", que só acessa a casa em obra.
- **Onde o fluxograma começa (Q-027):** no **simulador do site**: a proposta e a venda entram no fluxograma.
- **Cadastro de clientes (Q-028):** sem cadastro próprio na Fase 1; o formulário segue pelo workflow 41 do RXSync
  (recurso compartilhado). Como a proposta e a venda entram no fluxograma sem cadastro próprio é a Q-045.

## DEC-010 — A frota: túnel que sai da Central, atualização em ondas, painel técnico

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde às Q-020 a Q-023.

- **Acesso da AVX (Q-020):** sem Nabu Casa e sem abrir porta no roteador do cliente; então, **um túnel que sai da
  Central**. O jeito exato vira ADR no `saas-standards`; a proposta para o orquestrador está em
  [propostas/adr-acesso-frota.md](propostas/adr-acesso-frota.md).
- **Atualizações (Q-021):** a AVX testa numa casa de teste e libera em ondas.
- **Saúde da frota (Q-022):** um painel da AVX com os sinais técnicos de cada Central.
- **O cliente não pode cortar o acesso da AVX (Q-023).** Decisão do Jean. Ponto de atenção: os direitos do titular
  pela LGPD, o CDC e o que dizem os Termos (Q-039).

## DEC-009 — Casa e nuvem: a OpenAI, o que sai da casa e o banco

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde às Q-015, Q-016, Q-018, Q-019 e Q-034.

- **A IA do mordomo (Q-015, Q-034):** por API, na nuvem, da **OpenAI**. É transferência internacional (Política do
  site, no PR que trouxer o produto).
- **O que sai da casa (Q-016):** tudo o que for preciso para o produto funcionar. Decisão do Jean. Ponto de atenção: a
  promessa "processamento 100% local — a casa funciona com ou sem internet" e a Política de Privacidade (Q-038).
- **Sem cópia do banco fora da casa (Q-018).** Ponto de atenção: se o SSD morrer, perdem-se o histórico, as cenas e o
  gêmeo (Q-040).
- **Um Postgres só (Q-019):** o histórico do Home Assistant e, em esquema próprio, o mordomo e o gêmeo.

## DEC-008 — O mordomo: o que faz sozinho, o nome e quando erra

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde às Q-010, Q-012, Q-013 e Q-014.

- **Autonomia (Q-010):** o mordomo **avisa**, **sugere** e **age** só nas regras que o titular ligou. Porta, fechadura
  e alarme **sempre** pedem confirmação.
- **Nome (Q-012):** o mordomo é **"a casa"**, sem nome. Os moradores podem dar um nome e trocar quando quiserem.
- **Rotina (Q-013):** o mordomo **cria cenas sozinho** a partir da rotina, avisa e permite desfazer. Se a cena criada
  também passa a rodar sozinha é a Q-042.
- **Quando erra ou cai (Q-014):** a casa segue normal; ele oferece as cenas mais próximas; toda ação dele se desfaz em
  1 toque.

## DEC-007 — Os jeitos de comandar a casa, com o WhatsApp

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde às Q-009 e Q-011.

- **Interruptor e keypad** (AVX-Touchpad) **sempre funcionam**.
- **O App AVX** tem o gêmeo e o mordomo, por **texto e voz**.
- **As assistentes de mercado** comandam cenas.
- **O mordomo atende também pelo WhatsApp.** Decisão do Jean. Ponto de atenção: o canal (Evolution, não oficial, ou a
  API oficial) e os dados da casa que passam por ele (Q-041). No site, o WhatsApp continua fora (padrão do
  `avxautomacao`).

## DEC-006 — O que a casa tem

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde às Q-005, Q-006, Q-007, Q-008 e Q-017.

- **Aparelhos (Q-005):** de mercado, escolhidos e testados pela AVX, de preferência **Zigbee e Matter**, num
  **catálogo fechado**. Como isso convive com o claim "2.500+ dispositivos compatíveis" é a Q-044.
- **A Central (Q-006):** a Central de Controle (AVX-Pro-Server) é o Raspberry com o Home Assistant.
- **Câmeras (Q-007):** a AVX **não projeta nem instala** câmera. Se o cliente já tiver, ou instalar por conta própria,
  o produto se integra a elas.
- **O gêmeo 3D (Q-008):** cada caso é um caso, com prioridade para a planta.
- **Hardware (Q-017):** Raspberry Pi 5 de 8 GB, SSD, nobreak pequeno e rádio Zigbee dedicado.

## DEC-005 — Quem é o cliente e quem usa

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde às Q-001 a Q-004.

- **Quem compra (Q-001):** o **morador**, a **incorporadora** e o **arquiteto**, os três igualmente, são clientes do
  produto.
- **Quem usa dentro da casa (Q-002):** só dois papéis, **titular** e **morador**. Sem convidado nem funcionário no
  produto. (Fora da casa há ainda o instalador parceiro, DEC-011, e o suporte da AVX, DEC-010.)
- **A casa (Q-003):** as duas, pronta e em obra, com a **casa pronta** como caminho principal.
- **Tipos (Q-004):** só **residencial**.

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
