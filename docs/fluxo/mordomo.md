# O mordomo: o que sabe, o que faz, quando fala e o que nunca faz

O quinto documento do fluxograma (etapa 3 da Fase 1, Issue #1). Descreve o mordomo, a IA do produto:

- quem fala com ele e por onde;
- o que ele sabe e o que faz, pedido ou sozinho;
- quando fala sem ser chamado;
- o que ele nunca faz;
- o que acontece quando ele erra ou cai;
- quantas frases cada pedido leva.

Não diz **como** ele aparece no App AVX (regra de [LEIA-ME.md](LEIA-ME.md)). Os papéis são os de
[pessoas.md](pessoas.md), os nomes são os de [dados.md](dados.md) (seção 5, o mordomo), a casa é a de
[casa.md](casa.md) e as telas são as de [arvore.md](arvore.md). Para o Jean aprovar e para as sessões do Claude
seguirem.

**Decidido em 02/12/2026** (DEC-080 a DEC-091, respostas às Q-106 a Q-117).

## 1. Quem é o mordomo

- É **"a casa"**, sem nome. Os moradores podem dar um nome e trocar quando quiserem, em Ajustes › Nome do mordomo
  (DEC-008, `nome_mordomo`).
- A inteligência é a **OpenAI**, por API, na nuvem (DEC-009). A voz vira texto lá (DEC-020).
- Com o pedido, vai o **contexto completo**, inclusive nomes e histórico (DEC-035), **só de quem consentiu**: quem não
  deu o consentimento do mordomo, a criança e os hóspedes ficam fora, no máximo como "um morador" (DEC-166). Só vai o
  que está na lista fechada
  do que sai da casa ([dados.md](dados.md), seção 9; DEC-015).
- Ele precisa de três coisas:
  - **internet**: sem ela, param só ele e o acesso de fora (DEC-015);
  - a **mensalidade**, que libera o mordomo na nuvem (DEC-011);
  - o **consentimento** de cada pessoa para o mordomo na nuvem (DEC-039).
- Sem qualquer uma dessas três coisas, **a casa funciona inteira** e o mordomo fica parado: para todos, sem internet ou
  sem a mensalidade; só para a pessoa que não consentiu, sem o consentimento dela.
- **Cuida só da casa** (DEC-084): responde o que serve à casa, inclusive o tempo lá fora (para as cortinas e o clima).
  Para o resto (uma receita, uma conta, uma notícia), diz em uma frase que cuida só da casa.

### O jeito de falar (DEC-080)

- Trata por **"você"**, em **frases curtas**, em **português do Brasil** e **sem gíria**.
- Primeiro diz **o que fez ou vai fazer**; só depois, o porquê.
- **Nunca promete** o que a casa não faz, e diz **"não sei"** quando não sabe.
- O **mesmo jeito** no App AVX e no WhatsApp.

## 2. Quem fala com ele, e por onde

| Quem | No App AVX (texto e voz) | Pelo WhatsApp | O que ele mostra e comanda |
| --- | --- | --- | --- |
| **Titular** | sim | sim, com o consentimento do WhatsApp (DEC-039) | A casa toda |
| **Morador** (adulto) | sim | sim, com o consentimento do WhatsApp | A casa toda; nos registros de "A casa agiu", não mostra quem pediu (DEC-044) |
| **Morador com limites** | sim, só no App AVX (DEC-026) | não | Só os ambientes liberados (DEC-026, DEC-034); as fotos, só das câmeras desses ambientes (DEC-052) |
| **Número desconhecido** | — | recebe uma resposta neutra, sem nada da casa, e o titular é avisado (DEC-028) | Nada |
| Instalador, venda, suporte e administrador da AVX | não | não | Nada: o mordomo é dos moradores |

- **No App AVX**, ele está a **1 toque de qualquer tela** (tela M, DEC-066). Quando a conversa é aberta de uma tela,
  ele sabe de onde a pessoa veio: "apaga aqui", dito no ambiente Sala, vale para a Sala.
- **Pelo WhatsApp**, ele atende pela **Evolution da AVX** (DEC-018, DEC-053). Lá, ele **não tranca nem destranca a porta e não mexe no
  alarme** (DEC-018).
- **As assistentes de mercado** comandam as cenas (DEC-007), mas **não são o mordomo**: não passam pela OpenAI nem
  pela conversa.
- Cada pessoa vê **só a própria conversa** (DEC-034).

## 3. O que ele sabe

Para responder, o mordomo lê na Central só o que **a pessoa que pediu** pode ver ([dados.md](dados.md); DEC-034):

- **a casa:** os ambientes, os aparelhos e o estado de agora, as cenas e as regras, menos as regras para o morador com
  limites, que não as lê (DEC-034);
- **a conversa da própria pessoa:** os pedidos e as respostas (`pedido_texto`, `resposta`), guardados como o histórico
  (DEC-037, DEC-047), até ela apagar: no fim da conversa, "apagar a conversa", com confirmação, a 3 toques; só a
  própria pessoa apaga a dela (DEC-169); quando o titular apaga o histórico da casa, as conversas de todos saem junto
  (DEC-037);
- **o que a casa fez:** "A casa agiu" (`acao_mordomo`), para explicar o porquê de uma ação;
- **de onde a pessoa veio:** a tela em que a conversa foi aberta;
- **as pessoas da casa:** os nomes e os papéis, para respostas pessoais (DEC-035), só de quem deu o consentimento do
  mordomo (DEC-166);
- **a rotina:** o uso das cenas e dos aparelhos ao longo dos dias, para criar cenas sozinho (DEC-008);
- **o que a pessoa contou de si** ("gosto da sala a 23 graus"): a lista dela (`lembranca`), na Central (DEC-087).

**O que vai à OpenAI** (DEC-166): a Central monta o contexto só com os nomes, o histórico e a `lembranca` de quem deu
o consentimento do mordomo. Quem não deu aparece, no máximo, como "um morador" ("um morador acendeu a sala às 19h"),
sem nome nem histórico. A **criança** (o morador com limites menor de idade) nunca vai pelo nome, nem com o
consentimento dado pelo responsável (DEC-167); os **hóspedes**, que o produto não identifica (DEC-012), aparecem só como
presença ("tem alguém na sala"). Quando a **própria criança** pede (com o consentimento dado pelo responsável), o
pedido dela vai como o de "um morador", sem o nome, o histórico nem a `lembranca` dela, e a resposta volta só para ela
(DEC-173). Sem pai nem mãe morando na casa para dar o consentimento, o mordomo não atende a criança (DEC-173).

Ele **não sabe** o que a pessoa não pode ver. O morador com limites não ouve dele nada de um ambiente que não foi
liberado, nem as regras, nem "A casa agiu" (DEC-034).

### O que ele lembra de cada pessoa (DEC-087)

```mermaid
flowchart TD
  P[A pessoa conta algo de si<br/>gosto da sala a 23 graus] --> G[O mordomo guarda na lista dela<br/>lembranca, na Central]
  G --> U[Usa nos próximos pedidos<br/>a lista vai à OpenAI no contexto]
  G --> J[Ajustes › O que o mordomo lembra<br/>a pessoa vê, corrige e apaga]
  G --> L{Morador com limites?}
  L -- sim --> T[Ele vê a dele<br/>só o titular corrige e apaga<br/>em Ajustes › Pessoas › a pessoa]
```

- A lista é **de cada pessoa** e fica **na Central**. Ninguém vê a lista de outro, menos o titular, que cuida da do
  morador com limites (por analogia com a DEC-072).
- Ela vai à OpenAI **dentro do contexto** de cada pedido (DEC-035; [dados.md](dados.md), seção 9).
- Ver a lista é a **tela J10** ([arvore.md](arvore.md)): Ajustes › O que o mordomo lembra, a 2 toques; apagar um item,
  a 3.
- Quando a pessoa **sai da casa**, a lista dela é apagada junto; no "entregar a casa", sai com tudo da Central. Se ela
  retira o consentimento do mordomo na nuvem, a lista fica parada na Central, sem ir à OpenAI, e ela pode apagar
  (DEC-090).

## 4. O que ele faz quando alguém pede

```mermaid
flowchart TD
  P[A pessoa pede<br/>texto ou voz, App AVX ou WhatsApp] --> C{Consentimento,<br/>mensalidade e internet?}
  C -- falta algum --> X[Diz o que falta<br/>e oferece as cenas mais próximas]
  C -- sim --> E[Entende o pedido<br/>OpenAI, com o contexto]
  E --> Q{A pessoa pode<br/>fazer isso?}
  Q -- não --> N[Diz que não pode<br/>sem detalhes da casa]
  Q -- sim --> S{Porta, fechadura<br/>ou alarme?}
  S -- sim, pelo WhatsApp --> W[Diz que só pelo App AVX<br/>e não faz]
  S -- sim, pelo App AVX --> K[Repete o que vai fazer<br/>e pede o sim]
  K -- sim --> A
  K -- não ou silêncio --> Z[Não faz nada]
  S -- não --> A[Faz]
  A --> R[Grava em A casa agiu<br/>com a hora e o porquê]
  R --> F[Responde o que fez<br/>desfazer em 1 toque]
```

| O que a pessoa pede | Quem pode | Por onde | Frases (ou mensagens) | Notas |
| --- | --- | --- | --- | --- |
| Ligar uma cena | Quem comanda o ambiente | App AVX e WhatsApp | 1 | Todo dia (DEC-013) |
| Acender, apagar, abrir, fechar ou ajustar um aparelho | Quem comanda o ambiente | App AVX e WhatsApp | 1 | O clima, para qualquer número em 1 frase ([arvore.md](arvore.md)) |
| Perguntar como está a casa ("ficou alguma luz acesa?") | Quem vê o ambiente | App AVX e WhatsApp | 1 | Só o que a pessoa pode ver |
| Perguntar por que a casa fez algo | Titular e morador (DEC-044) | App AVX e WhatsApp | 1 | Lê "A casa agiu"; para o morador, sem quem pediu |
| Desfazer o que ele fez | Titular e morador, que veem "A casa agiu" (DEC-044) | App AVX e WhatsApp; o que mexe em porta, fechadura ou alarme, só no App AVX e com o sim (DEC-018, DEC-027) | 1 | E 1 toque em "A casa agiu" (DEC-008) |
| Pedir a foto de uma câmera | Titular e morador; o morador com limites, só nos ambientes liberados (DEC-052) | App AVX e WhatsApp | 1 | Sem vídeo ao vivo. No App AVX a foto não é guardada; pelo WhatsApp, fica na conversa (DEC-035, DEC-052) |
| Criar ou mudar uma cena | Titular e morador; o morador muda só as das pessoas (DEC-027, DEC-151) | App AVX e WhatsApp | 2 (o pedido e o sim do que ele montou) | O morador com limites não cria (DEC-026) |
| Trancar ou destrancar a porta, armar ou desarmar o alarme (DEC-153) | Titular e morador (DEC-027) | **Só no App AVX** (DEC-018) | 2 (o pedido e o sim) | Sempre com confirmação (DEC-008) |
| Convidar um morador | Titular e morador (DEC-024) | **Só no App AVX** (DEC-081) | 2 (o pedido com o nome, o celular e o papel, e o sim; 3 se o papel faltar) | Pela voz, DEC-071; o titular recebe um aviso (DEC-081) |
| Renomear um ambiente | Titular (DEC-048) | **Só no App AVX** (DEC-081) | 2 (o pedido e o sim) | Pela voz, DEC-071 |
| Ligar, mudar ou desligar uma regra | Só o titular (DEC-027) | **Só no App AVX** (DEC-082) | 2 (o pedido e o sim do que ele montou) | Ele repete a regra (quando, se, faça) em uma frase; ela aparece em Ajustes › Regras |
| Contar algo de si ("gosto da sala a 23 graus") | Titular, morador e morador com limites | App AVX e WhatsApp (o morador com limites, só no App AVX) | 1 | Entra na lista dele (DEC-087) |
| O tempo lá fora ("vai chover amanhã?") | Quem fala com o mordomo | App AVX e WhatsApp | 1 | Serve à casa (DEC-084). A previsão vem de um serviço grátis, que recebe só a cidade da casa (DEC-089); sem internet, ele diz que não sabe o tempo agora |
| Assunto fora da casa (uma receita, uma conta) | — | — | 1 (a resposta de que ele cuida só da casa) | Não responde (DEC-084) |
| O que fica fora do mordomo (seção 7) | — | — | 1 (a resposta com o caminho no App AVX) | Não faz (DEC-086) |

Pelo App AVX, falar com o mordomo é **1 toque** de qualquer tela, mais o pedido ([arvore.md](arvore.md)). Por isso, as
frases acima contam a partir da conversa aberta.

### O convite pela voz (DEC-071)

```mermaid
flowchart TD
  A[Convida a Ana, celular tal,<br/>como morador ou morador com limites] --> B[O mordomo repete o nome, o celular e o papel<br/>e pergunta se confirma]
  B -- sim --> C[O convite sai como em Ajustes › Convidar alguém<br/>DEC-024]
  B -- não --> D[Não convida]
  C --> E[Grava em A casa agiu]
```

São 2 frases, contra 4 toques pelo App AVX (DEC-071). O papel vai no próprio convite, como pelo App AVX
(`pessoa_papel`, [dados.md](dados.md)): se a pessoa não disser, o mordomo pergunta antes de repetir. O convite pelo
mordomo é **só no App AVX**, nunca pelo WhatsApp; **quem pediu confirma** na mesma conversa, e o **titular recebe um
aviso** de todo convite feito pelo mordomo (DEC-081; seção 6).

### O renomear pela voz (DEC-071)

"Chama a sala de Estar" → o mordomo repete o nome antigo e o novo e pergunta se confirma → sim → o nome muda em todo
lugar (App AVX, gêmeo, regras). São 2 frases, contra 4 toques. Só o titular renomeia (DEC-048), e só no App AVX
(DEC-081).

### As regras pela conversa (DEC-082)

"Quando eu sair de casa, desliga o ar" → o mordomo monta a regra (quando: a última pessoa sai; se: o ar ligado; faça:
desligar o ar), **repete em uma frase** e pergunta se liga → sim → a regra fica ligada, aparece em Ajustes › Regras
como as outras e o que ele fez fica em "A casa agiu". São 2 frases. Só o titular, só no App AVX. Mudar ou desligar uma
regra segue o mesmo caminho.

## 5. O que ele faz sozinho

Sozinho, o mordomo **avisa**, **sugere** e **age só nas regras ligadas**: as que o titular ligou (DEC-008) e as
automações da instalação, que já vêm ligadas e o titular desliga se quiser (DEC-046).

| O quê | Como | Quem decide |
| --- | --- | --- |
| **Cria uma cena da rotina** | Vê a rotina, monta a cena e avisa os moradores (`sugestao_cena`). A cena fica pronta para usar, e roda sozinha **só com o sim do titular** (DEC-008, DEC-019) | O titular, pelo aviso no início (I › o aviso › dar o sim, 2 toques) ou em Cenas › Cenas que o mordomo criou |
| **Age numa regra ligada** | Quando o "quando" e o "se" da regra acontecem, faz o "faça" ([casa.md](casa.md), seção 4) e grava em "A casa agiu" | O titular liga; as da instalação já vêm ligadas (DEC-046) |
| **Avisa** | Os avisos da seção 6 | Cada pessoa escolhe quais recebe e por onde (DEC-040), menos o de segurança |

**Com que frequência sugere cenas** (DEC-085): no máximo **uma por semana**, e só quando a mesma rotina se repetir em
**pelo menos 5 dias em 2 semanas**. Uma sugestão **recusada não volta antes de 30 dias**.

**Fora do mordomo:** a **sirene** dos sensores de segurança dispara pela Central, sem internet e sem o mordomo
(DEC-051). O titular pode desligá-la (DEC-062). Ninguém testa os sensores, a sirene nem o aviso (DEC-073, DEC-075).

## 6. Quando ele fala sem ser chamado

| Aviso | Para quem | Pode desligar? |
| --- | --- | --- |
| Alerta dos sensores de segurança | Todos os moradores adultos, assim que houver internet; o morador com limites o vê no App AVX, sem aviso no celular (DEC-069) | **Não** (DEC-051) |
| Cena nova do mordomo para aprovar | O titular, para dar o sim; os moradores, para saber (DEC-008, DEC-019) | Sim (DEC-040) |
| O que o mordomo fez ("A casa agiu") | Titular e morador, quem escolheu; sem quem pediu, para o morador (DEC-044) | Sim (DEC-040) |
| Tentativa de número desconhecido no WhatsApp | O titular (DEC-028) | Sim (DEC-040) |
| Convite feito pelo mordomo | O titular (DEC-081) | Sim (DEC-040) |

- **Por onde:** pela notificação do App AVX e pelo WhatsApp, à escolha de cada pessoa, em Ajustes › Avisos (DEC-040).
- **No início do App AVX:** o aviso que pede ação vem primeiro, um por vez, nesta ordem: segurança, cena nova do
  mordomo, regra parada por falta da mensalidade (DEC-069). A regra parada aparece no início e na própria regra
  (DEC-060); não é um aviso no celular.
- **O horário de silêncio** (DEC-083): das **22h às 7h**, que cada pessoa muda em Ajustes › Avisos. No silêncio, os
  avisos que não são de segurança não vão ao celular e **esperam no início** do App AVX. O de segurança **nunca
  silencia** (DEC-051).

## 7. O que ele nunca faz

- **Pelo WhatsApp, nunca** tranca ou destranca a porta, nem arma ou desarma o alarme (DEC-018, DEC-153).
- **Nunca** mexe em porta, fechadura ou alarme **sem o sim** de quem pediu (DEC-008).
- **Nunca** responde a um número desconhecido com algo da casa (DEC-028).
- **Nunca** mostra ou comanda, para o morador com limites, o que não foi liberado; ele também nunca atende essa pessoa
  pelo WhatsApp nem de fora de casa (DEC-026, DEC-034).
- **Nunca** diz ao morador quem pediu uma ação (DEC-044).
- **Nunca** mostra a conversa de uma pessoa a outra (DEC-034).
- **Nunca** deixa uma cena criada por ele rodar sozinha sem o sim do titular (DEC-019).
- **Nunca** guarda a voz (DEC-012, DEC-020). **Nunca** guarda a foto pedida pelo App AVX (DEC-035).
- **Nunca** mostra vídeo ao vivo (DEC-035).
- **Nunca** manda à nuvem nada fora da lista fechada do que sai da casa (DEC-015).
- **Nunca** desliga o aviso de segurança (DEC-051).
- **Pelo WhatsApp, nunca** convida, renomeia nem mexe em regras (DEC-081, DEC-082).
- **Nunca** responde assuntos fora da casa (DEC-084).
- **Nunca faz** (DEC-086), e diz o caminho no App AVX:
  - o "entregar a casa" (Ajustes › Entregar a casa);
  - tirar um morador e passar a titularidade (Ajustes › Pessoas);
  - dar ou retirar consentimentos (Ajustes › Consentimentos);
  - assinar ou cancelar a mensalidade (Ajustes › Mensalidade);
  - desligar a sirene (Segurança › Sensores de segurança).

  São ações que não voltam atrás ou que a pessoa precisa fazer por si (LGPD).

## 8. Quando ele erra ou cai

| Situação | O que acontece |
| --- | --- |
| **Fez a coisa errada** | Toda ação dele se desfaz em **1 toque**, em "A casa agiu", ou com 1 frase (DEC-008) |
| **Não entendeu** | Pergunta de novo e oferece as cenas mais próximas do pedido (DEC-008) |
| **Sem internet** | A casa segue normal. A tela M diz que o mordomo está sem internet, e o resto do App AVX funciona (DEC-015). Pelo WhatsApp, titular e morador recebem, uma vez por conversa: "a casa está sem conexão agora; os interruptores e o App AVX dentro de casa seguem funcionando" (DEC-088) |
| **A OpenAI fora do ar** | O mesmo que sem internet: a casa segue e ele oferece as cenas mais próximas (DEC-008). Pelo WhatsApp, titular e morador recebem, uma vez por conversa: "não consigo entender pedidos agora; tente em alguns minutos ou use o App AVX" (DEC-088) |
| **Sem a mensalidade** | Ele fica parado; o titular vê o caminho para Ajustes › Mensalidade (J6) |
| **Sem o consentimento da pessoa** | Para aquela pessoa, ele fica parado, e o pedido do consentimento aparece no primeiro uso (DEC-039) |
| **O WhatsApp bloqueado** (a Evolution não é oficial) | Ele segue no App AVX. O risco de bloqueio foi aceito pelo Jean (DEC-018) |

## 9. Os dados que ele usa

Todos estão no dicionário ([dados.md](dados.md), seção 5): `pedido_audio`, `pedido_texto`, `pedido_canal`,
`resposta`, `acao_mordomo`, `confirmacao`, `sugestao_cena`, `tentativa_desconhecida`, `conversa_whatsapp`,
`camera_foto` e `lembranca` (o que ele lembra de cada pessoa, nome novo da DEC-087). O horário de silêncio entra nas
`preferencias_avisos` (seção 3 de lá, DEC-083). O que sai da casa é só o da seção 9 de lá.

### As frases prontas pelo WhatsApp (DEC-088)

As duas frases da seção 8 saem do **n8n da AVX, pela Evolution**, **só aos números de titular e morador** e **uma vez
por conversa**. O número desconhecido segue com a resposta neutra (DEC-028). Como o n8n sabe que a casa caiu é
desenhado no `arquitetura.md`. Para saber quem é titular ou morador sem a Central, o n8n guarda só um **resumo de cada
número** (não o número nem o nome), que a Central manda sempre que a lista de pessoas muda; se o resumo não bate, segue
a resposta neutra (DEC-091).

## Questões abertas para o Jean

Nenhuma. As Q-106 a Q-114 viraram as DEC-080 a DEC-088, e as Q-115 a Q-117, as DEC-089 a DEC-091. A Q-179, do
rascunho jurídico (o contexto de quem não consentiu), virou a DEC-166, e a Q-182, da prancheta (apagar a própria
conversa), a DEC-169. Em aberto:

**Q-188** (mordomo.md, da revisão da conversa com o mordomo em código). O nome de um ambiente pode levar o nome de uma criança (o "Quarto do Theo"), e os nomes dos ambientes vão à OpenAI no contexto da casa (DEC-015). A DEC-173 já tira o nome da criança do pedido dela. Sugestão: no contexto que vai à OpenAI, o nome de uma pessoa que não consentiu (a criança, inclusive) dentro do nome de um ambiente vira "um morador" ("o quarto de um morador"); no App AVX, o nome fica como está.
