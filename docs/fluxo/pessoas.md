# Pessoas: quem compra, quem usa e quem trabalha na casa

O primeiro documento do fluxograma (etapa 3 da Fase 1, Issue #1). Diz **quem** aparece no produto AVX, o que cada um
pode fazer, como entra e como sai. Os outros documentos de `docs/fluxo/` usam estes papéis e estes nomes. Sem visual
(regra de [LEIA-ME.md](LEIA-ME.md)). Para o Jean aprovar e para as sessões do Claude seguirem.

Aqui, **casa em instalação** é a casa vendida enquanto o instalador trabalha nela, até a entrega ao titular. Não
confundir com a casa "em obra" da DEC-005, que é o imóvel ainda em construção.

## O mapa

```mermaid
flowchart LR
  subgraph Compra
    MC[Morador comprador]
    INC[Incorporadora]
    ARQ[Arquiteto]
  end
  subgraph Casa
    TIT[Titular]
    MOR[Morador]
    CRI[Morador com limites<br/>criança]
  end
  subgraph AVX
    EQ[Equipe da AVX<br/>venda, suporte, administrador]
    INS[Instalador parceiro]
  end
  MC & INC & ARQ -- simulador, proposta, venda --> EQ
  EQ -- casa vendida --> INS
  INS -- casa entregue --> TIT
  TIT -- convida --> MOR
  TIT -- convida --> CRI
  MOR -- convida --> MOR
  MOR -- convida --> CRI
  EQ -. sinais técnicos e suporte, pelo túnel .-> Casa
  HOS[Hóspedes e funcionários] -. só presença percebida .-> Casa
```

O titular e o morador convidam moradores (DEC-024); quem pode tirar um morador é a Q-058.

## 1. Quem compra (DEC-005, DEC-011, DEC-022)

Os três são **clientes do produto**, igualmente. Todos entram pelo simulador do site e passam pela proposta e pela
venda, que o fluxograma desenha em `venda.md`. Cada um vira um registro no **cadastro de clientes** da AVX (DEC-022).

| Quem | O que faz no produto | Até quando |
| --- | --- | --- |
| **Morador comprador** | Monta o projeto no simulador, recebe a proposta, compra. Na entrega da casa, vira o titular dela | Até o "entregar a casa" (DEC-012) |
| **Incorporadora** | Monta o projeto de várias unidades, recebe a proposta, compra. Não mora em nenhuma. Informa à AVX quem é o morador final de cada unidade antes da entrega | Até a venda: depois dela, não vê nada, nem o andamento da instalação (DEC-025) |
| **Arquiteto** | Monta o projeto para um cliente dele e recebe a proposta. Quem compra é o cliente; o arquiteto fica no cadastro como quem indicou e informa quem é o morador final antes da entrega | Até a venda: depois dela, não vê nada (DEC-025) |

Comprar não dá uso da casa: o uso da casa é só do titular e dos moradores. O titular é sempre o **morador final**
(DEC-025).

## 2. Quem usa a casa (DEC-005, DEC-008, DEC-019, DEC-024, DEC-026, DEC-027)

Dentro da casa há só **dois papéis**: **titular** e **morador**. Não há convidado nem funcionário no produto.

- **Titular:** responde pela casa no produto. É quem **liga as regras** em que o mordomo age sozinho (DEC-008) e quem
  dá o **sim** para uma cena criada pelo mordomo rodar sozinha (DEC-019, DEC-027). Uma casa tem **um ou mais
  titulares, sempre pelo menos um**, e um titular pode passar a titularidade a um morador (DEC-024). Assina e paga a
  mensalidade (DEC-032) e pede o "entregar a casa" (DEC-029).
- **Morador:** usa a casa no dia a dia, convida moradores (DEC-024), cria e muda cenas (DEC-027) e, se adulto, mexe em
  porta, fechadura e alarme com confirmação (DEC-027) e usa o acesso de fora (DEC-032).
- **Morador com limites (criança):** é um morador, com limites (DEC-026). O titular libera os ambientes; ele comanda
  as cenas e os aparelhos desses ambientes e fala com o mordomo no App AVX. **Sem** WhatsApp, acesso de fora, porta,
  fechadura, alarme nem criar cenas.

Todos entram pelo **celular, com um código**; o titular entra na entrega da casa (DEC-024).

Os moradores podem dar um nome ao mordomo e trocar quando quiserem (DEC-008).

## 3. Quem trabalha na casa e na AVX

- **Instalador** (DEC-011, DEC-030): parceiro **credenciado pelo administrador** da AVX. **Vê e comanda só a casa que
  está instalando**, monta as **cenas de entrega** e **testa porta, fechadura e alarme**. O acesso abre quando a casa
  vendida é passada a ele e fecha na entrega ao titular: depois dela, não vê nada.
- **Equipe da AVX** (DEC-029), em três papéis. A frota chega à Central pelo túnel do ADR 0010 (DEC-023); o cliente
  não pode cortar esse acesso (DEC-010, DEC-016).
  - **Venda:** as propostas e o cadastro de clientes (DEC-022); nada das casas.
  - **Suporte:** os sinais técnicos e entrar na Central para consertar, **com registro**, sem comandar a casa nem falar
    com o mordomo. O titular vê o registro de quem entrou.
  - **Administrador** (o Jean): credencia instaladores, dá e tira acesso à frota e faz o "entregar a casa", a pedido
    do titular.

## 4. Quem não é pessoa do produto

- **Hóspedes e funcionários da casa:** não têm conta nem papel (DEC-005). O produto só **percebe presença** num
  ambiente, sem identificar ninguém (DEC-012). O titular recebe um **texto pronto de aviso** para eles.
- **Quem manda mensagem de um número desconhecido** ao WhatsApp do mordomo: não é morador. Recebe uma resposta
  neutra, sem nada da casa, e o titular é avisado da tentativa (DEC-028).
- **O comprador que não mora na casa** (incorporadora, arquiteto): continua no cadastro de clientes, sem uso da casa.

## 5. O que cada um pode

`sim` e `não` estão decididos (a DEC está na linha ou na nota); `Q-058` e `Q-059` estão em aberto, com a sugestão na
questão.

| Ação | Titular | Morador | Morador com limites | Instalador | Equipe da AVX |
| --- | --- | --- | --- | --- | --- |
| Comandar cenas e aparelhos (DEC-007, DEC-026, DEC-030) | sim | sim | só nos ambientes liberados | só na casa em instalação | não |
| Ver o gêmeo e o estado da casa (DEC-007, DEC-030) | sim | sim | Q-059 | só na casa em instalação | não |
| Falar com o mordomo pelo App AVX, por texto e voz (DEC-007, DEC-026) | sim | sim | sim | Q-059 | não |
| Falar com o mordomo pelo WhatsApp (DEC-007, DEC-026) | sim | sim | não | Q-059 | não |
| Porta, fechadura e alarme, sempre com confirmação e nunca pelo WhatsApp (DEC-027, DEC-026, DEC-030) | sim | sim, se adulto | não | testa, na casa em instalação | não |
| Criar e mudar cenas (DEC-027, DEC-026, DEC-030) | sim | sim | não | só as cenas de entrega | não |
| Dar o sim para uma cena criada pelo mordomo rodar sozinha (DEC-019, DEC-027) | sim | não | não | não | não |
| Ligar as regras em que o mordomo age sozinho (DEC-008, DEC-027) | sim | não | não | não | não |
| Dar nome ao mordomo (DEC-008) | sim | sim | sim | Q-059 | não |
| Convidar moradores (DEC-024) | sim | sim | Q-058 | não | não |
| Tirar moradores | Q-058 | Q-058 | Q-058 | não | não |
| Passar a titularidade a um morador (DEC-024) | sim | não | não | não | não |
| Ver quem da AVX entrou na Central (DEC-029) | sim | Q-059 | Q-059 | não | — |
| O "entregar a casa" (DEC-029) | pede | não | não | não | o administrador faz |
| Assinar e pagar a mensalidade (DEC-032) | sim | não | não | não | não |
| Usar o acesso de fora de casa (DEC-032) | sim | sim, se adulto | não | não | não |
| Ver os sinais técnicos da Central (DEC-029) | Q-059 | Q-059 | Q-059 | Q-059 | suporte sim; venda não; administrador Q-059 |

Notas:

- **Equipe da AVX:** "não" nas ações da casa vem da DEC-029: a venda não vê nada das casas, o suporte entra só para
  consertar (sem comandar a casa nem falar com o mordomo) e o administrador faz só o que a DEC lista.
- **Instalador:** "não" nas regras do mordomo, nos convites, na titularidade, na mensalidade e no acesso de fora vem
  das DEC-019, DEC-024, DEC-027 e DEC-032, que dão essas ações a outros papéis.
- **Titular e morador** nas ações do dia a dia: DEC-007 (o App AVX tem o gêmeo e o mordomo, por texto e voz; o mordomo
  atende pelo WhatsApp) e DEC-005 (são os dois papéis que usam a casa).
- **Morador com limites:** onde a DEC-026 não tira, vale o que as DECs dão aos moradores (o nome do mordomo, DEC-008).
  A exceção é **convidar moradores**: a DEC-024 dá isso ao morador e a DEC-026 não tira, mas convidar dá acesso à casa,
  e por segurança a célula ficou na Q-058.
- **"—"**: não se aplica (o registro é da própria AVX).

## 6. Como cada um entra e sai

```mermaid
stateDiagram-v2
  [*] --> Cliente: simulador do site
  Cliente --> CasaEmInstalacao: venda
  CasaEmInstalacao --> CasaEntregue: o instalador entrega
  CasaEntregue --> CasaEntregue: moradores entram por convite (DEC-024) e saem (Q-058)
  CasaEntregue --> CasaZerada: entregar a casa
  CasaZerada --> CasaEntregue: novo titular
```

| Quem | Nasce quando | Some quando |
| --- | --- | --- |
| Cliente (os três compradores) | Pede a proposta pelo simulador (DEC-022) | Quem não comprou: 2 anos depois do último contato. Quem comprou: quando acabam o contrato e a garantia, mais o prazo fiscal (DEC-031) |
| Instalador | O administrador credencia o parceiro e passa a casa vendida a ele (DEC-030) | A casa é entregue ao titular |
| Titular | Na entrega da casa, pelo celular com um código (DEC-024; o passo a passo fica em `instalacao.md`) | "Entregar a casa" (DEC-012). Deixa de ser titular quando passa a titularidade a um morador, desde que fique pelo menos um titular (DEC-024); se continua como morador é a Q-058 |
| Morador e morador com limites | Por convite do titular ou de um morador, e entra pelo celular com um código (DEC-024) | Q-058, ou "entregar a casa" |
| Equipe da AVX | O administrador dá o acesso à frota (DEC-029) | O administrador tira o acesso (DEC-029) |

"Entregar a casa" apaga contas, histórico, vozes e o gêmeo pessoal, remove o nó da Central do túnel e deixa a Central
pronta para o novo dono (DEC-012, DEC-023). O novo dono entra como titular, pelo mesmo caminho da entrega.

## 7. Onde estes papéis aparecem nos outros documentos

- `dados.md`: cada dado diz quais papéis o leem e o gravam, com os nomes desta página; ali entra também o termo "casa
  em instalação".
- `casa.md`: a casa em instalação (instalador) e a casa entregue (titular e moradores).
- `arvore.md`: o que cada papel encontra no App AVX; o que não pode, não aparece.
- `mordomo.md`: com quem o mordomo fala, por qual canal e o que ele recusa a cada papel.
- `venda.md`, `instalacao.md` e `frota.md`: os compradores, o instalador e a equipe da AVX.

## Questões abertas para o Jean

As Q-046 a Q-057 viraram as DEC-024 a DEC-032. Ficaram duas, também em
[questoes-abertas.md](../questoes-abertas.md), com uma sugestão cada:

- **Q-058** Quem pode tirar um morador da casa, se o morador com limites pode convidar e se quem passa a titularidade
  continua como morador.
- **Q-059** As células da tabela que as respostas não cobriram: o instalador e o mordomo; os sinais técnicos para o
  titular, o morador e o administrador; o registro de quem entrou para o morador; o gêmeo para o morador com limites.
