# Frota: acompanhar, atualizar e dar suporte sem ver a vida da casa

O nono documento do fluxograma (etapa 3, Issue #1; peça 1 do [plano do projeto inteiro](../planos/projeto-inteiro.md)).
Conta o que a equipe da AVX faz depois da entrega: o painel da AVX, os sinais técnicos de cada Central, o suporte, as
atualizações, as visitas e o "entregar a casa". Desenha também a árvore do painel, com a seção "Clientes" da
venda. A venda fica no [venda.md](venda.md); a instalação, no [instalacao.md](instalacao.md); o que roda onde, no
`arquitetura.md`.

Não diz **como** nada aparece (regra de [LEIA-ME.md](LEIA-ME.md)). Os papéis são os de [pessoas.md](pessoas.md)
(seção 3), os nomes são os de [dados.md](dados.md) (seções 2 e 6) e a vida da casa é a de [casa.md](casa.md)
(seção 7). Para o Jean aprovar e para as sessões do Claude seguirem.

As questões que este documento abriu (Q-153 a Q-158) foram respondidas pelo Jean em 03/12/2026 (DEC-130 a DEC-135).

## O que a AVX vê, e o que não vê

```mermaid
flowchart LR
  subgraph Casa[A casa]
    C[Central<br/>Home Assistant e Postgres local]
  end
  subgraph AVX[O servidor da AVX]
    PN[Painel da AVX]
    DB[(Banco avx)]
  end
  C -- sinais técnicos, pelo túnel --> PN
  C -- projeto da casa, na entrega e a cada mudança --> DB
  PN -- suporte, pelo servidor e pelo túnel, sem registro --> C
  PN -- atualização, para todas de uma vez --> C
  X[A vida da casa:<br/>quem está, o que fez,<br/>câmeras] -. não aparece no painel .- C
```

- **Vê:** os **sinais técnicos** de cada Central (ligada, espaço, temperatura, versão, internet; nada do que acontece na
  casa, DEC-010, `sinais_tecnicos`), a **versão** dela e se passou na casa de teste (`atualizacao_central`) e o **projeto da casa**
  (`projeto_casa`, DEC-017, DEC-113).
- **Não vê, no painel:** quem está em casa, o histórico, as cenas da família, as conversas com o mordomo, as câmeras.
  O que sai da casa é só o da lista fechada do [dados.md](dados.md), seção 9 (DEC-015). A exceção que fica nos sistemas
  da AVX são as conversas do mordomo pelo WhatsApp, guardadas na Evolution da AVX (DEC-043, DEC-053), que o painel não
  mostra e que o "entregar a casa" apaga.
- **O acesso não se corta:** o cliente não corta o acesso da AVX (DEC-010); o risco jurídico é tarefa do Jean
  (DEC-016).
- **Entrar não deixa registro** (DEC-041). Risco registrado: o titular não fica sabendo quando a AVX entra, e a AVX não
  tem como provar o que fez numa disputa.

## Quem usa o painel

| Quem | O que faz no painel | Base |
| --- | --- | --- |
| **Suporte** | Vê os sinais técnicos e entra na Central para consertar, sem comandar a casa nem falar com o mordomo | DEC-029, DEC-041 |
| **Administrador** (o Jean, DEC-029) | Tudo do suporte; credencia instaladores; passa a casa vendida ao instalador; reabre o acesso para visitas; libera as atualizações (DEC-133); faz o "entregar a casa", a pedido do titular; dá e tira acesso à frota | DEC-029, DEC-030, DEC-049, DEC-104 |
| **Venda** | Só a seção "Clientes": o cadastro, as propostas e as vendas; nada das casas | DEC-029 |
| **Instalador** | Não usa o painel: trabalha no App AVX da casa que instala (J11, DEC-116) | DEC-030 |

O administrador é o Jean (DEC-029). **Enquanto não há equipe, o Jean faz os três papéis** (DEC-130).

**Como a equipe entra** (DEC-130): o painel tem um **endereço normal, com HTTPS**, e não fica só no túnel. Cada pessoa
entra com o **e-mail da AVX** e a **verificação em duas etapas**, e o papel dela (P7) decide o que ela alcança:

- a **venda** chega só à seção "Clientes", nunca às casas;
- o **suporte** e o **administrador** chegam às Centrais **pelo servidor da AVX**, que repassa pelo túnel (o que isso muda nas regras do ADR 0010
  está na DEC-141 e no ADR 0013 do `saas-standards`).

## A árvore do painel

Os códigos (P, P1) são de trabalho. Os nomes que a pessoa lê vieram da etapa de design (DEC-160): Início (P), Centrais
(P1), Atualizações (P2), Clientes (P3), Casas vendidas (P4), Instaladores (P5), Equipe (P7) e Entregar a casa (P6). As regras são as da árvore do App
AVX ([arvore.md](arvore.md)): uma ação principal por tela, no máximo 2 níveis, o que pede ação antes, o perigoso no fim.

```mermaid
flowchart TD
  P["Painel (início)<br/>o que pede ação e a frota"]
  P --> P1["As Centrais"]
  P1 --> P1a["Uma Central"]
  P --> P2["Atualizações"]
  P2 --> P2a["Uma versão"]
  P --> P3["Clientes"]
  P3 --> P3a["Um cliente"]
  P --> P4["Casas vendidas"]
  P4 --> P4a["Uma casa vendida"]
  P --> P5["Instaladores"]
  P --> P7["Equipe"]
  P --> P6["Pedidos de entregar a casa<br/>(no fim, separado)"]
```

| Código | Tela | O que tem, nesta ordem | Ação principal | Quem | Base |
| --- | --- | --- | --- | --- | --- |
| **P** | Painel (início) | O que pede ação, um por vez: Central sem sinal há 24 horas (DEC-131), pedido de entregar a casa, versão esperando liberar; depois, a frota em números (ligadas, sem sinal, em cada versão) | Abrir o que pede ação | S, A | DEC-010 |
| **P1** | As Centrais | A busca pelo código da Central, no alto (DEC-160); cada Central com o estado de agora (ligada ou sem sinal, a versão), pelo código dela (DEC-132), sem nome de morador nem endereço | Abrir uma Central | S, A | DEC-010, DEC-034, DEC-160 |
| **P1a** | Uma Central | Os sinais técnicos e a história deles; a versão; entrar para consertar; mandar voltar à versão anterior (DEC-133) | Entrar para consertar | S, A | DEC-023, DEC-029, DEC-041 |
| **P2** | Atualizações | As versões: a que está na casa de teste e as liberadas | Abrir uma versão | A | DEC-010, DEC-127 |
| **P2a** | Uma versão | O que muda; quantos dias na casa de teste; quantas Centrais já têm; quais voltaram sozinhas | Liberar para todas (DEC-133) | A | DEC-010, DEC-127 |
| **P3** | Clientes | O cadastro: quem pediu proposta, comprou ou indicou ([venda.md](venda.md)) | Abrir um cliente | V, A | DEC-022, DEC-098 |
| **P3a** | Um cliente | Os contatos, as propostas, a venda; o pedido do titular fica no workflow 03 (DEC-119) | Nova proposta | V, A | DEC-099 a DEC-101 |
| **P4** | Casas vendidas | Cada casa vendida: o estado (vendida, em instalação, instalada sem titular, entregue), o instalador | Abrir uma casa | A | DEC-104, DEC-114 |
| **P4a** | Uma casa vendida | O morador final, o endereço da obra, o instalador, o termo de entrega, o projeto da casa, o código da Central; reabrir o acesso para uma visita; reinstalar pelo projeto da casa (DEC-132); gerar o código de entrega, que serve também ao titular único que trocou de celular (DEC-195); ao passar ao instalador ou reabrir para visita, o servidor manda à Central o código do instalador, que o administrador compartilha (DEC-195) | Passar ao instalador (a casa vendida) ou reabrir para visita (a entregue) | A | DEC-049, DEC-104, DEC-105, DEC-111, DEC-112, DEC-132, DEC-195 |
| **P5** | Instaladores | Os instaladores credenciados e as casas de cada um; no credenciamento, o documento com foto (só conferido), o CNPJ quando for empresa, a NR-10 com a validade e o contrato assinado com a AVX; com a NR-10 vencida, nenhuma casa nova nem visita até a nova | Credenciar um instalador | A | DEC-030, DEC-165 |
| **P7** | Equipe | Quem da equipe tem qual papel (venda, suporte, administrador) | Dar ou tirar um papel | A | DEC-029, DEC-130 |
| **P6** | Pedidos de entregar a casa | Os pedidos dos titulares (J8 do App AVX), com o prazo de 15 dias e o que o reset apaga e o que fica | Fazer o reset, com a confirmação mais forte: escrever o código da Central antes (DEC-160) | A | DEC-029, DEC-038, DEC-134, DEC-160 |

**A equipe e os acessos** (dar e tirar o papel de venda, suporte ou administrador, DEC-029): P7 (DEC-130). **Cada papel só
encontra o que é dele** (DEC-160): a venda, só Clientes (P3, P3a); o suporte, só Início e Centrais (P, P1, P1a); o
administrador, tudo.

## Os sinais técnicos e a Central sem sinal

- Cada Central manda os **sinais técnicos** ao painel **pelo túnel** (DEC-010, DEC-023): ligada, espaço, temperatura,
  versão, internet. Nada do que acontece na casa, e nada de "há quanto tempo ligada" (DEC-160). Ficam **90 dias** no
  servidor (DEC-164).
- **O titular** vê um **resumo simples** da saúde da Central, em Ajustes › A Central (J7, DEC-034); o instalador vê os
  sinais daquela Central até a entrega (na unidade sem morador final, até o fim da instalação, DEC-114).
- **A Central sem sinal** (sem internet, desligada ou com defeito): a casa segue funcionando, porque é local-first
  (DEC-004). **Depois de 24 horas sem sinal** (a hora em que o Headscale viu o nó dela
  por último, DEC-139), a Central aparece no início do painel (P) e o suporte recebe um e-mail
  no `sac@`, pelo workflow de falhas, sem dado da casa. **O titular não é avisado** pela AVX: o App AVX dentro de casa
  já mostra a saúde da Central (J7) (DEC-131).

## O suporte

```mermaid
sequenceDiagram
  actor T as Titular
  participant SAC as sac@ (e-mail)
  actor S as Suporte
  participant P as Painel
  participant C as Central
  T->>SAC: conta o problema
  S->>P: P1a, a Central daquela casa
  P->>C: entra pelo túnel (sem registro, DEC-041)
  S->>C: conserta, sem comandar a casa nem falar com o mordomo (DEC-029)
  S-->>T: responde pelo sac@
```

- O titular pede ajuda pelo `sac@` (o canal de contato público) e manda o **código da Central**, que vê em Ajustes ›
  A Central (J7): "AVX-" e 4 algarismos, como AVX-0142 (`central_codigo`, DEC-160); o suporte o procura no alto de P1. O suporte acha a Central por esse código e não lê o cadastro (DEC-029, DEC-034). Se o titular não
  souber o código, o administrador acha a casa em P4a e passa ao suporte só o código (DEC-132).
- O suporte **não comanda a casa** e **não fala com o mordomo** (DEC-029). Se o conserto pede mudar a planta ou o lugar
  dos aparelhos, é a equipe, a pedido do titular, e o projeto da casa é atualizado (DEC-048, DEC-113).
- Se precisa de alguém na casa, é uma **visita**: o administrador reabre o acesso de um instalador credenciado **só
  para aquela visita** (DEC-049, DEC-050), em P4a. O check-up anual da garantia (DEC-011) também é uma visita.
- **Se o SSD morre**, a AVX reinstala a casa como foi entregue, a partir do projeto da casa; o que a família criou
  depois se perde (DEC-017). O administrador prepara uma Central nova na base com o projeto da casa (como na DEC-110),
  pelo "reinstalar pelo projeto da casa" em P4a, e manda um instalador numa visita (DEC-049, DEC-132).

## As atualizações

```mermaid
flowchart LR
  V[Versão nova] --> T[A casa de teste<br/>pelo menos 7 dias, Q-212]
  T -- passou --> L[O administrador libera]
  L --> TODAS[Todas as Centrais<br/>de madrugada, no horário de cada casa]
  TODAS -- não subiu certo --> VOLTA[Volta sozinha<br/>à versão anterior]
  T -- falhou --> X[Volta e corrige]
```

- Toda versão nova roda primeiro numa **casa de teste**, **por pelo menos 7 dias** (DEC-010, DEC-127). Qual é ela é a
  Q-212: a casa do Jean deixou de ser (DEC-196).
- Depois, o administrador libera em P2a, e a versão vai para **todas as Centrais de uma vez**, **sem ondas** (DEC-133).
- Cada Central atualiza **de madrugada, no horário da casa**, guarda a versão anterior e **volta para ela sozinha** se
  não subir certo; o administrador também pode mandar voltar, em P1a (DEC-133).
- A Central preparada para uma casa nova já sai com a versão testada (DEC-110).

## O "entregar a casa"

```mermaid
sequenceDiagram
  actor T as Titular
  participant APP as App AVX
  actor A as Administrador
  participant P as Painel
  participant C as Central
  T->>APP: Ajustes › Entregar a casa › pedir › confirmar (4 toques, DEC-071)
  APP->>P: o pedido (P6)
  A->>P: confere e faz, com confirmação
  P->>C: reset total (DEC-038)
  C->>C: apaga tudo, inclusive as cenas de entrega
  P->>P: apaga as conversas e os avisos daquela casa na Evolution (DEC-043, DEC-164), os sinais técnicos, a assinatura do Asaas (DEC-134) e os resumos dos números (DEC-162), e remove o nó do túnel (DEC-023)
  Note over P: o projeto da casa fica na AVX (DEC-017) e passa à casa vendida do novo dono, quando houver (DEC-162)
```

- O titular pede (J8, DEC-029); o administrador faz (P6). É **reset total**: apaga tudo da Central, inclusive as cenas de
  entrega (DEC-038), as conversas daquela casa na Evolution (DEC-043) e o nó da Central no túnel (DEC-023).
- O **projeto da casa** continua na AVX (DEC-017, DEC-038); se já houver a casa vendida do novo dono, passa a ela, sem os
  dados do anterior (DEC-162).
- **O novo dono:** a Central volta ao túnel com uma **chave nova**, a AVX recarrega o projeto da casa e o novo titular
  entra como numa entrega (DEC-050); se a casa mudou, vai um instalador.
- **O prazo:** o administrador faz o pedido em **até 15 dias** (como o prazo de acesso da LGPD, art. 19). Enquanto
  espera, o titular vê em J8 que o pedido foi feito e **pode desistir ali**; o pedido fica no início do painel até ser
  feito (DEC-134).
- **No reset**, a **assinatura do Asaas** daquela casa é **cancelada**, os **sinais técnicos** guardados daquela
  Central **saem do servidor**, os **resumos dos números** daquela casa saem do banco `avx` (DEC-162) e os **avisos pelo
  WhatsApp** saem da Evolution com as conversas (DEC-164); a casa vendida fica no cadastro pelo prazo de quem comprou (DEC-031, DEC-134).

## A mensalidade e a frota

- A mensalidade (DEC-011, DEC-032) libera o mordomo na nuvem e o acesso de fora; a cobrança é pelo Asaas (DEC-125).
  Quando o Asaas avisa que a mensalidade parou, o servidor da AVX para o mordomo na nuvem e o acesso de fora daquela casa
  (DEC-032, DEC-125), e a regra de chegar e sair fica parada (DEC-060); a casa segue funcionando. O servidor acha a Central pela **casa vendida**: a assinatura do Asaas guarda o
  número da casa vendida, e a casa vendida guarda o nó da Central no túnel (`central_no`) (DEC-135).

## Os toques, juntos

Para a equipe, no painel, a partir do início (P).

| Ação | Quem | Caminho | Conta |
| --- | --- | --- | --- |
| Ver uma Central | S, A | P › As Centrais › a Central | 2 |
| Entrar para consertar | S, A | P › As Centrais › a Central › entrar | 3 |
| Liberar uma versão para todas | A | P › Atualizações › a versão › liberar › confirmar | 4 |
| Credenciar um instalador | A | P › Instaladores › credenciar › os dados › salvar | 4, mais os campos |
| Passar a casa vendida ao instalador | A | P › Casas vendidas › a casa › passar › o instalador | 4 |
| Reabrir o acesso para uma visita | A | P › Casas vendidas › a casa › reabrir › confirmar | 4 |
| Fazer o "entregar a casa" | A | P › o pedido (no início) › fazer › o código da Central › confirmar | 4 (o código conta como 1) |
| Reinstalar pelo projeto da casa | A | P › Casas vendidas › a casa › reinstalar › confirmar | 4 |
| Gerar o código de entrega | A | P › Casas vendidas › a casa › gerar o código | 3 |

As contas de 4 passam da meta da DEC-013 e ficam como **exceção** no painel, como as do App AVX (DEC-071, DEC-096,
DEC-117): são trabalho de vez em quando, com confirmação nas que não voltam atrás (DEC-130).

## Questões abertas para o Jean

As Q-153 a Q-158 viraram as DEC-130 a DEC-135, e a Q-178, da prancheta do painel (o que o credenciamento do
instalador pede), a DEC-165.

**Q-212** (frota.md). Onde a versão nova da Central roda primeiro, já que a casa do Jean deixou de ser a casa de teste
das atualizações (DEC-196). Sugestão: até a primeira casa de cliente não há frota para atualizar; a partir dela, uma
Central só de teste na base da AVX, por pelo menos 7 dias, como a DEC-127 já previa "com mais clientes".
