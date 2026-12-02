# Instalação: da casa vendida à casa entregue

O oitavo documento do fluxograma (etapa 3 da Fase 1, Issue #1). Conta o caminho da casa depois da venda: a Central
preparada, o instalador na casa, o gêmeo, as cenas de entrega e as automações da instalação, os testes, o projeto da
casa guardado pela AVX e a entrega ao titular. Termina quando o titular entra e o acesso do instalador fecha. A venda
fica no [venda.md](venda.md); o suporte, as atualizações e o "entregar a casa", no `frota.md`.

Não diz **como** nada aparece (regra de [LEIA-ME.md](LEIA-ME.md)). Os papéis são os de [pessoas.md](pessoas.md), os
nomes são os de [dados.md](dados.md), a casa é a de [casa.md](casa.md) e as telas são as de [arvore.md](arvore.md)
(a coluna do instalador). Para o Jean aprovar e para as sessões do Claude seguirem.

O que não está decidido vai para as questões, no fim (Q-135 a Q-142), cada uma com a sugestão. Este documento não
trata nada disso como decidido.

## O caminho inteiro

```mermaid
flowchart TD
  V[Casa vendida<br/>venda.md] --> ADM[O administrador passa a casa ao instalador<br/>pelo painel da AVX, DEC-104]
  ADM --> PREP[A Central preparada<br/>Q-135]
  PREP --> G0[O gêmeo a partir da planta<br/>Q-140]
  G0 --> CASA[O instalador na casa<br/>aparelhos, ambientes, gêmeo]
  CASA --> CEN[Cenas de entrega<br/>e automações da instalação]
  CEN --> T[Testa porta, fechadura e alarme<br/>DEC-030]
  T --> PC[O projeto da casa vai à AVX<br/>Q-138]
  PC --> MF{O morador final<br/>informado? DEC-025}
  MF -- sim --> E[A entrega ao titular<br/>Q-136 e Q-137]
  MF -- não --> ESP[A casa espera<br/>Q-139]
  ESP --> E
  E --> F[O acesso do instalador fecha<br/>DEC-030]
```

## Quem participa

| Quem | Papel aqui | Base |
| --- | --- | --- |
| **Administrador** (o Jean) | Credencia o instalador, passa a casa vendida a ele e reabre o acesso para visitas | DEC-030, DEC-049, DEC-104 |
| **Instalador** | Vê e comanda só a casa que instala, até a entrega; monta as cenas de entrega e as automações da instalação; testa porta, fechadura e alarme | DEC-030, DEC-034, DEC-046 |
| **Morador final** | Vira o titular na entrega, pelo celular, com um código | DEC-024, DEC-025 |
| **Incorporadora e arquiteto** | Informam o morador final antes da entrega; depois da venda, não veem nada | DEC-025 |
| **Suporte** | Vê os sinais técnicos pelo túnel da frota; não comanda a casa | DEC-029, DEC-041 |

## 1. A casa vendida chega ao instalador

- O **administrador**, ao registrar a venda, escolhe um **instalador credenciado** e abre o acesso dele **só àquela
  casa**, pelo painel da AVX (DEC-030, DEC-104).
- O instalador recebe o **nome e o celular do morador final** e o **endereço da obra**, que ele lê até a entrega
  (DEC-034, DEC-105). O projeto do simulador não vai a ele (DEC-104).
- Na incorporadora, cada **unidade** é uma casa, com a própria Central e o próprio morador final (DEC-103).

## 2. A Central

- A Central de Controle (AVX-Pro-Server) é um **Raspberry Pi 5 de 8 GB**, com SSD, nobreak pequeno e rádio Zigbee
  dedicado, com o **Home Assistant** e o **Postgres local** (DEC-006, DEC-009).
- Ela entra no **túnel da frota** com **uma chave própria**, com a etiqueta `central` (DEC-023, ADR 0010); a partir daí,
  manda os **sinais técnicos** ao painel da AVX (DEC-010). Uma Central nunca alcança outra.
- Quem prepara a Central (o sistema, a versão testada, a chave do túnel) e em que momento é a Q-135.

## 3. O instalador na casa

"Instalação sem obras, em média 7 dias úteis" é o claim do site; este documento não promete prazo além dele.

| Passo | O que o instalador faz | Onde, no App AVX (casa em instalação) | Base |
| --- | --- | --- | --- |
| Os ambientes | Cria os ambientes da casa | Ajustes › Ambientes (J9) | DEC-030, DEC-034 |
| Os aparelhos | Instala os aparelhos do catálogo fechado e os põe em cada ambiente | ainda não está na árvore: Q-141 | DEC-006 |
| Os aparelhos do cliente | Liga os que o cliente já tem e não são do catálogo, se o Home Assistant aceitar, **sem garantia** | ainda não está na árvore: Q-141 | DEC-049 |
| As câmeras do cliente | Integra as que o cliente já tem; a AVX não projeta nem instala câmera | ainda não está na árvore (o instalador não vê S3): Q-141 | DEC-006 |
| O gêmeo | Põe cada aparelho no lugar, **com prioridade para a planta**; cada caso é um caso | ainda não está na árvore: Q-140 e Q-141 | DEC-006 |
| As cenas de entrega | Monta as cenas da casa ("Bom dia", "Cinema") | Cenas › Criar cena (C2) | DEC-030 |
| As automações da instalação | Monta as regras que já rodam desde a entrega ("a luz que segue o sol", as cortinas pelo sol) | Ajustes › Regras (J2) | DEC-046 |
| Os sensores de segurança | Instala; a regra deles vem pronta (a sirene local e o aviso aos adultos) | ainda não está na árvore (em S4, ele só "não testa"): Q-141 | DEC-051 |
| Os testes | Testa **porta, fechadura e alarme**; **não testa** os sensores de segurança nem a sirene | Segurança (S, S1, S2) | DEC-030, DEC-073 |
| A saúde da Central | Vê os sinais técnicos daquela Central, até a entrega | Ajustes › A Central (J7) | DEC-034 |

- O instalador **não fala com o mordomo** nem dá nome a ele (DEC-034); o mordomo é dos moradores.
- **Risco já registrado:** ninguém testa os sensores de segurança, a sirene nem o aviso, nem na entrega nem depois
  (DEC-073, DEC-075). Entra nos Termos.
- A biometria fica na fechadura; a casa só recebe "abriu" ou "não abriu" (DEC-014).

## 4. O projeto da casa

- A AVX guarda o **projeto da casa** (`projeto_casa`): os aparelhos, os ambientes, as cenas de entrega e o gêmeo
  (DEC-017). É com ele que a casa volta como foi entregue se o SSD morrer, e que a Central zerada volta para um novo
  titular (DEC-017, DEC-050).
- Ele fica na AVX também depois do "entregar a casa" (DEC-038), e o suporte e o administrador o leem (`dados.md`,
  seção 6).
- O que a família cria depois (cenas, regras, histórico) não entra nele e se perde se o SSD morrer; os Termos dizem isso
  (DEC-017).
- Como e quando o projeto chega à AVX é a Q-138.

## 5. A entrega

```mermaid
sequenceDiagram
  actor I as Instalador
  actor T as Morador final (titular)
  participant APP as App AVX
  participant C as Central
  I->>C: a casa pronta: cenas, automações e testes
  I->>T: a entrega, na casa (o código, Q-136)
  T->>APP: entra pelo celular, com o código (DEC-024)
  APP->>C: o titular da casa
  C-->>I: o acesso do instalador fecha (DEC-030)
  APP-->>T: o primeiro uso: os consentimentos, um por vez, quando ele usar cada coisa (DEC-039)
```

- O titular é sempre o **morador final** (DEC-025). Ele entra **na entrega da casa**, **pelo celular, com um código**
  (DEC-024). Como o código chega a ele é a Q-136.
- Na entrega, o **acesso do instalador fecha** (DEC-030), e a casa passa a **entregue** ([casa.md](casa.md), seção 7):
  só o titular e os moradores a usam (DEC-005).
- As **automações da instalação já rodam** desde a entrega, e o titular desliga as que não quiser, em Ajustes › Regras
  (3 toques, [arvore.md](arvore.md); DEC-046).
- Os **consentimentos** (o mordomo na nuvem, o WhatsApp e a localização) são pedidos **no primeiro uso** de cada um,
  não todos na entrega (DEC-039, DEC-059).
- A **mensalidade** é opcional: o titular assina quando quiser, em Ajustes › Mensalidade (J6, DEC-011, DEC-032).
- O **restante do pagamento** é na entrega, por Pix ou boleto (DEC-101).
- O titular recebe o **texto pronto de aviso** para hóspedes e funcionários, em Ajustes › Pessoas › compartilhar
  (DEC-093).
- Se a entrega tem um termo assinado e quando começa a garantia é a Q-137.
- Na incorporadora, se a unidade fica pronta sem o morador final informado, é a Q-139.

## 6. Depois da entrega

- O instalador **não vê nada** da casa entregue (DEC-030).
- **Uma visita** (um aparelho do catálogo comprado depois, ou a casa mudada): o administrador **reabre o acesso** de um
  instalador credenciado **só para aquela visita** (DEC-049, DEC-050).
- **Mudar a planta ou o lugar dos aparelhos** é só com a equipe da AVX, a pedido do titular, e atualiza o projeto da
  casa (DEC-048).
- **O "entregar a casa"** zera a Central; ela volta ao túnel com uma chave nova, a AVX recarrega o projeto da casa e o
  novo titular entra como numa entrega (DEC-038, DEC-050). Isso é desenhado no `frota.md`.

## Os toques, juntos

As contas são as da [árvore](arvore.md), na coluna do instalador (a casa em instalação).

| Ação | Quem | Caminho | Conta |
| --- | --- | --- | --- |
| Criar um ambiente | Instalador | Ajustes › Ambientes › criar › o nome | 4 (de vez em quando, na instalação) |
| Montar uma cena de entrega | Instalador | Cenas › Criar cena › o nome › os estados › salvar | 4, mais 1 por estado |
| Testar a porta | Instalador | Segurança › abrir a porta › confirmar | 3 |
| Entrar como titular | Morador final | o celular › o código › entrar (Q-136) | 3 |
| Desligar uma automação da instalação | Titular | Ajustes › Regras › desligar na lista | 3 |

Criar um ambiente e montar uma cena de entrega passam da meta de 3 (DEC-013); se entram como exceção é a Q-142.

## Questões abertas para o Jean

Também em [questoes-abertas.md](../questoes-abertas.md).

- **Q-135** Quem prepara a Central, e quando?
  *Sugestão:* a AVX, na base, antes de ir à casa: instala a versão testada do sistema (a mesma da onda de
  atualizações, DEC-010), gera a chave própria do túnel com a etiqueta `central` (DEC-023) e confere que ela aparece no
  painel. O instalador só a liga na casa. Quem faz é o administrador, até haver uma equipe de suporte.
- **Q-136** Como o código de entrada chega ao titular na entrega?
  *Sugestão:* na própria casa, sem SMS: o App AVX do instalador mostra um código de entrega, válido por 1 hora; o
  titular instala o App AVX, digita o celular e o código, e vira o titular. Assim nada sai da casa pela AVX, como no
  convite (DEC-092). Se ele não puder estar na entrega, o administrador gera um código novo pelo painel e o manda pelo
  compartilhar do próprio celular, com a mensagem pronta, ao celular do morador final que está no cadastro (DEC-025),
  como no convite.
- **Q-137** A entrega tem um termo assinado, e quando começa a garantia?
  *Sugestão:* sim, um termo de entrega assinado pelo gov.br (como o contrato, DEC-100), com a lista dos aparelhos, das
  cenas de entrega e das automações; a data do termo é o começo dos "5 anos de garantia com check-ups anuais
  inclusos" e do prazo de quem comprou (DEC-031). O restante do pagamento vence nessa data (DEC-101).
- **Q-138** Como e quando o projeto da casa chega à AVX?
  *Sugestão:* na entrega, a Central manda o `projeto_casa` pelo túnel da frota ao servidor da AVX, que o guarda (onde,
  no `arquitetura.md`); a cada mudança feita pela equipe (DEC-048) ou visita (DEC-049), ele é mandado de novo. O
  renomear do titular (DEC-048) também atualiza os nomes no projeto, para a casa voltar com os nomes de agora. O que a
  família cria depois (cenas, regras, histórico) nunca vai (DEC-017).
- **Q-139** Na incorporadora, o que acontece se a unidade fica pronta sem o morador final informado?
  *Sugestão:* a Central fica instalada e testada, sem titular, só com os sinais técnicos; o acesso do instalador fecha
  ao fim da instalação; quando a incorporadora informar o morador final (DEC-025), a entrega acontece como na Q-136,
  com o código gerado pelo administrador. Isso muda em parte a DEC-030 (o acesso fecha ao fim da instalação, e não na
  entrega) e cria um estado novo da casa, "instalada, sem titular", que entra no [casa.md](casa.md) (seção 7).
- **Q-140** Quem monta o gêmeo a partir da planta?
  *Sugestão:* a equipe da AVX monta o gêmeo pela planta antes da instalação (a planta vem da visita ou do estudo,
  DEC-099), e o instalador só põe cada aparelho no lugar; o projeto da casa sai pronto.
- **Q-141** Onde, no App AVX da casa em instalação, o instalador adiciona os aparelhos (os do catálogo e os do
  cliente), integra as câmeras, instala os sensores de segurança e põe cada aparelho no lugar do gêmeo? Hoje a árvore
  não tem essas ações (e o instalador não vê S3).
  *Sugestão:* uma tela só do instalador, "Montar a casa", em Ajustes, que existe só na casa em instalação e some na
  entrega: os ambientes, cada um com "adicionar aparelho" (do catálogo ou do cliente) e "pôr no lugar" no gêmeo; as
  câmeras do cliente; os sensores de segurança. Entra na árvore com DEC, e nenhum outro papel a vê.
- **Q-142** Criar um ambiente (4 toques) e montar uma cena de entrega (4, mais 1 por estado) podem passar da meta?
  *Sugestão:* sim, como mais duas exceções à meta da DEC-013, como as da DEC-071 e da DEC-096: digitar o nome é um
  toque, e as duas são trabalho de montar a casa, de vez em quando.
