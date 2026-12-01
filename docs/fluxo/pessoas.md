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
    EQ[Equipe da AVX<br/>venda, administrador, suporte]
    INS[Instalador parceiro]
  end
  MC & INC & ARQ -- simulador, proposta, venda --> EQ
  EQ -- casa vendida --> INS
  INS -- casa entregue --> TIT
  TIT -. Q-050 .-> MOR
  TIT -. Q-050 .-> CRI
  EQ -. sinais técnicos e suporte, pelo túnel .-> Casa
  HOS[Hóspedes e funcionários] -. só presença percebida .-> Casa
```

As linhas tracejadas entre o titular e os moradores dependem da Q-050 (quem convida e como).

## 1. Quem compra (DEC-005, DEC-011, DEC-022)

Os três são **clientes do produto**, igualmente. Todos entram pelo simulador do site e passam pela proposta e pela
venda, que o fluxograma desenha em `venda.md`. Cada um vira um registro no **cadastro de clientes** da AVX (DEC-022).

| Quem | O que faz no produto | Até quando |
| --- | --- | --- |
| **Morador comprador** | Monta o projeto no simulador, recebe a proposta, compra. Na entrega da casa, vira o titular dela | Até o "entregar a casa" (DEC-012) |
| **Incorporadora** | Monta o projeto de várias unidades, recebe a proposta, compra. Não mora em nenhuma | Q-047, Q-048 |
| **Arquiteto** | Monta o projeto para um cliente dele e recebe a proposta | Q-047, Q-048 |

Comprar não dá uso da casa: o uso da casa é só do titular e dos moradores.

## 2. Quem usa a casa (DEC-005, DEC-008, DEC-012, DEC-019)

Dentro da casa há só **dois papéis**: **titular** e **morador**. Não há convidado nem funcionário no produto.

- **Titular:** responde pela casa no produto. É quem **liga as regras** em que o mordomo age sozinho (DEC-008) e quem
  dá o **sim** para uma cena criada pelo mordomo rodar sozinha (DEC-019). Quantos titulares uma casa pode ter é a
  Q-046; quem convida e tira moradores é a Q-050.
- **Morador:** usa a casa no dia a dia. O que ele pode é a tabela da seção 5.
- **Morador com limites (criança):** é um morador, com limites (DEC-012). Quais limites e quem os define é a Q-049.

Os moradores podem dar um nome ao mordomo e trocar quando quiserem (DEC-008).

## 3. Quem trabalha na casa e na AVX

- **Instalador** (DEC-011): parceiro credenciado pela AVX. Acessa **só a casa em instalação** dele. O acesso abre
  quando a casa vendida é passada a ele e fecha na entrega ao titular. O que ele vê e faz, e onde é credenciado, é a
  Q-053.
- **Equipe da AVX:** quem cuida da venda (a proposta e o cadastro de clientes, DEC-022) e da frota. A frota chega à
  Central pelo túnel do ADR 0010 (DEC-023): o painel recebe **só sinais técnicos**, as atualizações saem em ondas e
  entrar numa Central para suporte fica registrado. O cliente não pode cortar esse acesso (DEC-010, DEC-016). Quais
  papéis a equipe tem (suporte, administrador), o que cada um pode e quem vê o registro de quem entrou é a Q-052.

## 4. Quem não é pessoa do produto

- **Hóspedes e funcionários da casa:** não têm conta nem papel (DEC-005). O produto só **percebe presença** num
  ambiente, sem identificar ninguém (DEC-012). O titular recebe um **texto pronto de aviso** para eles.
- **Quem manda mensagem de um número desconhecido** ao WhatsApp do mordomo: não é morador. O que ele recebe é a Q-051.
- **O comprador que não mora na casa** (incorporadora, arquiteto): continua no cadastro de clientes, sem uso da casa.

## 5. O que cada um pode

`sim` e `não` estão decididos (a DEC está na linha); `Q-NNN` está em aberto, com a sugestão na questão.

| Ação | Titular | Morador | Morador com limites | Instalador | Equipe da AVX |
| --- | --- | --- | --- | --- | --- |
| Comandar cenas e aparelhos (DEC-007) | sim | sim | Q-049 | Q-053 | Q-052 |
| Ver o gêmeo e o estado da casa (DEC-007) | sim | sim | Q-049 | Q-053 | Q-052 |
| Falar com o mordomo pelo App AVX, por texto e voz (DEC-007) | sim | sim | Q-049 | Q-053 | Q-052 |
| Falar com o mordomo pelo WhatsApp (DEC-007) | sim | sim | Q-049 | Q-053 | Q-052 |
| Porta, fechadura e alarme, sempre com confirmação (DEC-008); nunca pelo WhatsApp (DEC-018) | Q-054 | Q-054 | Q-049 | Q-053 | Q-052 |
| Criar e mudar cenas | Q-055 | Q-055 | Q-049 | Q-053 | Q-052 |
| Dar o sim para uma cena criada pelo mordomo rodar sozinha (DEC-019) | sim | não | não | não | não |
| Ligar as regras em que o mordomo age sozinho (DEC-008) | sim | não | não | não | não |
| Dar nome ao mordomo (DEC-008) | sim | sim | Q-049 | Q-053 | Q-052 |
| Convidar e tirar moradores | Q-050 | Q-050 | Q-050 | Q-050 | Q-050 |
| Ver quem da AVX entrou na Central | Q-052 | Q-052 | Q-052 | Q-052 | Q-052 |
| Pedir e fazer o "entregar a casa" (DEC-012) | Q-052 | Q-052 | Q-052 | Q-052 | Q-052 |
| Assinar e pagar a mensalidade (DEC-011) | Q-057 | Q-057 | Q-057 | Q-057 | Q-057 |
| Usar o acesso de fora de casa (DEC-011) | Q-057 | Q-057 | Q-049 | Q-053 | Q-052 |
| Ver os sinais técnicos da Central (DEC-010, DEC-023) | Q-052 | Q-052 | Q-052 | Q-053 | sim |

Nas linhas de ação na casa, "sim" para titular e morador vem da DEC-007 (o App AVX tem o gêmeo e o mordomo, por texto
e voz; o mordomo atende pelo WhatsApp) e da DEC-005 (são os dois papéis que usam a casa). "Não" para a equipe da AVX e
o instalador nas regras do mordomo vem da DEC-008 e da DEC-019, que dão isso só ao titular.

## 6. Como cada um entra e sai

```mermaid
stateDiagram-v2
  [*] --> Cliente: simulador do site
  Cliente --> CasaEmInstalacao: venda
  CasaEmInstalacao --> CasaEntregue: o instalador entrega
  CasaEntregue --> CasaEntregue: moradores entram e saem (Q-050)
  CasaEntregue --> CasaZerada: entregar a casa
  CasaZerada --> CasaEntregue: novo titular
```

| Quem | Nasce quando | Some quando |
| --- | --- | --- |
| Cliente (os três compradores) | Pede a proposta pelo simulador (DEC-022) | Por quanto tempo o cadastro guarda o registro é a Q-056 |
| Instalador | A AVX credencia o parceiro e passa a casa vendida a ele (Q-053) | A casa é entregue ao titular |
| Titular | Na entrega da casa (`instalacao.md`); como entra no produto é a Q-050 | "Entregar a casa" (DEC-012) |
| Morador e morador com limites | Q-050 | Q-050, ou "entregar a casa" |
| Equipe da AVX | Q-052 | Q-052 |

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

Também em [questoes-abertas.md](../questoes-abertas.md), com uma sugestão cada:

- **Q-046** Quantos titulares uma casa pode ter.
- **Q-047** Quem vira titular quando quem compra é a incorporadora ou o arquiteto, e quem compra no caso do arquiteto.
- **Q-048** O que a incorporadora e o arquiteto veem depois da venda.
- **Q-049** Os limites do morador com limites (criança) e quem os define.
- **Q-050** Como o titular e os moradores entram no produto, e quem convida e tira moradores.
- **Q-051** O que o mordomo responde a um número desconhecido no WhatsApp.
- **Q-052** Os papéis da equipe da AVX, o que cada um pode na Central, quem faz o "entregar a casa" e quem vê o
  registro de quem entrou.
- **Q-053** O que o instalador vê e faz na casa em instalação, e onde é credenciado.
- **Q-054** Porta, fechadura e alarme: o titular e o morador adulto podem mexer (com confirmação)?
- **Q-055** Quem pode criar e mudar cenas.
- **Q-056** Por quanto tempo o cadastro de clientes guarda cada registro.
- **Q-057** Quem assina e paga a mensalidade, e quem usa o acesso de fora de casa.
