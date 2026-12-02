# Jornadas: o dia a dia da casa, passo a passo

O sexto documento do fluxograma (etapa 3 da Fase 1, Issue #1). Conta as situações do dia a dia de uma casa entregue,
passo a passo: quem age, por qual porta de entrada (interruptor ou keypad, App AVX, voz, WhatsApp, a casa sozinha), o
que a casa faz e quantos toques, apertos, frases ou mensagens leva. A venda fica no `venda.md`, a instalação e a entrega
no `instalacao.md`, e o suporte e o "entregar a casa" no `frota.md`.

Não diz **como** nada aparece (regra de [LEIA-ME.md](LEIA-ME.md)). Os papéis são os de [pessoas.md](pessoas.md), os
nomes são os de [dados.md](dados.md), a casa é a de [casa.md](casa.md), as telas e os toques são os de
[arvore.md](arvore.md) e o mordomo é o de [mordomo.md](mordomo.md). A conta segue o [LEIA-ME.md](LEIA-ME.md): a
confirmação conta, e a meta é 1 ou 2 para o que é de todo dia e até 3 para o resto (DEC-013). Para o Jean aprovar e
para as sessões do Claude seguirem.

O que não está decidido vai para as questões, no fim (Q-118 a Q-122), cada uma com a sugestão. Este documento não
trata nada disso como decidido.

## A família de exemplo

Uma cobertura **inventada**, como a do `app.html` do site. Nenhuma pessoa nem casa real.

| Quem | Papel | O que importa aqui |
| --- | --- | --- |
| **Helena** | Titular | Assina a mensalidade; consentiu o mordomo na nuvem, o WhatsApp e a localização |
| **Rafael** | Morador (adulto) | Convidado pela Helena; usa o WhatsApp; consentiu a localização |
| **Lia**, 9 anos | Morador com limites | Liberados: o quarto dela, a sala e a cozinha; só o App AVX, no celular dela (a entrada é pelo celular, DEC-024) |
| **Ana** | Moradora convidada | A irmã do Rafael, que vem morar com eles (jornada 1) |
| **Sônia** | Funcionária da casa | Sem conta nem papel: a casa só percebe presença (DEC-005, DEC-012) |

Ambientes: sala, cozinha, varanda, suíte, corredor, quarto da Lia, escritório e a entrada (com a fechadura e a câmera
do cliente). As cenas de entrega são "Bom dia", "Saindo", "Bom fim de tarde", "Cinema" e "Dormir". Uma regra da instalação baixa as cortinas da sala quando o sol bate na
fachada (DEC-046).

## O mapa das jornadas

```mermaid
flowchart TD
  E[Entrar e configurar<br/>1 e 2] --> D[O dia<br/>3 a 8]
  D --> M[O mordomo e a rotina<br/>9 a 11]
  D --> L[A criança<br/>12]
  D --> R[O que dá errado<br/>13 a 17]
  E --> P[Pessoas e privacidade<br/>18 a 20]
```

| # | Jornada | Quem | Toques ou frases |
| --- | --- | --- | --- |
| 1 | O morador convidado entra pela primeira vez | Rafael convida, Ana entra | 4 toques ou 2 frases (o convite); a entrada da Ana, Q-118 |
| 2 | Os avisos e o horário de silêncio | Rafael | 3 toques |
| 3 | O bom dia | Helena | 1 aperto ou 1 toque |
| 4 | Sair de casa | Rafael | 1 aperto, 1 toque ou 1 frase |
| 5 | Conferir a casa de fora | Helena, pelo WhatsApp | 1 mensagem |
| 6 | Chegar em casa | Rafael | 0 (a regra de chegar) |
| 7 | O cinema e o clima | Helena | 1 toque e 1 frase |
| 8 | Dormir e armar o alarme | Helena | 1 aperto e 4 toques (Q-122), ou 2 frases |
| 9 | O mordomo sugere uma cena | Mordomo e Helena | 2 toques |
| 10 | A casa agiu e não era isso | Rafael | 2 toques ou 1 frase |
| 11 | Uma regra pela conversa e uma preferência guardada | Helena e Rafael | 2 frases e 1 frase |
| 12 | A criança usa a casa | Lia | 1 a 2 toques; o que não pode, 1 frase |
| 13 | O alarme de fumaça | A casa sozinha | 0 |
| 14 | Sem internet | Todos | 0 (a casa segue) |
| 15 | Um número desconhecido no WhatsApp | A casa e a Helena | 0 |
| 16 | A mensalidade acaba | Helena | 3 toques para voltar |
| 17 | Quem está na porta? | Rafael, de fora | 1 frase ou 1 mensagem |
| 18 | A funcionária e os hóspedes | Helena | Q-119 |
| 19 | Ver e apagar o que o mordomo lembra | Rafael | 2 a 3 toques |
| 20 | Um morador sai da casa | Helena | 5 toques (Q-122) |

## 1. O morador convidado entra pela primeira vez

O Rafael convida a irmã, Ana, que vem morar com eles (DEC-024: titular e morador convidam).

```mermaid
sequenceDiagram
  actor R as Rafael
  participant APP as App AVX
  participant C as Central
  actor A as Ana
  R->>APP: Ajustes › Convidar alguém › o celular › enviar
  APP->>C: o convite (pessoa_celular, pessoa_papel, convidado_por)
  C-->>A: o convite chega (como, é a Q-118)
  A->>APP: entra pelo celular, com o código (DEC-024)
  APP-->>A: o primeiro uso: os consentimentos, um por vez, quando ela usar cada coisa (DEC-039)
```

- **Pelo App AVX:** Ajustes › Convidar alguém › o celular › enviar: **4 toques**, uma das três exceções (DEC-071). O
  Rafael convida a Ana como moradora: quem marca alguém como morador com limites é só a titular (DEC-034).
- **Pelo mordomo, só no App AVX** (DEC-081): "convida a Ana, celular tal, como moradora" → o mordomo repete o nome, o
  celular e o papel → "sim": **2 frases**. Pelo WhatsApp, ele diz que o convite é só no App AVX.
- O **titular** (Helena) recebe o aviso do convite feito pelo mordomo, se escolheu recebê-lo (DEC-081, DEC-040).
- A Ana entra **pelo celular, com um código** (DEC-024). Os consentimentos (o mordomo na nuvem, o WhatsApp e a
  localização) são pedidos **no primeiro uso** de cada um, não todos na entrada (DEC-039, DEC-059). Sem eles, a casa
  funciona para ela e o mordomo fica parado só para ela.
- Como o convite chega à Ana e por quanto tempo ele vale são as Q-118 e Q-122.

## 2. Os avisos e o horário de silêncio

O Rafael quer saber o que a casa fez, mas não de madrugada.

- Ajustes › Avisos › escolher: **3 toques**. Ele escolhe quais avisos recebe ("A casa agiu", cena nova do mordomo) e por
  onde (notificação do App AVX, WhatsApp ou os dois) (DEC-040). Vale na hora, sem salvar ([arvore.md](arvore.md), J3).
- O **horário de silêncio** vem das 22h às 7h (DEC-083); ele muda em Ajustes › Avisos › o horário (**3 toques**).
- O aviso de **segurança** não se desliga e **nunca silencia** (DEC-051, DEC-083).
- O que chega no silêncio **não vai ao celular e espera no início** do App AVX (DEC-083).
- A Lia escolhe os avisos só pela notificação do App AVX (DEC-026).

## 3. O bom dia

A Helena acorda e quer a casa pronta.

| Porta de entrada | Como | Conta |
| --- | --- | --- |
| Keypad da suíte | A tecla "Bom dia" | **1 aperto** |
| App AVX | Início › a favorita "Bom dia" | **1 toque** |
| Voz, pelo mordomo ou pela assistente de mercado | "bom dia" | **1 frase** |

A cena abre as cortinas da suíte, acende a cozinha e liga o clima. Depois, quando o sol bate na fachada, a **regra da
instalação** baixa as cortinas da sala sozinha (DEC-046) e grava em "A casa agiu", com a hora e o porquê
(`acao_mordomo`). A Sônia, que chega às 8h, só é percebida como presença na cozinha, sem ser identificada (DEC-012).

## 4. Sair de casa

O Rafael sai para o trabalho.

- **Keypad da entrada:** a tecla "Saindo": **1 aperto**. Apaga as luzes e desliga o clima.
- **App AVX:** Início › a favorita "Saindo": **1 toque**. Ou pela voz: "saindo": **1 frase**.
- **Trancar a porta** é à parte, sempre com confirmação: Segurança › trancar › confirmar (**3 toques**) ou 2 frases
  pelo mordomo, no App AVX (DEC-008, DEC-018). Se uma cena pode trancar a porta ou armar o alarme é a Q-120.
- Se ele esquecer a porta destrancada e a casa ficar vazia, hoje ninguém é avisado: é a Q-121.

## 5. Conferir a casa de fora

A Helena está no trabalho e quer saber se ficou alguma luz acesa.

- **Pelo WhatsApp:** "ficou alguma luz acesa?" → o mordomo responde só o que ela pode ver: **1 mensagem** (DEC-007).
  "Apaga a do escritório" → **1 mensagem**, e grava em "A casa agiu".
- **Pelo App AVX, de fora:** a mesma árvore, pelo acesso de fora, **só com a mensalidade** (DEC-032, DEC-042). Início ›
  o escritório › a luz: **2 toques**.
- **A porta, de fora:** só no App AVX, com confirmação (3 toques), e **nunca pelo WhatsApp** (DEC-018). Pelo WhatsApp,
  o mordomo diz em uma frase que porta, fechadura e alarme são só no App AVX.

## 6. Chegar em casa

O Rafael chega do trabalho.

- A **regra de chegar** (DEC-045), que a Helena ligou (só a titular liga regras, DEC-027), percebe o celular dele chegando, com o **consentimento da localização dele**
  (DEC-059, DEC-064), e liga "Bom fim de tarde": **0 toques**. A regra precisa da **mensalidade**; sem ela, fica parada
  (DEC-060, jornada 16).
- A porta continua com ele: a biometria fica na fechadura, e a casa só recebe "abriu" (DEC-014).
- Sem a regra (ou se ele não consentiu), o keypad da entrada liga a mesma cena com **1 aperto**.

## 7. O cinema e o clima

À noite, na sala.

- Início › a favorita "Cinema": **1 toque**. Baixa as luzes e as cortinas e liga o som (AVX-IP).
- "Deixa a sala a 22 graus": **1 frase**, qualquer número de graus ([arvore.md](arvore.md)). Pelo App AVX, Início › a
  sala › descer: **2 toques** para 1 grau, mais 1 a cada grau.
- A Helena diz "gosto da sala a 22 graus no cinema". O mordomo guarda na **lista dela** (`lembranca`, DEC-087) e usa da
  próxima vez (jornada 11).

## 8. Dormir e armar o alarme

- **Keypad da suíte:** a tecla "Dormir": **1 aperto**. Apaga tudo, menos a luz baixa do corredor.
- **Armar o alarme**, sempre com confirmação (DEC-008): Segurança › Alarme › armar › confirmar: **4 toques** pela árvore
  de hoje (S2), um a mais que a meta; a sugestão de trazer o armar para a própria Segurança, como as portas, é a Q-122.
  Pelo mordomo, no App AVX, "arma o alarme" → "sim": **2 frases**. Nunca pelo WhatsApp (DEC-018).
- Depois das 22h, os avisos que não são de segurança **esperam no início** (DEC-083).

## 9. O mordomo sugere uma cena

Faz duas semanas que, em 6 dias, o Rafael apaga a sala, acende o escritório e liga o clima de lá por volta das 21h.

```mermaid
flowchart TD
  R[A mesma rotina em 5 dias<br/>ou mais, em 2 semanas] --> S{Já sugeriu uma<br/>nesta semana?}
  S -- sim --> W[Espera a outra semana]
  S -- não --> C[Monta a cena<br/>e avisa os moradores]
  C --> P[A cena fica pronta para usar<br/>Cenas › Cenas que o mordomo criou]
  P --> T{A Helena dá o sim<br/>para rodar sozinha?}
  T -- sim --> RS[Roda sozinha, às 21h<br/>grava em A casa agiu]
  T -- recusa --> X[Não volta antes de 30 dias]
```

- A regra da sugestão: no máximo **uma por semana**, só com a mesma rotina em **pelo menos 5 dias em 2 semanas**, e a
  recusada não volta antes de **30 dias** (DEC-085).
- O Rafael e a Helena são avisados (`sugestao_cena`, DEC-008). A cena **fica pronta para usar**, mas só **roda
  sozinha** com o **sim da titular** (DEC-019).
- A Helena aprova no início: Início › o aviso › dar o sim: **2 toques**. O Rafael não aprova (DEC-027).

## 10. A casa agiu e não era isso

A cena nova rodou às 21h num dia em que o Rafael estava de férias.

- Início › A casa agiu › desfazer: **2 toques**; ou "desfaz isso": **1 frase** (DEC-008).
- O Rafael vê o que o mordomo e as regras fizeram, com a hora e o porquê, **sem ver quem pediu** (DEC-044).
- Se a cena não serve mais, a Helena tira o sim em Cenas › a cena (C1).

## 11. Uma regra pela conversa e uma preferência guardada

- **A regra**, só a titular, só no App AVX (DEC-082): "quando a última pessoa sair, desliga o ar" → o mordomo repete a
  regra (quando, se, faça) em uma frase → "sim": **2 frases**. Ela aparece em Ajustes › Regras e o que ele fez fica em
  "A casa agiu". O Rafael pede o mesmo e ouve que só a titular liga regras (DEC-027).
- **A preferência:** na noite seguinte, "Cinema, do jeito que eu gosto" → o mordomo usa a lista da Helena (22 graus):
  **1 frase**. A lista vai à OpenAI dentro do contexto (DEC-087, DEC-035).
- Assunto fora da casa ("me passa uma receita de bolo"): o mordomo diz, em uma frase, que cuida só da casa (DEC-084).
  "Vai chover amanhã?" serve à casa e ele responde (de onde vem a previsão é a Q-115).

## 12. A criança usa a casa

A Lia, 9 anos, morador com limites, com o quarto, a sala e a cozinha liberados (DEC-026, DEC-034).

- Início › o quarto da Lia › a luz: **2 toques**. Ou, no App AVX, "acende a luz do meu quarto": **1 frase**.
- O interruptor do quarto funciona sempre, com **1 aperto** (DEC-007).
- Ela vê **só os ambientes liberados**, sem as regras e sem "A casa agiu" (DEC-034).
- "Apaga a luz da suíte": o mordomo diz que não pode, sem detalhes da casa (**1 frase**, [mordomo.md](mordomo.md)).
- **Sem** WhatsApp, acesso de fora, porta, fechadura, alarme, criar cenas nem convidar (DEC-026, DEC-033).
- O que o mordomo lembra dela, a Lia vê em Ajustes › O que o mordomo lembra; quem corrige e apaga é a Helena, em
  Ajustes › Pessoas › a Lia (DEC-087).
- Os consentimentos dela, a Helena dá e retira (DEC-072).

## 13. O alarme de fumaça

Às 3h, o sensor de fumaça da cozinha dispara.

```mermaid
sequenceDiagram
  participant S as Sensor de fumaça
  participant C as Central
  actor H as Helena e Rafael
  actor L as Lia
  S->>C: fumaça na cozinha
  C->>C: a sirene toca na hora, sem internet (DEC-051)
  C-->>H: o aviso no celular, assim que houver internet; não se desliga nem silencia (DEC-051, DEC-083)
  C-->>L: no App AVX, o alerta que está acontecendo, sem aviso no celular (DEC-069)
  H->>C: Início › o aviso › ver o que disparou
```

- **0 toques** para a casa agir; para a Helena ver o que disparou, Início › o aviso: **1 toque**.
- O aviso de segurança vem **primeiro** no início (DEC-069).
- A titular pode **desligar a sirene** em Segurança › Sensores de segurança (DEC-062); o mordomo não desliga (DEC-086).
- **Risco já registrado:** ninguém testa os sensores, a sirene nem o aviso (DEC-073, DEC-075).

## 14. Sem internet

A internet da casa cai à tarde.

- **Seguem:** os interruptores, os keypads, as cenas, as regras (menos a de chegar e sair, que usa o acesso de fora) e o
  App AVX **dentro de casa** (DEC-015).
- **Param:** o mordomo e o acesso de fora (o dos moradores e o da AVX) (DEC-015), e também as assistentes de mercado
  ([casa.md](casa.md), seção 3). A tela M
  diz que o mordomo está sem internet.
- **Pelo WhatsApp**, o Rafael, que está fora, escreve "a casa está trancada?" e recebe, **uma vez por conversa**, a
  frase pronta do n8n da AVX: "a casa está sem conexão agora; os interruptores e o App AVX dentro de casa seguem
  funcionando" (DEC-088).
- O aviso de segurança que acontecer nesse tempo chega **assim que a internet voltar** (DEC-051); a sirene toca na hora.

## 15. Um número desconhecido no WhatsApp

Alguém de fora escreve ao WhatsApp do mordomo.

- Recebe uma **resposta neutra, sem nada da casa** (DEC-028), e **não** recebe as frases prontas da jornada 14
  (DEC-088).
- A Helena recebe o aviso da tentativa (`tentativa_desconhecida`), se escolheu recebê-lo (DEC-040).

## 16. A mensalidade acaba

O pagamento da mensalidade falhou, e ela parou.

- **Param:** o mordomo na nuvem, o acesso de fora e a regra de chegar e sair (DEC-011, DEC-032, DEC-060).
- **Seguem:** a casa inteira dentro de casa, os interruptores, as cenas e as outras regras.
- A regra de chegar e sair fica **parada, com o motivo escrito** ("precisa da mensalidade") e, para a Helena, o caminho
  para assinar (DEC-060). No início, o aviso da regra parada vem depois dos de segurança e de cena nova (DEC-069).
- Para voltar: Início › o aviso › assinar (**2 toques**, mais o pagamento) ou Ajustes › Mensalidade › assinar (**3
  toques**). O Rafael não assina (DEC-032). O mordomo não assina nem cancela (DEC-086).

## 17. Quem está na porta?

Alguém chega à porta da entrada, e o Rafael está fora.

- **Pelo WhatsApp:** "quem está na porta?" → o mordomo tira uma **foto na hora** da câmera da entrada e a OpenAI
  descreve: **1 mensagem**. Pelo WhatsApp, a foto **fica na conversa**, na Evolution da AVX (DEC-052).
- **Pelo App AVX:** Segurança › Câmeras › pedir a foto: **3 toques**, ou 1 frase ao mordomo; a foto **não é guardada**
  (DEC-035, DEC-070).
- **Sem vídeo ao vivo** (DEC-035). Abrir a porta para alguém é só no App AVX, com confirmação, nunca pelo WhatsApp
  (DEC-018).

## 18. A funcionária e os hóspedes

A Sônia trabalha na casa, e os pais da Helena passam o fim de semana lá.

- Eles **não têm conta nem papel** (DEC-005). A casa **percebe presença**, sem identificar ninguém (DEC-012).
- A Helena recebe um **texto pronto de aviso** para eles ([pessoas.md](pessoas.md), seção 4), que também diz que a foto
  de uma câmera pedida pelo WhatsApp pode mostrá-los e fica guardada (DEC-012, DEC-052;
  [politica-e-termos.md](../juridico/politica-e-termos.md)). Onde ela encontra esse texto no App AVX e como manda é a Q-119.
- Se os hóspedes precisarem acender uma luz, o interruptor e o keypad funcionam para qualquer um (DEC-007).

## 19. Ver e apagar o que o mordomo lembra

O Rafael quer saber o que o mordomo guardou sobre ele.

- Ajustes › O que o mordomo lembra: **2 toques**. A lista dele, do mais novo para o mais antigo, com a data de cada
  item (`lembranca`, DEC-087).
- Apagar um item: **3 toques**. Corrigir: o mesmo caminho, mais o texto novo.
- A lista é **só dele**: a Helena não vê a do Rafael; ela cuida só da lista da Lia (DEC-087).

## 20. Um morador sai da casa

A Ana se muda, e a Helena tira ela da casa.

- Ajustes › Pessoas › a Ana › tirar › confirmar: **5 toques**. Só a titular tira (DEC-033).
- As **conversas e as fotos da Ana na Evolution são apagadas**; o que já está no WhatsApp do celular dela fica com ela
  (DEC-061).
- O que acontece com a lista do que ela contou ao mordomo é a Q-116.

**Esta conta passa da meta** (até 3 para o resto), e não é uma das três exceções da DEC-071. Se ela fica assim é a Q-122.

## Os toques, juntos

| Ação | Conta | Meta |
| --- | --- | --- |
| Ligar uma cena (keypad, favorita, voz) | 1 | todo dia ✓ |
| Acender uma luz (App AVX; voz) | 2; 1 frase | todo dia ✓ |
| Mudar o clima (App AVX; voz) | 2 para 1 grau; 1 frase | todo dia ✓ |
| Conferir a casa pelo WhatsApp | 1 mensagem | ✓ |
| Trancar a porta | 3; 2 frases | resto ✓ |
| Armar o alarme | 4; 2 frases | passa da meta: Q-122 |
| Aprovar a cena do mordomo | 2 | ✓ |
| Desfazer o que a casa fez | 2; 1 frase | ✓ |
| Uma regra pela conversa (titular) | 2 frases | ✓ |
| Escolher os avisos, o horário de silêncio | 3 | resto ✓ |
| Pedir a foto (App AVX; WhatsApp) | 3; 1 mensagem | resto ✓ |
| Ver, apagar o que o mordomo lembra | 2, 3 | ✓ |
| Voltar a assinar a mensalidade | 2 pelo aviso, 3 por Ajustes | resto ✓ |
| Convidar um morador | 4; 2 frases | exceção (DEC-071) |
| Tirar um morador | 5 | passa da meta: Q-122 |

## Questões abertas para o Jean

Também em [questoes-abertas.md](../questoes-abertas.md).

- **Q-118** Como o convite chega à pessoa convidada?
  *Sugestão:* pelo próprio celular de quem convida: ao enviar, o App AVX abre o compartilhar do celular com a mensagem
  pronta (quem convidou e o código de entrada, sem nada da casa), e a pessoa escolhe por onde manda. Nada novo sai da
  casa pela AVX (DEC-015). A outra opção, um SMS mandado pelo n8n da AVX, poria o celular do convidado na lista do que
  sai da casa ([dados.md](dados.md), seção 9) e pediria um serviço de SMS.
- **Q-119** Onde a titular encontra o texto pronto de aviso para hóspedes e funcionários, e como manda?
  *Sugestão:* em Ajustes › Pessoas, no fim da lista, "compartilhar o aviso para hóspedes e funcionários", que abre o
  compartilhar do celular com o texto pronto: Ajustes › Pessoas › compartilhar, **3 toques**. É uma ação de J1, sem
  tela nova. Só titular e morador adulto veem.
- **Q-120** Uma cena pode trancar a fechadura ou armar o alarme?
  *Sugestão:* sim, só nas cenas do titular e do morador adulto, e a cena pede o sim antes dessa parte (DEC-008): no App
  AVX e pelo mordomo, 1 toque ou 1 frase a mais; no keypad e pelas assistentes de mercado, a cena liga o resto e deixa a
  porta e o alarme como estão, com um aviso no App AVX para confirmar. Nunca pelo WhatsApp (DEC-018).
- **Q-121** A casa avisa quando fica vazia com a porta destrancada ou o alarme desarmado?
  *Sugestão:* sim, um aviso novo na lista da DEC-040, ao titular e aos moradores adultos, pelo que cada um escolheu,
  com o trancar ou armar a 2 toques a partir do aviso (com a confirmação). No início, entra logo depois do de segurança,
  na ordem da DEC-069, e passa a ser, com os de segurança, o aviso que o morador vê em AV. A casa nunca tranca sozinha
  (DEC-008). Usa a "casa vazia" das regras (DEC-045), pela presença dos ambientes (DEC-012), não a localização do
  celular.
- **Q-122** Quanto tempo vale um convite, e as duas contas que passam da meta: tirar um morador (5 toques) e armar o
  alarme (4)?
  *Sugestão:*
  - o convite vale 7 dias; depois, quem convidou reenvia em Ajustes › Pessoas (o convite pendente aparece lá, e o
    titular pode cancelar);
  - tirar um morador fica como está (Ajustes › Pessoas › a pessoa › tirar › confirmar, 5 toques), como quarta exceção
    à meta da DEC-013, porque não volta atrás e fica no fim e separado (regra 7 da árvore);
  - o armar e o desarmar do alarme vêm para a própria Segurança, ali mesmo, como as portas: Segurança › armar ›
    confirmar, **3 toques** (muda a tela S da árvore).
