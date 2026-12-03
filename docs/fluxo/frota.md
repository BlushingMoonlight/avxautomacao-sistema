# Frota: acompanhar, atualizar e dar suporte sem ver a vida da casa

O nono documento do fluxograma (etapa 3, Issue #1; peça 1 do [plano do projeto inteiro](../planos/projeto-inteiro.md)).
Conta o que a equipe da AVX faz depois da entrega: o painel da AVX, os sinais técnicos de cada Central, o suporte, as
atualizações em ondas, as visitas e o "entregar a casa". Desenha também a árvore do painel, com a seção "Clientes" da
venda. A venda fica no [venda.md](venda.md); a instalação, no [instalacao.md](instalacao.md); o que roda onde, no
`arquitetura.md`.

Não diz **como** nada aparece (regra de [LEIA-ME.md](LEIA-ME.md)). Os papéis são os de [pessoas.md](pessoas.md)
(seção 3), os nomes são os de [dados.md](dados.md) (seções 2 e 6) e a vida da casa é a de [casa.md](casa.md)
(seção 7). Para o Jean aprovar e para as sessões do Claude seguirem.

O que não está decidido vai para as questões, no fim (Q-153 a Q-158), cada uma com a sugestão. Este documento não
trata nada disso como decidido.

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
  PN -- suporte entra pelo túnel, sem registro --> C
  PN -- atualização, em ondas --> C
  X[A vida da casa:<br/>quem está, o que fez,<br/>conversas, câmeras] -. nunca sai para a AVX .- C
```

- **Vê:** os **sinais técnicos** de cada Central (ligada, espaço, temperatura, versão, internet; nada do que acontece na
  casa, DEC-010, `sinais_tecnicos`), a **onda de atualização** dela (`onda_atualizacao`) e o **projeto da casa**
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
| **Administrador** (o Jean, DEC-029) | Tudo do suporte; credencia instaladores; passa a casa vendida ao instalador; reabre o acesso para visitas; libera as atualizações (Q-156); faz o "entregar a casa", a pedido do titular; dá e tira acesso à frota | DEC-029, DEC-030, DEC-049, DEC-104 |
| **Venda** | Só a seção "Clientes": o cadastro, as propostas e as vendas; nada das casas | DEC-029 |
| **Instalador** | Não usa o painel: trabalha no App AVX da casa que instala (J11, DEC-116) | DEC-030 |

O administrador é o Jean (DEC-029). Quem faz a venda e o suporte enquanto não há equipe, e como a equipe entra no
painel, é a Q-153.

## A árvore do painel

Os códigos (P, P1) são de trabalho; os nomes que a pessoa lê vêm na etapa de design. As regras são as da árvore do App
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
| **P** | Painel (início) | O que pede ação, um por vez: Central sem sinal (Q-154), pedido de entregar a casa, versão esperando liberar; depois, a frota em números (ligadas, sem sinal, em cada onda) | Abrir o que pede ação | S, A | DEC-010 |
| **P1** | As Centrais | Cada Central com o estado de agora (ligada ou sem sinal, a versão, a onda), sem nome de morador nem endereço | Abrir uma Central | S, A | DEC-010, DEC-034 |
| **P1a** | Uma Central | Os sinais técnicos e a história deles; a versão e a onda; entrar para consertar | Entrar para consertar | S, A | DEC-023, DEC-029, DEC-041 |
| **P2** | Atualizações | As versões: a testada na casa de teste, as que estão em onda e as liberadas | Abrir uma versão | A | DEC-010, DEC-127 |
| **P2a** | Uma versão | O que muda; quantos dias na casa de teste; em que onda está; quantas Centrais já têm | Liberar a próxima onda | A | DEC-010, DEC-127 |
| **P3** | Clientes | O cadastro: quem pediu proposta, comprou ou indicou ([venda.md](venda.md)) | Abrir um cliente | V, A | DEC-022, DEC-098 |
| **P3a** | Um cliente | Os contatos, as propostas, a venda; o pedido do titular fica no workflow 03 (DEC-119) | Nova proposta | V, A | DEC-099 a DEC-101 |
| **P4** | Casas vendidas | Cada casa vendida: o estado (vendida, em instalação, instalada sem titular, entregue), o instalador | Abrir uma casa | A | DEC-104, DEC-114 |
| **P4a** | Uma casa vendida | O morador final, o endereço da obra, o instalador, o termo de entrega, o projeto da casa; reabrir o acesso para uma visita; gerar o código de entrega | Passar ao instalador (a casa vendida) ou reabrir para visita (a entregue) | A | DEC-049, DEC-104, DEC-105, DEC-111, DEC-112 |
| **P5** | Instaladores | Os instaladores credenciados e as casas de cada um | Credenciar um instalador | A | DEC-030 |
| **P7** | Equipe (depende da Q-153) | Quem da equipe tem qual papel | Dar ou tirar um papel | A | DEC-029 |
| **P6** | Pedidos de entregar a casa | Os pedidos dos titulares (J8 do App AVX), com o que o reset apaga e o que fica | Fazer o reset, com confirmação | A | DEC-029, DEC-038 |

**A equipe e os acessos** (dar e tirar o papel de venda, suporte ou administrador, DEC-029): P7, pela Q-153.

## Os sinais técnicos e a Central sem sinal

- Cada Central manda os **sinais técnicos** ao painel **pelo túnel** (DEC-010, DEC-023): ligada, espaço, temperatura,
  versão, internet. Nada do que acontece na casa.
- **O titular** vê um **resumo simples** da saúde da Central, em Ajustes › A Central (J7, DEC-034); o instalador vê os
  sinais daquela Central até a entrega (na unidade sem morador final, até o fim da instalação, DEC-114).
- **A Central sem sinal** (sem internet, desligada ou com defeito): a casa segue funcionando, porque é local-first
  (DEC-004). O que a AVX faz quando uma Central fica sem sinal, e se o titular é avisado, é a Q-154.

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

- O titular pede ajuda pelo `sac@` (o canal de contato público). Como o suporte acha a Central de um titular que
  escreve é a Q-155.
- O suporte **não comanda a casa** e **não fala com o mordomo** (DEC-029). Se o conserto pede mudar a planta ou o lugar
  dos aparelhos, é a equipe, a pedido do titular, e o projeto da casa é atualizado (DEC-048, DEC-113).
- Se precisa de alguém na casa, é uma **visita**: o administrador reabre o acesso de um instalador credenciado **só
  para aquela visita** (DEC-049, DEC-050), em P4a. O check-up anual da garantia (DEC-011) também é uma visita.
- **Se o SSD morre**, a AVX reinstala a casa como foi entregue, a partir do projeto da casa; o que a família criou
  depois se perde (DEC-017). Quem faz e por onde no painel está na Q-155.

## As atualizações em ondas

```mermaid
flowchart LR
  V[Versão nova] --> T[A casa de teste<br/>a do Jean, pelo menos 7 dias]
  T -- passou --> O1[Onda 1]
  O1 --> O2[Onda 2]
  O2 --> OT[As outras]
  T -- falhou --> X[Volta e corrige]
```

- Toda versão nova roda primeiro na **casa de teste**, a do Jean, **por pelo menos 7 dias** (DEC-010, DEC-127).
- Depois, o administrador libera **em ondas** (P2a). O tamanho de cada onda, o tempo entre elas e como uma Central volta
  à versão anterior se der errado são a Q-156.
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
  P->>P: apaga as conversas daquela casa na Evolution (DEC-043) e remove o nó do túnel (DEC-023)
  Note over P: o projeto da casa fica na AVX (DEC-017)
```

- O titular pede (J8, DEC-029); o administrador faz (P6). É **reset total**: apaga tudo da Central, inclusive as cenas de
  entrega (DEC-038), as conversas daquela casa na Evolution (DEC-043) e o nó da Central no túnel (DEC-023).
- O **projeto da casa** continua na AVX (DEC-017, DEC-038).
- **O novo dono:** a Central volta ao túnel com uma **chave nova**, a AVX recarrega o projeto da casa e o novo titular
  entra como numa entrega (DEC-050); se a casa mudou, vai um instalador.
- Quanto tempo o administrador tem para fazer o pedido, o que o titular vê enquanto espera, e o que acontece com a
  mensalidade e os sinais técnicos daquela casa (que o [dados.md](dados.md), seção 10, deixou para cá) é a Q-157.

## A mensalidade e a frota

- A mensalidade (DEC-011, DEC-032) libera o mordomo na nuvem e o acesso de fora; a cobrança é pelo Asaas (DEC-125).
  Quando o Asaas avisa que a mensalidade parou, o servidor da AVX para o mordomo na nuvem e o acesso de fora daquela casa
  (DEC-032, DEC-125), e a regra de chegar e sair fica parada (DEC-060); a casa segue funcionando. Como o servidor sabe qual Central é de qual assinatura é a Q-158.

## Os toques, juntos

Para a equipe, no painel, a partir do início (P).

| Ação | Quem | Caminho | Conta |
| --- | --- | --- | --- |
| Ver uma Central | S, A | P › As Centrais › a Central | 2 |
| Entrar para consertar | S, A | P › As Centrais › a Central › entrar | 3 |
| Liberar a próxima onda | A | P › Atualizações › a versão › liberar › confirmar | 4 |
| Credenciar um instalador | A | P › Instaladores › credenciar › os dados › salvar | 4, mais os campos |
| Passar a casa vendida ao instalador | A | P › Casas vendidas › a casa › passar › o instalador | 4 |
| Reabrir o acesso para uma visita | A | P › Casas vendidas › a casa › reabrir › confirmar | 4 |
| Fazer o "entregar a casa" | A | P › o pedido (no início) › fazer › confirmar | 3 |
| Gerar o código de entrega | A | P › Casas vendidas › a casa › gerar o código | 3 |

As contas de 4 passam da meta da DEC-013, que vale para todo o produto; se elas ficam como exceção no painel, como as
do App AVX (DEC-071, DEC-096, DEC-117), é a Q-153.

## Questões abertas para o Jean

Também em [questoes-abertas.md](../questoes-abertas.md).

- **Q-153** Como a equipe entra no painel, quem faz cada papel enquanto não há equipe, e as contas de 4 toques do painel
  ficam como exceção?
  *Sugestão:* o painel fica no servidor da AVX e só abre pela rede do Headscale (ADR 0010), sem endereço público: só os
  aparelhos da equipe, cadastrados no Headscale, chegam a ele, e as regras (ACL) do Headscale separam os papéis: a venda
  chega ao painel, mas não às Centrais (DEC-029: "nada das casas"); só o suporte e o administrador chegam às Centrais
  (isso muda o ADR 0010 e vira proposta para o orquestrador). Dentro, cada pessoa entra com o e-mail da AVX e a
  verificação em duas etapas. O administrador dá e tira o papel numa tela "Equipe" (P7), ao lado de Instaladores
  (`acesso_equipe`). Enquanto não há equipe, o Jean faz os três papéis. As ações de 4 toques do painel (liberar a onda,
  credenciar, passar a casa, reabrir para visita) ficam como exceção, por serem trabalho de vez em quando, com
  confirmação nas que não voltam atrás.
- **Q-154** O que a AVX faz quando uma Central fica sem sinal, e o titular é avisado?
  *Sugestão:* depois de 24 horas sem sinal, a Central aparece no início do painel, e o suporte recebe um e-mail no
  `sac@` (pelo workflow de falhas, sem dado da casa). O titular não é avisado pela AVX: a casa segue funcionando, e o
  App AVX dentro de casa já mostra a saúde da Central (J7).
- **Q-155** Como o suporte acha a Central de um titular que escreve ao `sac@`, e quem reinstala a casa quando o SSD
  morre?
  *Sugestão:* pelo **código da Central**, que o titular vê em Ajustes › A Central (J7) e manda no e-mail; o suporte não
  lê o cadastro (DEC-029, DEC-034). Se o titular não souber o código, o administrador acha a casa em P4a e passa ao
  suporte só o código. Quando o SSD morre, o administrador prepara uma Central nova na base com o projeto da casa
  (como na DEC-110) e manda um instalador numa visita (DEC-049); em P4a, "reinstalar pelo projeto da casa".
- **Q-156** Como são as ondas de atualização, e quem as libera?
  *Sugestão:* o administrador libera. Depois dos 7 dias na casa de teste, uma onda com 10% das Centrais (no mínimo 1),
  esperando 3 dias, e depois o resto. Cada Central guarda a versão anterior e volta para ela sozinha se não subir certo
  depois da atualização; o administrador também pode mandar voltar, pelo painel. A atualização roda de madrugada, no
  horário da casa.
- **Q-157** O "entregar a casa": quanto tempo o administrador tem, o que o titular vê enquanto espera, e o que acontece
  com a mensalidade e os sinais técnicos daquela casa?
  *Sugestão:* até 15 dias, como o prazo de acesso da LGPD (art. 19). Enquanto espera, o titular vê em J8 que o pedido
  foi feito e pode desistir ali (o que acrescenta o "desistir" à tela J8 da árvore); o pedido aparece no início do
  painel até ser feito. No reset, a assinatura do Asaas daquela casa é cancelada (o titular não paga mais) e os sinais
  técnicos guardados daquela Central saem do servidor; a casa vendida fica no cadastro pelo prazo de quem comprou
  (DEC-031).
- **Q-158** Como o servidor da AVX liga a assinatura do Asaas à Central certa?
  *Sugestão:* pela casa vendida: a assinatura do Asaas guarda o número da casa vendida (o `id` dela no banco `avx`), e
  a casa vendida guarda o nó da Central no túnel (`central_no`). Quando o Asaas avisa, o n8n acha a Central por esse
  caminho e manda liberar ou parar o mordomo na nuvem e o acesso de fora.
