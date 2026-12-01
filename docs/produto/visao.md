# Visão do produto

O que é o produto AVX e para que serve: a referência do fluxograma (`docs/fluxo/`), para o Jean e para as sessões do
Claude. Escrita em 01/12/2026 a partir do site público (avxautomacao.com.br) e das respostas do Jean às Q-001 a Q-045
(DEC-005 a DEC-022) e do ADR 0010 do `saas-standards` (DEC-023). O que ainda não está decidido fica nas questões do fim.

## Em uma frase

A AVX projeta e instala a automação de casas de alto padrão, e o produto é **a casa que age**: um mordomo com IA que
conhece a casa e quem mora nela, um gêmeo digital 3D onde se vê e se comanda tudo, e uma Central na própria casa que
funciona com ou sem internet.

## O que a AVX já vende (o site, hoje)

- **Marca:** AVX. Tagline "A casa que age." Descriptor "Automação Residencial Bespoke". Sediada em Florianópolis (SC).
- **Promessas com redação fechada** (o padrão de marca do `avxautomacao`): "instalação sem obras, em média 7 dias
  úteis"; "5 anos de garantia com check-ups anuais inclusos"; "processamento 100% local — a casa funciona com ou sem
  internet". O "2.500+ dispositivos compatíveis" saiu do site (DEC-021).
- **As categorias:** Central de Controle · Iluminação · Elétrica & Acabamentos · Climatização · Cortinas & Persianas ·
  Multimídia · AI Security.
- **Os produtos do site:** AVX-Touchpad (keypads e cenas circadianas), AVX-H&T (temperatura e umidade), AVX-MMWave
  (radar de presença, sem câmera), AVX-IP (multimídia), AVX-Curtain (cortinas), AVX-Socket (tomadas que medem energia)
  e AVX-Pro-Server (a Central de Controle).
- **O App AVX**, hoje só como demonstração no site (`app.html`): uma casa simulada com ambientes, cenas e a lista do
  que a casa fez sozinha ("A casa agiu").
- **O simulador de projeto** (`catalogo.html`): o visitante cria ambientes, escolhe dispositivos e pede a proposta.
- **A entrada de clientes:** o formulário do site, que passa pelo workflow 41 do RXSync e avisa a equipe (recurso
  compartilhado; fica como está até a entrega que o substituir, DEC-022).

## Para quem é (DEC-005)

- **Quem compra:** o **morador** de imóvel de alto padrão, a **incorporadora** e o **arquiteto**, os três igualmente.
- **Quem usa dentro da casa:** dois papéis, o **titular** (responde pela casa e liga as regras) e o **morador**.
  Crianças são moradoras com limites (DEC-012). Não há convidado nem funcionário no produto: hóspedes e funcionários
  recebem um aviso do titular, com texto pronto (DEC-012).
- **Fora da casa:** o **instalador**, parceiro credenciado, que só acessa a casa em obra (DEC-011), e o **suporte da
  AVX**, pela frota (DEC-010).
- **Que casa:** só **residencial**; pronta ou em obra, com a **casa pronta** como caminho principal.

## O que a casa tem (DEC-006)

- **A Central:** a Central de Controle (AVX-Pro-Server) é um **Raspberry Pi 5 de 8 GB**, com SSD, nobreak pequeno e
  rádio Zigbee dedicado, rodando o **Home Assistant** e um **Postgres local** (ADR 0002 do `saas-standards`).
- **Os aparelhos:** de mercado, escolhidos e testados pela AVX, de preferência **Zigbee e Matter**, num **catálogo
  fechado**: o que a AVX instala e garante.
- **Câmeras:** a AVX não projeta nem instala. Se o cliente já tiver, ou instalar por conta própria, o produto se
  integra a elas.
- **O gêmeo digital 3D:** a casa em 3D, com cada ambiente, luz, cortina e sensor no lugar, o estado de agora e os
  comandos. Nasce de cada caso, com prioridade para a planta.

## Os jeitos de comandar (DEC-007, DEC-018)

1. **Interruptor e keypad** (AVX-Touchpad): sempre funcionam.
2. **O App AVX:** o gêmeo e o mordomo, por texto e por voz.
3. **As assistentes de mercado:** comandam as cenas.
4. **O WhatsApp:** o mordomo atende também por lá, pela Evolution, e por lá não abre porta, fechadura nem alarme
   (DEC-018). No site, o WhatsApp continua fora.

A meta de toques é a do Boora: o que é de todo dia a 1 ou 2 toques (ou frases); o resto, a até 3 (DEC-013).

## O mordomo (DEC-008, DEC-019)

- É **"a casa"**, sem nome; os moradores podem dar um nome e trocar quando quiserem.
- **Avisa** o que aconteceu, **sugere** e **age** só nas regras que o titular ligou.
- **Porta, fechadura e alarme sempre pedem confirmação.**
- **Cria cenas sozinho** a partir da rotina, avisa e permite desfazer; a cena criada só roda sozinha depois do sim do
  titular (DEC-019).
- **Quando erra ou cai,** a casa segue normal; ele oferece as cenas mais próximas; toda ação dele se desfaz em 1 toque.
- **A IA é da OpenAI**, por API, na nuvem (DEC-009). Sem internet, o mordomo para e o resto da casa continua (DEC-008, DEC-009).

## Casa e nuvem (DEC-009, DEC-015, DEC-017)

- **Na casa:** os aparelhos, as cenas, as automações, o gêmeo e **um Postgres só** (o histórico do Home Assistant e,
  em esquema próprio, o mordomo e o gêmeo).
- **O que sai:** tudo o que for preciso para o produto funcionar, numa **lista fechada** no `fluxo/dados.md`, cada
  dado com destino e finalidade (DEC-015). Até agora: o pedido ao mordomo e o áudio do pedido (OpenAI, DEC-020), os
  sinais técnicos para o painel da frota, o acesso de fora de casa e o WhatsApp.
- **A casa funciona inteira sem internet:** param só o mordomo e o acesso de fora (o do morador e o da AVX) (DEC-015).
- **Sem cópia do banco fora da casa.** Se o SSD morrer, a AVX reinstala a casa como foi entregue, a partir do projeto
  que ela guarda; o que a família criou depois e o histórico se perdem, e os Termos dizem isso (DEC-017).

## A frota (DEC-010, DEC-016, DEC-023)

- A AVX chega a cada Central por **um túnel que sai da Central**: sem Nabu Casa e sem porta aberta no roteador. O jeito
  é o **ADR 0010** do `saas-standards` (DEC-023): o Headscale no Dokploy da VPS, o cliente do Tailscale em cada
  Central, uma chave por Central e as regras com a etiqueta `central` (uma Central nunca alcança outra). A comparação
  das opções está em [propostas/adr-acesso-frota.md](../propostas/adr-acesso-frota.md).
- As atualizações são testadas numa casa de teste e liberadas **em ondas**.
- Um **painel da AVX** mostra os sinais técnicos de cada Central.
- **O cliente não pode cortar o acesso da AVX** (DEC-010). O risco com o CDC e a LGPD é tarefa jurídica do Jean
  (DEC-016).

## Preço e venda (DEC-011, DEC-022)

- **Projeto e instalação** pagos uma vez, mais uma **mensalidade opcional** (o mordomo na nuvem e o acesso de fora de
  casa).
- **A garantia** ("5 anos de garantia com check-ups anuais inclusos") cobre os aparelhos, a mão de obra da
  instalação, as atualizações testadas e um check-up por ano; o que fica fora vai nos Termos.
- **A instalação** é feita por **parceiros credenciados**.
- **O fluxograma começa no simulador do site:** a proposta, a venda e o **cadastro próprio de clientes** entram
  (DEC-022). O formulário do site continua pelo workflow 41 do RXSync até a entrega que o substituir.

## Dados e LGPD (DEC-012, DEC-014, DEC-020)

- A AVX é **controladora** do que ela trata (por exemplo, o suporte, a frota e o mordomo na nuvem); o que fica só na Central é
  do morador. O encarregado de dados é o Jean.
- **Dados sensíveis:** voz, imagem e biometria. A biometria fica na fechadura: o produto só recebe "abriu" ou "não
  abriu" (DEC-014).
- **A voz não é guardada de ninguém:** vira texto na OpenAI, só o áudio do pedido, sem nome (DEC-020).
- **A Política de Privacidade muda antes do primeiro cliente** (DEC-015).
- **O produto percebe presença, não identifica pessoas.**
- **"Entregar a casa":** quando o cliente cancela, muda ou vende o imóvel, apagam-se as contas, o histórico, as vozes
  e o gêmeo pessoal, desfaz-se o acesso e a Central fica pronta para o novo dono.

## O que o produto nunca faz

- **nunca** deixa a casa parada sem internet: param só o mordomo e o acesso de fora (DEC-004, DEC-015);
- **nunca** abre porta, fechadura ou alarme sem confirmação (DEC-008), nem pelo WhatsApp (DEC-018);
- **nunca** recebe a digital nem o rosto de ninguém (DEC-014);
- **nunca** guarda a voz de ninguém (DEC-012);
- **nunca** identifica quem está no ambiente, só percebe presença (DEC-012);
- **nunca** usa o WhatsApp no site (padrão do `avxautomacao`).

## Como a Fase 1 anda

O plano está na Issue "Fase 1 — índice" (#1). A estrutura (etapa 0), as respostas e esta visão (etapas 1 e 2) estão
feitas. O fluxograma completo em [`docs/fluxo/`](../fluxo/LEIA-ME.md) anda um documento por vez, a partir de
[pessoas.md](../fluxo/pessoas.md); depois vem a aprovação do Jean. Só então começam a pesquisa de design, o Figma e o
código.

## Questões abertas para o Jean

Nenhuma sobre a visão (as Q-001 a Q-045 estão respondidas). As do fluxograma nascem nos documentos de `docs/fluxo/` e
são juntadas em [questoes-abertas.md](../questoes-abertas.md): as de [pessoas.md](../fluxo/pessoas.md) são as Q-046 a
Q-057.
