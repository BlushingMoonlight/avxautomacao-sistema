# Visão do produto

O que é o produto AVX e para que serve: a referência do fluxograma (`docs/fluxo/`), para o Jean e para as sessões do
Claude. Escrita em 01/12/2026 a partir do site público (avxautomacao.com.br) e das respostas do Jean às Q-001 a Q-102
(DEC-005 a DEC-022, DEC-024 a DEC-052 e DEC-054 a DEC-073) e dos ADR 0010 e 0011 do `saas-standards` (DEC-023, DEC-053). O que ainda não está decidido fica nas questões do fim.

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
- **A entrada de clientes:** o formulário do site, que vai ao workflow 10 do n8n da própria AVX e avisa por e-mail ao
  `sac@` e grava o contato no cadastro de clientes, no banco da AVX (ADR 0011, DEC-053, DEC-074, DEC-119;
  [plano](../planos/projeto-proprio.md)). Nada passa pelo RXSync (DEC-079).

## Para quem é (DEC-005, DEC-024 a DEC-032)

Os papéis e o que cada um pode estão em [fluxo/pessoas.md](../fluxo/pessoas.md). Em resumo:

- **Quem compra:** o **morador** de imóvel de alto padrão, a **incorporadora** e o **arquiteto**, os três igualmente.
  O titular é sempre o **morador final**, que a incorporadora ou o arquiteto informam antes da entrega; no caso do
  arquiteto, quem compra é o cliente dele, e o arquiteto fica no cadastro como quem indicou. Depois da venda, a
  incorporadora e o arquiteto não veem nada (DEC-025).
- **Quem usa dentro da casa:** dois papéis. O **titular** (um ou mais, sempre pelo menos um) liga as regras do
  mordomo, aprova as cenas que o mordomo cria, paga a mensalidade e pede o "entregar a casa"; é o único que tira moradores (DEC-033). O **morador** usa a casa no dia
  a dia, convida moradores e cria cenas (o morador com limites não convida nem cria, DEC-033); se adulto, mexe em porta, fechadura e alarme com confirmação e usa o acesso de
  fora. Todos entram pelo celular, com um código (DEC-024, DEC-027, DEC-032).
- **A criança** é moradora com limites: comanda só os ambientes que o titular liberou e fala com o mordomo no App AVX;
  sem WhatsApp, acesso de fora, porta, fechadura, alarme nem criar cenas (DEC-026).
- **Hóspedes e funcionários** não têm papel no produto: recebem um aviso do titular, com texto pronto (DEC-012).
- **Fora da casa:** o **instalador**, parceiro credenciado pelo administrador, que só vê e comanda a casa que está
  instalando, monta as cenas de entrega e testa porta, fechadura e alarme (DEC-030); e a **equipe da AVX**, em três
  papéis: venda, suporte e administrador (o Jean) (DEC-029).
- **Que casa:** só **residencial**; pronta ou em obra, com a **casa pronta** como caminho principal.

## O que a casa tem (DEC-006)

- **A Central:** a Central de Controle (AVX-Pro-Server) é um **Raspberry Pi 5 de 8 GB**, com SSD e nobreak pequeno,
  rodando o **Home Assistant** e um **Postgres local** (ADR 0002 do `saas-standards`, mantido para a AVX pelo item 6 do ADR 0012).
- **Os aparelhos:** de mercado, escolhidos e testados pela AVX, pela **rede Wi-Fi da casa**, sem a nuvem e sem gateway (DEC-181), num **catálogo
  fechado**: o que a AVX instala e garante.
- **Câmeras:** a AVX não projeta nem instala. Se o cliente já tiver, ou instalar por conta própria, o produto se
  integra a elas.
- **Aparelhos do cliente** que não são do catálogo entram sem garantia da AVX, se o Home Assistant os aceitar; os do
  catálogo comprados depois, por um instalador credenciado, numa visita (DEC-049).
- **Sensores de segurança** (fumaça, gás, inundação, abertura, alarme): a sirene toca na hora, sem internet (o titular
  pode desligá-la, DEC-062; risco registrado), e todos
  os moradores adultos são avisados, sem poder desligar esse aviso (DEC-051).
- **O gêmeo digital 3D:** a casa em 3D, com cada ambiente, luz, cortina e sensor no lugar, o estado de agora e os
  comandos. Nasce de cada caso, com prioridade para a planta.

## Os jeitos de comandar (DEC-007, DEC-018)

1. **Interruptor e keypad** (AVX-Touchpad): sempre funcionam.
2. **O App AVX:** quatro seções (Casa, que é o início com os avisos, as cenas favoritas e a lista dos ambientes;
   Cenas; Segurança; Ajustes), o gêmeo 3D a 1 toque do início e o mordomo, por texto e por voz, a 1 toque de qualquer
   tela (DEC-066 a DEC-068; a árvore está em [fluxo/arvore.md](../fluxo/arvore.md)).
3. **As assistentes de mercado:** comandam as cenas.
4. **O WhatsApp:** o mordomo atende também por lá, pela Evolution, e por lá não tranca nem destranca a porta e não mexe no alarme
   (DEC-018). No site, o WhatsApp continua fora.

A meta de toques é a do Toada: o que é de todo dia a 1 ou 2 toques (ou frases); o resto, a até 3 (DEC-013).

## O mordomo (DEC-008, DEC-019, DEC-044 a DEC-046, DEC-052, DEC-080 a DEC-091)

- É **"a casa"**, sem nome; os moradores podem dar um nome e trocar quando quiserem. Trata por "você", em frases
  curtas, sem gíria, e diz "não sei" quando não sabe (DEC-080). Cuida **só da casa** (DEC-084); o tempo lá fora vem de um
  serviço grátis, que recebe só a cidade da casa (DEC-089).
- **Lembra o que cada pessoa conta de si**, numa lista dela na Central, que ela vê, corrige e apaga em Ajustes
  (DEC-087).
- **Só no App AVX:** o convite, o renomear e as regras (do titular) pela conversa (DEC-081, DEC-082). **Nunca** faz o
  "entregar a casa", tirar um morador, passar a titularidade, os consentimentos, a mensalidade nem desligar a sirene:
  diz o caminho no App AVX (DEC-086).
- **Avisa** o que aconteceu, **sugere** e **age** nas regras que o titular ligou e nas automações da instalação, que
  rodam desde a entrega até o titular desligá-las (DEC-046).
- **Porta, fechadura e alarme sempre pedem confirmação** (a sirene dos sensores de segurança dispara sozinha, DEC-051).
- **Cria cenas sozinho** a partir da rotina, avisa e permite desfazer; a cena criada só roda sozinha depois do sim do
  titular (DEC-019). No máximo uma sugestão por semana (DEC-085).
- **Quando erra ou cai,** a casa segue normal; ele oferece as cenas mais próximas; toda ação dele se desfaz em 1 toque.
- **A IA é da OpenAI**, por API, na nuvem (DEC-009). Sem internet, o mordomo para e o resto da casa continua (DEC-008, DEC-009).
- **Contexto completo:** junto com o pedido vão à OpenAI os nomes e o histórico, para respostas mais pessoais
  (DEC-035; risco registrado: mais dado pessoal fora da casa).
- **As câmeras:** sem vídeo ao vivo; quando o morador pergunta sobre uma câmera, o mordomo tira uma foto na hora, a
  OpenAI analisa; pelo App AVX, a foto não é guardada (DEC-035); pelo WhatsApp, fica na conversa (DEC-052).
- **Consentimento:** cada pessoa autoriza, no primeiro uso, o mordomo na nuvem e o WhatsApp; sem isso, a casa funciona
  e o mordomo fica desligado para ela (DEC-039), e os dados dela não vão à OpenAI no contexto de quem pediu, como os da
  criança e os dos hóspedes (DEC-166). O consentimento da criança é do responsável legal (DEC-167).
- **Os avisos** chegam pela notificação do App AVX e pelo WhatsApp; cada um escolhe quais, por onde e o horário de
  silêncio (DEC-040, DEC-083), menos o dos sensores de segurança (DEC-051). O morador também vê "A casa agiu", sem mostrar quem pediu (DEC-044).
- **As regras:** a casa age sozinha nas regras que o titular liga e nas **automações da instalação, que rodam desde a
  entrega** (o titular desliga as que não quiser, DEC-046). Os "quando" incluem a **localização do celular** (chegar e
  sair), com consentimento próprio de cada pessoa localizada (DEC-059, DEC-064) e só com a mensalidade (DEC-060) (DEC-045; risco registrado: mais um
  dado pessoal sai do aparelho).
- **A foto da câmera pelo WhatsApp** vai na conversa e fica guardada na Evolution (DEC-052; risco registrado: imagem de
  dentro da casa guardada fora dela).

## Casa e nuvem (DEC-009, DEC-015, DEC-017, DEC-043, DEC-047, DEC-042, DEC-053)

- **Na casa:** os aparelhos, as cenas, as automações, o gêmeo e **um Postgres só** (o histórico do Home Assistant e,
  em esquema próprio, o mordomo e o gêmeo), guardado **até o disco encher**; aí a Central apaga sozinha o mais
  antigo; o titular pode apagar antes (DEC-037, DEC-047; risco registrado: o titular perde o histórico antigo sem
  escolher).
- **O que sai:** tudo o que for preciso para o produto funcionar, numa **lista fechada** no [`fluxo/dados.md`](../fluxo/dados.md) (seção 9), cada
  dado com destino e finalidade (DEC-015). O que sai: o pedido com o contexto completo, o áudio
  do pedido e a foto da câmera (OpenAI), as conversas do WhatsApp (só o texto e as fotos pedidas por lá,
  guardadas para sempre na **Evolution própria da AVX**, até o "entregar a casa", DEC-043, DEC-053), os avisos, os sinais técnicos, o acesso de fora (o mesmo que o App AVX dentro de casa, só na hora
  do uso, DEC-042) e o projeto da casa.
- **A casa funciona inteira sem internet:** param só o mordomo e o acesso de fora (o do morador e o da AVX) (DEC-015).
- **O projeto próprio da AVX** (ADR 0011, DEC-053): o n8n e a Evolution da AVX ficam num projeto só dela no Dokploy;
  nada usa o RXSync, nem o formulário do site (DEC-079). A VPS e o Dokploy continuam sendo de todos.
- **Sem cópia do banco fora da casa.** Se o SSD morrer, a AVX reinstala a casa como foi entregue, a partir do projeto
  que ela guarda; o que a família criou depois e o histórico se perdem, e os Termos dizem isso (DEC-017).

## A frota (DEC-010, DEC-016, DEC-023, DEC-041)

- A AVX chega a cada Central por **um túnel que sai da Central**: sem Nabu Casa e sem porta aberta no roteador. O jeito
  é o **ADR 0010** do `saas-standards` (DEC-023): o Headscale no Dokploy da VPS, o cliente do Tailscale em cada
  Central, uma chave por Central e as regras com a etiqueta `central` (uma Central nunca alcança outra). A comparação
  das opções está em [propostas/adr-acesso-frota.md](../propostas/adr-acesso-frota.md).
- As atualizações são testadas numa casa de teste e liberadas **para todas as Centrais de uma vez**, de madrugada, com
  a volta sozinha à versão anterior se algo der errado (DEC-133).
- Um **painel da AVX** mostra os sinais técnicos de cada Central.
- **O cliente não pode cortar o acesso da AVX** (DEC-010). O risco com o CDC e a LGPD é tarefa jurídica do Jean
  (DEC-016).
- **Entrar numa Central não deixa registro** (DEC-041; risco registrado: o titular não fica sabendo quando a AVX entra,
  e a AVX não tem como provar o que fez numa disputa).

## Preço e venda (DEC-011, DEC-022, DEC-098 a DEC-105)

- **Projeto e instalação** pagos uma vez, mais uma **mensalidade opcional** (o mordomo na nuvem e o acesso de fora de
  casa).
- **A garantia** ("5 anos de garantia com check-ups anuais inclusos") cobre os aparelhos, a mão de obra da
  instalação, as atualizações testadas e um check-up por ano; o que fica fora vai nos Termos.
- **A instalação** é feita por **parceiros credenciados**.
- **O fluxograma começa no simulador do site:** a proposta, a venda e o **cadastro próprio de clientes** entram
  (DEC-022). O formulário do site já vai ao n8n da AVX, pelo [plano](../planos/projeto-proprio.md) (DEC-053,
  DEC-079), e é só residencial (DEC-102).
- **A venda** ([venda.md](../fluxo/venda.md)): visita técnica (ou a planta, na casa em obra), proposta em PDF válida
  por 15 dias, contrato pelo gov.br, sinal na assinatura e o resto na entrega, por Pix ou boleto (DEC-099 a DEC-101).
  Na incorporadora, uma proposta por empreendimento, e cada unidade é uma casa (DEC-103).
- **O cadastro de clientes** vai a um banco do projeto `avx` no Dokploy, pelo
  [plano](../planos/cadastro-clientes.md), aprovado pelo Jean (DEC-106).

## Dados e LGPD (DEC-012, DEC-014, DEC-020, DEC-028, DEC-031, DEC-038, DEC-039)

- A AVX é **controladora** do que ela trata (por exemplo, o suporte, a frota e o mordomo na nuvem); o que fica só na Central é
  do morador. O encarregado de dados é o Jean.
- **Dados sensíveis:** voz, imagem e biometria. A biometria fica na fechadura: o produto só recebe "abriu" ou "não
  abriu" (DEC-014).
- **A voz não é guardada de ninguém:** vira texto na OpenAI, só o áudio do pedido, sem nome (DEC-020). A Evolution guarda
  só o texto do WhatsApp: o áudio é apagado depois de virar texto (DEC-043).
- **A Política de Privacidade e os Termos mudam antes do primeiro cliente** (DEC-015): a lista do que precisa estar
  neles, com os riscos, está em [juridico/politica-e-termos.md](../juridico/politica-e-termos.md).
- **O produto percebe presença, não identifica pessoas.** Um número desconhecido no WhatsApp recebe uma resposta
  neutra, e o titular é avisado da tentativa (DEC-028).
- **O cadastro de clientes** guarda quem não comprou por 2 anos depois do último contato, e quem comprou enquanto
  houver contrato e garantia, mais o prazo fiscal (DEC-031).
- **"Entregar a casa"** é um **reset total**: apaga tudo da Central, inclusive as cenas de entrega, desfaz o acesso e
  deixa a Central pronta para o novo dono; o projeto da casa continua na AVX (DEC-012, DEC-038).

## O que o produto nunca faz

- **nunca** deixa a casa parada sem internet: param só o mordomo e o acesso de fora (DEC-004, DEC-015);
- **nunca** tranca ou destranca a porta nem arma ou desarma o alarme sem confirmação (DEC-008), nem pelo WhatsApp (DEC-018);
- **nunca** recebe a digital nem o rosto de ninguém (DEC-014);
- **nunca** guarda a voz de ninguém (DEC-012);
- **nunca** identifica quem está no ambiente, só percebe presença (DEC-012);
- **nunca** usa o WhatsApp no site (padrão do `avxautomacao`).

## Como o projeto anda

O projeto inteiro anda junto, até uma instalação de teste na casa do Jean (DEC-107), pelo
[plano do projeto inteiro](../planos/projeto-inteiro.md); o índice é a Issue #1. O fluxograma completo em
[`docs/fluxo/`](../fluxo/LEIA-ME.md) vem antes de cada peça: nada é construído sem o trecho que o desenha.

## Questões abertas para o Jean

As Q-001 a Q-191, a Q-198, a Q-200 e a Q-202 estão respondidas (DEC-005 a DEC-077 e DEC-080 a DEC-184). Em aberto, as Q-192 a Q-197, da ficha
técnica do material de vendas (DEC-180), e a Q-199, a Q-201, a Q-203 e a Q-204, da lista de compras da casa de teste
([questoes-abertas.md](../questoes-abertas.md)).
