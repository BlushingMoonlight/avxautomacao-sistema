# Visão do produto

Rascunho de 01/12/2026, tirado do site público (avxautomacao.com.br) e do que o Jean descreveu. É a referência de
"para que serve o produto AVX" para o fluxograma começar. O que não está decidido fica nas questões do fim, com o
número de [questoes-abertas.md](../questoes-abertas.md).

## Em uma frase

A AVX projeta e instala a automação de casas de alto padrão, e o produto é **a casa que age**: um mordomo com IA que
conhece a casa e quem mora nela, um gêmeo digital 3D onde se vê e se comanda tudo, e uma central na própria casa que
funciona com ou sem internet.

## O que a AVX já vende (o site, hoje)

- **Marca:** AVX. Tagline "A casa que age." Descriptor "Automação Residencial Bespoke". Sediada em Florianópolis (SC).
- **Promessas com redação fechada** (o padrão de marca do `avxautomacao`): "instalação sem obras, em média 7 dias
  úteis"; "5 anos de garantia com check-ups anuais inclusos"; "2.500+ dispositivos compatíveis"; "processamento 100%
  local — a casa funciona com ou sem internet".
- **As categorias:** Central de Controle · Iluminação · Elétrica & Acabamentos · Climatização · Cortinas & Persianas ·
  Multimídia · AI Security.
- **Os produtos do site:** AVX-Touchpad (keypads e cenas circadianas), AVX-H&T (temperatura e umidade), AVX-MMWave
  (radar de presença, sem câmera), AVX-IP (multimídia), AVX-Curtain (cortinas), AVX-Socket (tomadas que medem energia)
  e AVX-Pro-Server (a Central de Controle).
- **Controle por voz** compatível com as assistentes de mercado, e integração com as marcas de automação e áudio da
  faixa do site (compatibilidade, sem vínculo oficial).
- **O App AVX**, hoje só como demonstração no site (`app.html`): uma casa simulada com ambientes, cenas ("Bom dia",
  "Cinema", "Dormir", "Ausente"…) e a lista do que a casa fez sozinha ("A casa agiu").
- **O simulador de projeto** (`catalogo.html`): o visitante cria ambientes, escolhe dispositivos e pede a proposta.
- **A entrada de clientes:** o formulário do site, que passa pelo workflow 41 do RXSync e avisa a equipe (recurso
  compartilhado; fica como está).

## O que o produto acrescenta (a visão do Jean, DEC-004)

1. **O mordomo.** Uma IA que conversa com o morador e age sobre a casa: entende pedidos ("estou chegando", "prepara a
   sala para um filme"), conta o que a casa fez e sugere ajustes. Fica em cima do **Home Assistant**, que fala com os
   aparelhos.
2. **O gêmeo digital 3D.** A casa desenhada em 3D: cada ambiente, cada luz, cortina e sensor no lugar certo, mostrando
   o estado de agora e aceitando comandos.
3. **Local-first.** Uma central em cada casa (um Raspberry) com o Home Assistant e um **Postgres local** (ADR 0002 do
   `saas-standards`). Sem internet, a casa continua funcionando.
4. **A frota.** A AVX cuida de muitas centrais, cada uma numa casa. Precisa saber se estão saudáveis, atualizar e dar
   suporte, sem ver a vida de quem mora ali. O acesso remoto vira ADR no `saas-standards`.

## Para quem é

O morador de imóvel de alto padrão, no Sul do Brasil, que quer uma casa que resolve sozinha sem virar um painel de
controle. O portfólio do site é de apartamentos e coberturas no litoral de Santa Catarina e em Curitiba. Quem compra e
quem usa ainda estão em aberto (Q-001 a Q-004).

## O que o produto nunca faz (proposta)

A primeira linha vem da promessa do site; as outras são as sugestões das questões, até o Jean responder:

- **nunca** deixa a casa parada sem internet ("processamento 100% local — a casa funciona com ou sem internet");
- **nunca** manda imagem, voz ou rotina da casa para fora sem um consentimento específico (Q-030);
- **nunca** abre porta, fechadura ou alarme sem confirmação (Q-010);
- **nunca** usa o WhatsApp no site; no produto, só se o Jean decidir (Q-011).

## Como a Fase 1 anda

O plano está na Issue "Fase 1 — índice" (#1): a estrutura deste repositório → esta visão, com as respostas do Jean às
questões → o fluxograma completo em [`docs/fluxo/`](../fluxo/LEIA-ME.md) → a aprovação do Jean. Só depois vêm a
pesquisa de design, o Figma e o código.

## Questões abertas para o Jean

Todas estão em [questoes-abertas.md](../questoes-abertas.md), com uma sugestão cada:

- **Quem é o cliente:** Q-001 a Q-004.
- **O que a casa tem:** Q-005 a Q-009.
- **O que o mordomo faz:** Q-010 a Q-014.
- **O que roda na casa e o que roda na nuvem:** Q-015 a Q-019.
- **Como a AVX cuida da frota:** Q-020 a Q-023.
- **Preço e modelo de venda:** Q-024 a Q-028.
- **LGPD:** Q-029 a Q-035.
- **O método do fluxo:** Q-036 (a meta de toques).
