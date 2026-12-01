# Pessoas: quem compra, quem usa e quem trabalha na casa

O primeiro documento do fluxograma (etapa 3 da Fase 1, Issue #1). Diz **quem** aparece no produto AVX, o que cada um
pode fazer, como entra e como sai. Os outros documentos de `docs/fluxo/` usam estes papéis e estes nomes. Sem visual
(regra de [LEIA-ME.md](LEIA-ME.md)). Para o Jean aprovar e para as sessões do Claude seguirem.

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
    VEN[Venda da AVX]
    INS[Instalador parceiro]
    SUP[Suporte da AVX]
  end
  MC & INC & ARQ -- simulador, proposta, venda --> VEN
  VEN -- casa vendida --> INS
  INS -- casa entregue --> TIT
  TIT -- convida --> MOR
  TIT -- convida --> CRI
  SUP -. sinais técnicos e suporte, pelo túnel .-> Casa
  HOS[Hóspedes e funcionários] -. só presença percebida .-> Casa
```

## 1. Quem compra (DEC-005, DEC-011, DEC-022)

Os três são **clientes do produto**, igualmente. Todos entram pelo simulador do site e passam pela proposta e pela
venda, que o fluxograma desenha em `venda.md`. Cada um vira um registro no **cadastro de clientes** da AVX (DEC-022).

| Quem | O que faz no produto | Até quando |
| --- | --- | --- |
| **Morador comprador** | Monta o projeto no simulador, recebe a proposta, compra. Na entrega da casa, vira o titular dela | Para sempre, como titular |
| **Incorporadora** | Monta o projeto de várias unidades, recebe a proposta, compra. Não mora em nenhuma | Até a entrega de cada unidade (Q-047, Q-048) |
| **Arquiteto** | Monta o projeto para um cliente dele, recebe a proposta. Quem compra pode ser ele ou o cliente | Até a entrega da casa (Q-047, Q-048) |

Comprar não dá acesso à casa: o acesso à casa é só do titular e dos moradores.

## 2. Quem usa a casa (DEC-005, DEC-008, DEC-012)

Dentro da casa há só **dois papéis**: **titular** e **morador**. Não há convidado nem funcionário no produto.

- **Titular:** responde pela casa no produto. É quem **liga as regras** em que o mordomo age sozinho (DEC-008), quem dá
  o **sim** para uma cena criada pelo mordomo rodar sozinha (DEC-019), quem convida e tira moradores e quem pede o
  "entregar a casa" (DEC-012). Quantos titulares uma casa pode ter é a Q-046.
- **Morador:** usa a casa no dia a dia: comanda, fala com o mordomo, vê o gêmeo. O que mais ele pode é a tabela da
  seção 5.
- **Morador com limites (criança):** é um morador, com limites (DEC-012). Quais limites e quem os define é a Q-049.

Os moradores podem dar um nome ao mordomo e trocar quando quiserem (DEC-008).

## 3. Quem trabalha na casa

- **Instalador** (DEC-011): parceiro credenciado pela AVX. Acessa **só a casa em obra** que está instalando. O acesso
  abre quando a casa vendida é passada a ele e fecha na entrega ao titular. O que ele vê e onde é credenciado é a
  Q-053.
- **Suporte da AVX** (DEC-010, DEC-016, DEC-023): chega à Central pelo túnel do ADR 0010. Vê os **sinais técnicos**
  no painel da frota, atualiza em ondas e entra numa Central para suporte, com registro. O cliente não pode cortar esse
  acesso. Quem é o suporte e o que cada um pode é a Q-052.

## 4. Quem não é pessoa do produto

- **Hóspedes e funcionários da casa:** não têm conta nem papel (DEC-005). O produto só **percebe presença** num
  ambiente, sem identificar ninguém (DEC-012). O titular recebe um **texto pronto de aviso** para eles.
- **Quem manda mensagem de um número desconhecido** ao WhatsApp do mordomo: não é morador. O que ele recebe é a Q-051.
- **O comprador que não mora na casa** (incorporadora, arquiteto): continua no cadastro de clientes, sem acesso à casa.

## 5. O que cada um pode

`sim` é decidido; `Q-NNN` está em aberto (a sugestão está na questão); `não` é decidido.

| Ação | Titular | Morador | Morador com limites | Instalador | Suporte da AVX |
| --- | --- | --- | --- | --- | --- |
| Comandar cenas e aparelhos (interruptor, keypad, App AVX, assistentes de mercado) | sim | sim | Q-049 | só na casa em obra (Q-053) | não |
| Ver o gêmeo e o estado da casa | sim | sim | Q-049 | só na casa em obra (Q-053) | não (só sinais técnicos) |
| Falar com o mordomo pelo App AVX (texto e voz) | sim | sim | Q-049 | não | não |
| Falar com o mordomo pelo WhatsApp | sim | sim | Q-049 | não | não |
| Porta, fechadura e alarme, sempre com confirmação (DEC-008); nunca pelo WhatsApp (DEC-018) | sim | Q-054 | Q-049 | Q-053 | não |
| Criar e mudar cenas | sim | Q-055 | Q-049 | só as cenas de entrega (Q-053) | não |
| Dar o sim para uma cena criada pelo mordomo rodar sozinha (DEC-019) | sim | não | não | não | não |
| Ligar as regras em que o mordomo age sozinho (DEC-008) | sim | não | não | não | não |
| Dar nome ao mordomo (DEC-008) | sim | sim | Q-049 | não | não |
| Convidar e tirar moradores | sim | não | não | não | não |
| Ver quem da AVX entrou na Central (ADR 0010) | sim | Q-052 | não | não | — |
| Pedir o "entregar a casa" (DEC-012) | sim | não | não | não | executa |
| Assinar a mensalidade (DEC-011) | sim | não | não | não | não |
| Ver os sinais técnicos da Central | não | não | não | não | sim |

## 6. Como cada um entra e sai

```mermaid
stateDiagram-v2
  [*] --> Cliente: simulador do site
  Cliente --> CasaEmObra: venda
  CasaEmObra --> CasaEntregue: o instalador entrega
  CasaEntregue --> CasaEntregue: o titular convida ou tira moradores
  CasaEntregue --> CasaZerada: entregar a casa
  CasaZerada --> CasaEntregue: novo titular
```

| Quem | Nasce quando | Some quando |
| --- | --- | --- |
| Cliente (os três compradores) | Pede a proposta pelo simulador (DEC-022) | O cadastro de clientes guarda o registro; por quanto tempo fica para `dados.md` |
| Instalador | A AVX credencia o parceiro e passa a casa vendida a ele | A casa é entregue ao titular |
| Titular | Na entrega da casa (`instalacao.md`); como ele entra no produto é a Q-050 | "Entregar a casa" (DEC-012) |
| Morador e morador com limites | O titular convida (Q-050) | O titular tira, ou "entregar a casa" |
| Suporte da AVX | A AVX dá o acesso à frota (Q-052) | A AVX tira o acesso |

"Entregar a casa" apaga contas, histórico, vozes e o gêmeo pessoal, remove o nó da Central do túnel e deixa a Central
pronta para o novo dono (DEC-012, DEC-023). O novo dono entra como titular, pelo mesmo caminho da entrega.

## 7. Onde estes papéis aparecem nos outros documentos

- `dados.md`: cada dado diz quais papéis o leem e o gravam, com os nomes desta página.
- `casa.md`: a casa em obra (instalador) e a casa entregue (titular e moradores).
- `arvore.md`: o que cada papel encontra no App AVX; o que não pode, não aparece.
- `mordomo.md`: com quem o mordomo fala, por qual canal e o que ele recusa a cada papel.
- `venda.md`, `instalacao.md` e `frota.md`: os compradores, o instalador e o suporte da AVX.

## Questões abertas para o Jean

Também em [questoes-abertas.md](../questoes-abertas.md), com uma sugestão cada:

- **Q-046** Quantos titulares uma casa pode ter.
- **Q-047** Quem vira titular quando quem compra é a incorporadora ou o arquiteto.
- **Q-048** O que a incorporadora e o arquiteto veem depois da venda.
- **Q-049** Os limites do morador com limites (criança) e quem os define.
- **Q-050** Como o titular e os moradores entram no produto.
- **Q-051** O que o mordomo responde a um número desconhecido no WhatsApp.
- **Q-052** Quem é o suporte da AVX, o que cada um pode, e se o morador vê o registro de quem entrou.
- **Q-053** O que o instalador vê e faz na casa em obra, e onde é credenciado.
- **Q-054** Se o morador adulto pode mexer em porta, fechadura e alarme.
- **Q-055** Se o morador pode criar e mudar cenas.
