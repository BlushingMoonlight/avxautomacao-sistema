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
  EST --> HIS[Histórico<br/>até o disco encher]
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
| **Central** | O Raspberry Pi 5 com o Home Assistant e o Postgres local (DEC-006, DEC-009) | Na instalação | Nas atualizações, para todas de uma vez (DEC-010, DEC-133) |
| **Ambiente** | Cada cômodo ou área da casa | O instalador monta, a partir do projeto (DEC-030) | Depois da entrega, o titular cria e muda (a equipe da AVX, a pedido dele) (DEC-034) |
| **Aparelho** | Cada aparelho do catálogo fechado, num ambiente e numa categoria (DEC-006) | O instalador liga à Central | Aparelho do cliente, sem garantia; do catálogo comprado depois, numa visita (DEC-049) |
| **Estado** | Como cada aparelho está agora (ligado, aberto, temperatura) | O próprio aparelho informa | A cada comando ou mudança |
| **Histórico** | Os estados de antes, a presença, o que o mordomo fez, o consumo | A Central grava | Guardado até o disco encher; aí a Central apaga sozinha o mais antigo; o titular apaga antes (DEC-037, DEC-047) |
| **Cena** | Vários estados que se ligam de uma vez | Na entrega (instalador), por pessoa (titular e morador) ou pelo mordomo (DEC-008, DEC-027, DEC-030) | Titular e morador mudam (DEC-027) |
| **Regra** | "Quando acontecer isto, faça aquilo": o que a casa faz sozinha | O titular liga (DEC-008, DEC-019), ou vem da instalação e roda desde a entrega (DEC-046) | Só o titular, que também desliga as da instalação (DEC-027, DEC-046) |
| **Gêmeo** | A casa em 3D, com cada ambiente e aparelho no lugar (DEC-006) | O instalador monta, a partir da planta (DEC-006) | O titular renomeia; a planta e o lugar dos aparelhos, só a equipe da AVX a pedido dele (DEC-048) |
| **Câmera** | A câmera que o cliente já tinha (a AVX não instala) (DEC-006) | O cliente | Sem vídeo ao vivo; foto na hora, a pedido (DEC-035) |

## 2. Os aparelhos, por categoria

Os aparelhos vêm do **catálogo fechado**, escolhidos e testados pela AVX, pela **rede Wi-Fi da casa**, direto no Home Assistant e sem a nuvem do fabricante (Tasmota, ESPHome ou eWeLink no modo
LAN), sem rádio e sem gateway (DEC-006, DEC-181).
A lista abaixo são os **exemplos do catálogo do site** (`catalogo.html` do `avxautomacao`), nas categorias do site. O
que cada um faz é a descrição do catálogo, não uma decisão do produto; a lista fechada do produto entra quando o
catálogo for revisto.

| Categoria | Exemplos do catálogo do site | O que fazem (pela descrição do catálogo) |
| --- | --- | --- |
| Central de Controle | AVX-Pro-Server | A Central (DEC-006) |
| Iluminação | AVX-Touchpad 1 a 4, AVX-Dimmer, AVX-RGBW, AVX-Plus-1 e 2, AVX-Pro-4 | Teclas, intensidade da luz, módulos de 1 a 4 canais |
| Elétrica & Acabamentos | AVX-Socket 1 a 3, AVX-Socket & Touch 1 e 2, tomadas USB, ponto de rede, ponto de TV, acabamentos | Tomadas que medem energia; os outros são pontos e acabamentos, sem automação |
| Climatização | AVX-H&T, AVX-RM | Temperatura e umidade; o ar-condicionado e a TV por infravermelho |
| Cortinas & Persianas | AVX-Curtain, AVX-2PM | Motor de cortina; motores de persiana que já existem |
| Multimídia | AVX-IP | Som e home theater |
| AI Security | AVX-MMWave, AVX-Motion, AVX-Door Window, AVX-Smoke, AVX-GasGLP, AVX-Flood, AVX-Siren | Presença (sem identificar ninguém, DEC-012), movimento, abertura de porta e janela, fumaça, gás, inundação, sirene |

Fora do catálogo do site, mas no produto:

- **Fechaduras:** a biometria fica na fechadura, e a casa só recebe "abriu" ou "não abriu" (DEC-014). Porta,
  fechadura e alarme **sempre com confirmação** e nunca pelo WhatsApp (DEC-008, DEC-018, DEC-027).
- **Câmeras do cliente:** seção 6.
- **Aparelhos que o cliente já tem:** entram como aparelho do cliente, se o Home Assistant os aceitar, sem garantia da
  AVX; os do catálogo comprados depois da entrega, por um instalador credenciado, com o acesso reaberto pelo
  administrador só para a visita (DEC-049).
- **Os sensores de segurança** (fumaça, gás, inundação, abertura, sirene, alarme disparado): a Central dispara a
  sirene local na hora, sem internet (o titular pode desligar a sirene, DEC-062); avisa todos os moradores adultos
  assim que houver internet, e esse aviso não pode ser desligado; a regra vem pronta e roda desde a entrega (DEC-051).
  O instalador **não testa** esses sensores (só porta, fechadura e alarme, DEC-073), e a casa também não os testa sozinha
  (DEC-075). **Risco:** a sirene ou o aviso podem não funcionar no dia em que precisar, sem ninguém saber.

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
  Pronta --> Apagada: quem pode apaga, na própria cena (DEC-151)
  RodaSozinha --> Pronta: o titular tira o sim
```

- Quem pode comandar aquele ambiente liga a cena pelo interruptor ou keypad, que **sempre** funcionam (DEC-007); pelo
  App AVX, pelas assistentes de mercado e pelo mordomo, como cada um permite (o mordomo e as assistentes param sem
  internet, DEC-015).
- Uma cena **só roda sozinha** (num horário ou numa situação) com o **sim do titular** (DEC-019); quem liga essa regra
  é só o titular (DEC-027).
- Toda ação do mordomo se desfaz em **1 toque** (DEC-008).
- O morador com limites liga as cenas dos ambientes liberados e não cria cenas (DEC-026).
- **Uma cena pode trancar a fechadura ou armar o alarme** (DEC-094), só nas cenas do titular e do morador adulto, e
  pede o sim antes dessa parte: no App AVX e pelo mordomo, 1 toque ou 1 frase a mais; no keypad e pelas assistentes de
  mercado, a cena liga o resto e deixa a porta e o alarme como estão, com um aviso no App AVX para confirmar. Nunca pelo
  WhatsApp (DEC-018).

## 4. As regras (o que a casa faz sozinha)

Uma regra tem três partes: **quando** (o que dispara), **se** (a condição, opcional) e **faça** (a cena ou o comando).
Quem liga é **só o titular** (DEC-008, DEC-027); as da instalação já vêm ligadas, e ele desliga as que não quiser
(DEC-046). O morador lê (DEC-034); o morador com limites não lê (DEC-034).

- Exemplos que o site já promete: "a luz que segue o sol" (cenas circadianas), "o conforto que antecipa" (clima pelos
  sensores), as cortinas que se movem com o sol, "no horário certo".
- Os "quando" que a casa entende (DEC-045): horário; nascer e pôr do sol; presença ou ausência num ambiente; o valor
  de um sensor; o estado de outro aparelho; a casa vazia; e a localização do celular (chegar e sair), com o
  consentimento (DEC-039).
- **A regra de chegar e sair** tem um consentimento próprio (DEC-059), de **cada pessoa cujo celular ela usa**, pedido a
  ela; sem ele, a regra ignora o celular daquela pessoa e segue com os outros (DEC-064). Ela usa o acesso de fora: **sem a mensalidade, ela não funciona** (DEC-060). A pessoa vê isso na própria regra, no App AVX: sem
  mensalidade, a regra fica parada, com o motivo escrito ("precisa da mensalidade") e, para o titular, o caminho para
  assinar. As outras regras funcionam sem mensalidade.
- As automações montadas na instalação (como as do site) **rodam sozinhas desde a entrega** (DEC-046). A cena criada
  pelo mordomo continua precisando do sim do titular (DEC-019).
- Porta, fechadura e alarme **nunca** mudam sozinhos por regra sem confirmação de uma pessoa (DEC-008). Quando a casa
  fica vazia com a porta destrancada ou o alarme desarmado, ela **avisa** o titular e os moradores adultos, e a pessoa
  tranca ou arma a 2 toques, com confirmação (DEC-095). A exceção é a
  dos sensores de segurança: a sirene dispara sozinha (DEC-051), e o titular pode desligá-la (DEC-062; risco: ninguém
  ouve o alerta dentro de casa numa emergência); armar e desarmar o alarme continuam com confirmação.

## 5. O gêmeo

- Cada caso é um caso, **com prioridade para a planta** (DEC-006); a **equipe da AVX** monta o gêmeo pela planta antes
  da instalação, e o instalador põe cada aparelho no lugar, em Ajustes › Montar a casa (DEC-115, DEC-116).
- É **uma tela à parte**, a 1 toque do início (que é a lista dos ambientes, DEC-068); mostra os ambientes, os
  aparelhos no lugar e o estado de agora, e tocar num ambiente abre o ambiente.
- Quem vê: o titular e o morador, a casa toda; o morador com limites, só os ambientes liberados (DEC-034); o instalador,
  a casa em instalação (DEC-030).
- O titular renomeia ambientes e aparelhos; a planta e o lugar dos aparelhos mudam só com a equipe da AVX, a pedido
  dele, e atualizam o projeto da casa (DEC-048).
- Vai junto no **projeto da casa** guardado pela AVX (DEC-017).

## 6. As câmeras

- A AVX não projeta nem instala câmera; o produto se integra às do cliente (DEC-006).
- **Sem vídeo ao vivo** no produto. Quando um morador pergunta sobre uma câmera, o mordomo **tira uma foto na hora**,
  a OpenAI analisa. Pelo App AVX, a foto **não é guardada** (DEC-035); **pelo WhatsApp, a imagem vai na conversa e
  fica guardada na Evolution** (DEC-052; risco registrado: imagem de dentro da casa guardada fora dela). Isso entra no
  consentimento do mordomo (DEC-039).
- O morador com limites pede foto só das câmeras dos ambientes liberados (DEC-052).

## 7. A vida da casa

```mermaid
stateDiagram-v2
  [*] --> Vendida: venda (venda.md)
  Vendida --> EmInstalacao: a casa passa ao instalador (DEC-030)
  EmInstalacao --> Entregue: o titular entra pelo celular (DEC-024, DEC-111)
  EmInstalacao --> InstaladaSemTitular: pronta, sem o morador final (DEC-114)
  InstaladaSemTitular --> Entregue: o morador final informado, o código do administrador (DEC-114)
  Entregue --> Entregue: uso, cenas, regras, atualizações
  Entregue --> Reinstalada: o SSD morre (DEC-017)
  Reinstalada --> Entregue: volta como foi entregue
  Entregue --> Zerada: entregar a casa (DEC-038)
  Zerada --> Entregue: chave nova e projeto recarregado, novo titular (DEC-050)
```

| Momento | O que acontece |
| --- | --- |
| **Em instalação** | A Central chega preparada pela AVX (DEC-110). O instalador monta ambientes, aparelhos e cenas de entrega, põe os aparelhos no gêmeo (montado pela equipe da AVX, DEC-115), testa porta, fechadura e alarme e vê os sinais técnicos daquela Central (DEC-030, DEC-034). A AVX guarda o projeto da casa (DEC-017) |
| **Instalada, sem titular** | Só na incorporadora, quando a unidade fica pronta sem o morador final informado: a Central instalada e testada, só com os sinais técnicos; o acesso do instalador fecha ao fim da instalação (DEC-114) |
| **Entregue** | Só o titular e os moradores usam (DEC-005). O acesso do instalador fecha (DEC-030), e a tela "Montar a casa" some (DEC-116). O termo de entrega, assinado pelo gov.br, começa a garantia (DEC-112), e o projeto da casa vai à AVX pelo túnel (DEC-113) |
| **Sem internet** | A casa funciona inteira; param só o mordomo e o acesso de fora (o do morador e o da AVX) (DEC-004, DEC-015). Assim, seguem os interruptores, os keypads, as cenas, as regras e o App AVX dentro de casa |
| **O disco enche** | A Central apaga sozinha o histórico mais antigo (DEC-047); o titular perde o antigo sem escolher, e os Termos dizem isso |
| **O SSD morre** | A AVX reinstala a casa como foi entregue, a partir do projeto da casa; o que a família criou depois e o histórico se perdem, e os Termos dizem isso (DEC-017) |
| **Entregar a casa** | Reset total: apaga tudo da Central, inclusive as cenas de entrega; o projeto da casa continua na AVX (DEC-038), e a Central fica pronta para o novo dono (DEC-012). Ela entra de novo no túnel com uma chave nova, a AVX recarrega o projeto da casa e o novo titular entra como numa entrega; se a casa mudou, vai um instalador (DEC-050) |

## 8. Os toques para o que é de todo dia

A meta é a do Toada: o que é de todo dia a **1 ou 2 toques** (ou frases); o resto, a até 3 (DEC-013). Na casa, o de
todo dia é ligar uma cena, acender ou apagar uma luz, mudar o clima e abrir ou fechar uma cortina. Pela regra do
[LEIA-ME.md](LEIA-ME.md), a confirmação conta como toque ou frase.

| Ação | Interruptor ou keypad | Voz | App AVX (a partir do início) |
| --- | --- | --- | --- |
| Ligar uma cena (todo dia) | 1 aperto | 1 frase (mordomo ou assistente de mercado, DEC-007) | 1 (favorita) ou 2 ([arvore.md](arvore.md)) |
| Acender ou apagar uma luz (todo dia) | 1 aperto, onde houver tecla | 1 frase (mordomo) | 2 |
| Mudar o clima (todo dia) | Depende do projeto | 1 frase (mordomo) | 2 para 1 grau |
| Abrir ou fechar uma cortina (todo dia) | Depende do projeto | 1 frase (mordomo) | 2 |
| Trancar ou destrancar a porta (o resto: até 3) | — | 2 frases (o pedido e a confirmação), nunca pelo WhatsApp (DEC-008, DEC-018) | 3, com a confirmação |
| Armar o alarme (o resto: até 3) | — | 2 frases, nunca pelo WhatsApp | 3, com a confirmação, na própria Segurança (DEC-096) |

A conta no App AVX é a da [árvore](arvore.md) (DEC-066 a DEC-071).

## Questões abertas para o Jean

As Q-073 a Q-080 viraram as DEC-045 a DEC-052; a Q-089, a DEC-062; a Q-091, a DEC-064; a Q-103, a DEC-075. Nenhuma
em aberto.
