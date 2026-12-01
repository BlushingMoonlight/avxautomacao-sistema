# A casa: ambientes, aparelhos, cenas, regras e o gêmeo

O terceiro documento do fluxograma (etapa 3 da Fase 1, Issue #1). Diz **como a casa é montada no produto**: de que
partes ela é feita, como essas partes se ligam, de onde cada uma nasce, o que muda com o tempo e o que acontece sem
internet, quando o disco falha e no "entregar a casa". Os nomes são os do [dados.md](dados.md); os papéis, os de
[pessoas.md](pessoas.md). Sem visual (regra de [LEIA-ME.md](LEIA-ME.md)). Para o Jean aprovar e para as sessões do
Claude seguirem.

## 1. As partes da casa

```mermaid
flowchart TD
  CEN[Central<br/>Home Assistant e Postgres] --> AMB[Ambientes]
  AMB --> APA[Aparelhos<br/>catálogo fechado]
  APA --> EST[Estado de agora]
  EST --> HIS[Histórico<br/>para sempre]
  CENA[Cenas] -- ligam vários estados --> EST
  REG[Regras] -- quando algo acontece --> CENA
  REG -- quando algo acontece --> APA
  GEM[Gêmeo 3D] -- mostra --> AMB
  GEM -- mostra --> EST
  CAM[Câmeras do cliente] -. foto na hora, a pedido .-> MOR[Mordomo]
  MOR -- comanda --> APA
  MOR -- cria --> CENA
```

| Parte | O que é | Nasce | Muda |
| --- | --- | --- | --- |
| **Central** | O Raspberry Pi 5 com o Home Assistant e o Postgres local (DEC-006, DEC-009) | Na instalação | Nas atualizações em ondas (DEC-010) |
| **Ambiente** | Cada cômodo ou área da casa | O instalador monta, a partir do projeto (DEC-030) | Depois da entrega, o titular cria e muda (a equipe da AVX, a pedido dele) (DEC-034) |
| **Aparelho** | Cada aparelho do catálogo fechado, num ambiente e numa categoria (DEC-006) | O instalador liga à Central | Aparelho do cliente que não é do catálogo: Q-077 |
| **Estado** | Como cada aparelho está agora (ligado, aberto, temperatura) | O próprio aparelho informa | A cada comando ou mudança |
| **Histórico** | Os estados de antes, a presença, o que o mordomo fez, o consumo | A Central grava | Guardado para sempre; o titular apaga (DEC-037) |
| **Cena** | Vários estados que se ligam de uma vez | Na entrega (instalador), por pessoa (titular e morador) ou pelo mordomo (DEC-008, DEC-027, DEC-030) | Titular e morador mudam (DEC-027) |
| **Regra** | "Quando acontecer isto, faça aquilo": o que a casa faz sozinha | O titular liga (DEC-008, DEC-019) | Só o titular (DEC-027) |
| **Gêmeo** | A casa em 3D, com cada ambiente e aparelho no lugar (DEC-006) | O instalador monta, a partir da planta (DEC-006) | Quem pode mexer nele: Q-076 |
| **Câmera** | A câmera que o cliente já tinha (a AVX não instala) (DEC-006) | O cliente | Sem vídeo ao vivo; foto na hora, a pedido (DEC-035) |

## 2. Os aparelhos, por categoria

As categorias são as do site, nesta ordem. Os aparelhos vêm do **catálogo fechado**, escolhidos e testados pela AVX,
de preferência **Zigbee e Matter** (DEC-006).

| Categoria | Aparelhos do site | O que a casa lê | O que a casa comanda |
| --- | --- | --- | --- |
| Central de Controle | AVX-Pro-Server (a Central) | Os sinais técnicos (DEC-010) | — |
| Iluminação | AVX-Touchpad (keypads, cenas) | Ligado, intensidade | Ligar, desligar, intensidade, cenas |
| Elétrica & Acabamentos | AVX-Socket (tomadas que medem energia) | Ligado, consumo | Ligar, desligar |
| Climatização | AVX-H&T (temperatura e umidade) | Temperatura, umidade | O ar-condicionado e o aquecimento do projeto |
| Cortinas & Persianas | AVX-Curtain | Aberta, fechada, posição | Abrir, fechar, posição |
| Multimídia | AVX-IP | Tocando, volume | Tocar, parar, volume, a fonte do som |
| AI Security | AVX-MMWave (radar de presença), fechaduras, alarme | Presença por ambiente (sem identificar ninguém, DEC-012); "abriu" ou "não abriu" (DEC-014); o alarme | A fechadura e o alarme, **sempre com confirmação** e nunca pelo WhatsApp (DEC-008, DEC-018, DEC-027) |

A biometria das fechaduras fica na fechadura; a casa só recebe "abriu" ou "não abriu" (DEC-014).

## 3. As cenas

```mermaid
stateDiagram-v2
  [*] --> DeEntrega: o instalador monta (DEC-030)
  [*] --> DePessoa: o titular ou o morador cria (DEC-027)
  [*] --> CriadaPeloMordomo: o mordomo cria da rotina e avisa (DEC-008)
  CriadaPeloMordomo --> Pronta: fica pronta para usar
  Pronta --> RodaSozinha: o titular dá o sim (DEC-019)
  DeEntrega --> Pronta
  DePessoa --> Pronta
  Pronta --> Apagada: quem pode desfaz
  RodaSozinha --> Pronta: o titular tira o sim
```

- Uma cena **sempre** pode ser ligada por quem pode comandar aquele ambiente: pelo interruptor ou keypad, pelo App AVX,
  pelas assistentes de mercado ou pelo mordomo (DEC-007).
- Uma cena **só roda sozinha** (num horário ou numa situação) com o **sim do titular** (DEC-019); quem liga essa regra
  é só o titular (DEC-027).
- Toda ação do mordomo se desfaz em **1 toque** (DEC-008).
- O morador com limites liga as cenas dos ambientes liberados e não cria cenas (DEC-026).

## 4. As regras (o que a casa faz sozinha)

Uma regra tem três partes: **quando** (o que dispara), **se** (a condição, opcional) e **faça** (a cena ou o comando).
Quem liga é **só o titular** (DEC-008, DEC-027); o morador lê (DEC-034); o morador com limites não lê (DEC-034).

- Exemplos que o site já promete: "a luz que segue o sol" (cenas circadianas), "o conforto que antecipa" (clima pelos
  sensores), as cortinas que se movem com o sol, "no horário certo".
- Os tipos de "quando" que a casa entende: Q-073.
- Se as automações montadas na instalação (como as do site) já rodam desde a entrega: Q-074.
- Porta, fechadura e alarme **nunca** mudam sozinhos por regra sem confirmação de uma pessoa (DEC-008).

## 5. O gêmeo

- Nasce **da planta**, montado pelo instalador; cada caso é um caso (DEC-006).
- Mostra os ambientes, os aparelhos no lugar e o estado de agora, e aceita comandos.
- Quem vê: o titular e o morador, a casa toda; o morador com limites, só os ambientes liberados (DEC-034); o instalador,
  a casa em instalação (DEC-030).
- Vai junto no **projeto da casa** guardado pela AVX (DEC-017).

## 6. As câmeras

- A AVX não projeta nem instala câmera; o produto se integra às do cliente (DEC-006).
- **Sem vídeo ao vivo** no produto. Quando um morador pergunta sobre uma câmera, o mordomo **tira uma foto na hora**,
  a OpenAI analisa e a foto **não é guardada** (DEC-035). Isso entra no consentimento do mordomo (DEC-039).

## 7. A vida da casa

```mermaid
stateDiagram-v2
  [*] --> Vendida: venda (venda.md)
  Vendida --> EmInstalacao: a casa passa ao instalador (DEC-030)
  EmInstalacao --> Entregue: o titular entra pelo celular (DEC-024)
  Entregue --> Entregue: uso, cenas, regras, atualizações em ondas
  Entregue --> Reinstalada: o SSD morre (DEC-017)
  Reinstalada --> Entregue: volta como foi entregue
  Entregue --> Zerada: entregar a casa (DEC-038)
  Zerada --> EmInstalacao: o novo dono (a partir do projeto da casa)
```

| Momento | O que acontece |
| --- | --- |
| **Em instalação** | O instalador monta ambientes, aparelhos, cenas de entrega e o gêmeo, testa porta, fechadura e alarme e vê os sinais técnicos daquela Central (DEC-030, DEC-034). A AVX guarda o projeto da casa (DEC-017) |
| **Entregue** | Só o titular e os moradores usam (DEC-005). O acesso do instalador fecha (DEC-030) |
| **Sem internet** | A casa funciona inteira: interruptores, keypads, cenas, regras e o App AVX dentro de casa. Param só o mordomo e o acesso de fora (o do morador e o da AVX) (DEC-015) |
| **O disco enche** | O histórico é guardado para sempre (DEC-037); o que a casa faz quando o disco enche é a Q-075 |
| **O SSD morre** | A AVX reinstala a casa como foi entregue, a partir do projeto da casa; o que a família criou depois e o histórico se perdem, e os Termos dizem isso (DEC-017) |
| **Entregar a casa** | Reset total: apaga tudo da Central, inclusive as cenas de entrega; o projeto da casa continua na AVX (DEC-038). Como o novo dono recebe a casa fica para o `instalacao.md` |

## 8. Os toques para o que é de todo dia

A meta é a do Toada: o que é de todo dia a **1 ou 2 toques** (ou frases); o resto, a até 3 (DEC-013). Na casa, o de
todo dia é ligar uma cena, acender ou apagar uma luz, mudar o clima e abrir ou fechar uma cortina.

| Ação de todo dia | Interruptor ou keypad | Voz (mordomo ou assistente) | App AVX (a partir do início) |
| --- | --- | --- | --- |
| Ligar uma cena | 1 aperto | 1 frase | Depende da árvore (`arvore.md`) |
| Acender ou apagar uma luz | 1 aperto | 1 frase | Depende da árvore |
| Abrir ou fechar a porta | — | 1 frase + 1 confirmação, nunca pelo WhatsApp | Depende da árvore, com confirmação |

A conta no App AVX entra quando a árvore for escrita.

## Questões abertas para o Jean

Também em [questoes-abertas.md](../questoes-abertas.md), com uma sugestão cada:

- **Q-073** Os tipos de "quando" de uma regra.
- **Q-074** Se as automações montadas na instalação já rodam desde a entrega.
- **Q-075** O que a casa faz quando o disco enche.
- **Q-076** Quem pode mexer no gêmeo depois da entrega.
- **Q-077** Os aparelhos que o cliente já tem e não são do catálogo.
