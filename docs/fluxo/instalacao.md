# Instalação: da casa vendida à casa entregue

O oitavo documento do fluxograma (etapa 3 da Fase 1, Issue #1). Conta o caminho da casa depois da venda: a Central
preparada, o instalador na casa, o gêmeo, as cenas de entrega e as automações da instalação, os testes, o projeto da
casa guardado pela AVX e a entrega ao titular. Termina quando o titular entra e o acesso do instalador fecha. A venda
fica no [venda.md](venda.md); o suporte, as atualizações e o "entregar a casa", no `frota.md`.

Não diz **como** nada aparece (regra de [LEIA-ME.md](LEIA-ME.md)). Os papéis são os de [pessoas.md](pessoas.md), os
nomes são os de [dados.md](dados.md), a casa é a de [casa.md](casa.md) e as telas são as de [arvore.md](arvore.md)
(a coluna do instalador). Para o Jean aprovar e para as sessões do Claude seguirem.

**Decidido em 02/12/2026** (DEC-110 a DEC-117, respostas às Q-135 a Q-142).

## O caminho inteiro

```mermaid
flowchart TD
  V[Casa vendida<br/>venda.md] --> ADM[O administrador passa a casa ao instalador<br/>pelo painel da AVX, DEC-104]
  ADM --> PREP[A Central preparada na base<br/>DEC-110]
  PREP --> G0[O gêmeo pela planta, pela equipe da AVX<br/>DEC-115]
  G0 --> CASA[O instalador na casa<br/>Montar a casa, DEC-116]
  CASA --> CEN[Cenas de entrega<br/>e automações da instalação]
  CEN --> T[Testa porta, fechadura e alarme<br/>DEC-030]
  T --> MF{O morador final<br/>informado? DEC-025}
  MF -- sim --> ENT[A entrega: o código na casa, DEC-111<br/>e o termo pelo gov.br, DEC-112]
  MF -- não --> ESP[Instalada, sem titular<br/>o acesso do instalador fecha, DEC-114]
  ESP -- o morador final informado,<br/>o código do administrador --> ENT
  ENT --> PC[O projeto da casa vai à AVX<br/>pelo túnel, DEC-113]
  PC --> F[O acesso do instalador fecha<br/>DEC-030; no caso sem titular,<br/>já fechou antes, DEC-114]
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
- **A AVX prepara a Central na base**, antes de ir à casa: a versão testada do sistema (a mesma da onda de
  atualizações), a chave própria do túnel e a conferência de que ela aparece no painel. Quem faz é o administrador; o
  instalador só a liga na casa (DEC-110).

## 3. O instalador na casa

"Instalação sem obras, em média 7 dias úteis" é o claim do site; este documento não promete prazo além dele.

| Passo | O que o instalador faz | Onde, no App AVX (casa em instalação) | Base |
| --- | --- | --- | --- |
| Os ambientes | Cria os ambientes da casa (4 toques, exceção da DEC-117) | Ajustes › Ambientes (J9) | DEC-030, DEC-034 |
| Os aparelhos | Instala os aparelhos do catálogo fechado e os põe em cada ambiente | Ajustes › Montar a casa (J11) › o ambiente › adicionar aparelho | DEC-006, DEC-116 |
| Os aparelhos do cliente | Liga os que o cliente já tem e não são do catálogo, se o Home Assistant aceitar, **sem garantia** | Ajustes › Montar a casa (J11) › o ambiente › adicionar aparelho | DEC-049, DEC-116 |
| As câmeras do cliente | Integra as que o cliente já tem; a AVX não projeta nem instala câmera | Ajustes › Montar a casa (J11) › as câmeras | DEC-006, DEC-116 |
| O gêmeo | Põe cada aparelho no lugar, **com prioridade para a planta**; cada caso é um caso | Ajustes › Montar a casa (J11) › o ambiente › pôr no lugar; o gêmeo vem montado pela equipe da AVX, pela planta (DEC-115) | DEC-006, DEC-115, DEC-116 |
| As cenas de entrega | Monta as cenas da casa ("Bom dia", "Cinema") | Cenas › Criar cena (C2) | DEC-030 |
| As automações da instalação | Monta as regras que já rodam desde a entrega ("a luz que segue o sol", as cortinas pelo sol) | Ajustes › Regras (J2) | DEC-046 |
| Os sensores de segurança | Instala; a regra deles vem pronta (a sirene local e o aviso aos adultos) | Ajustes › Montar a casa (J11) › os sensores de segurança | DEC-051, DEC-116 |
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
- **Como chega à AVX:** na entrega, a Central o manda **pelo túnel da frota** ao servidor da AVX; a cada mudança feita
  pela equipe ou visita, e a cada renomear do titular, ele vai de novo. O que a família cria nunca vai (DEC-113).

## 5. A entrega

```mermaid
sequenceDiagram
  actor I as Instalador
  actor T as Morador final (titular)
  participant APP as App AVX
  participant C as Central
  I->>C: a casa pronta: cenas, automações e testes
  I->>T: a entrega, na casa: o código de entrega, válido por 1 hora (DEC-111)
  T->>APP: entra pelo celular, com o código (DEC-024)
  APP->>C: o titular da casa
  C-->>I: o acesso do instalador fecha (DEC-030)
  APP-->>T: o primeiro uso: os consentimentos, um por vez, quando ele usar cada coisa (DEC-039)
```

- O titular é sempre o **morador final** (DEC-025). Ele entra **na entrega da casa**, **pelo celular, com um código**
  (DEC-024). O código aparece no App AVX do instalador, **na própria casa, sem SMS**, e vale por 1 hora; se
  ele não puder estar, o administrador gera outro pelo painel e o manda pelo compartilhar do próprio celular (DEC-111).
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
- **O termo de entrega**, assinado pelo gov.br, lista os aparelhos, as cenas de entrega e as automações; a data dele é o
  começo dos "5 anos de garantia com check-ups anuais inclusos", do prazo de quem comprou e do vencimento do
  restante do pagamento (DEC-112).
- **A tela "Montar a casa" some** na entrega (DEC-116).
- **Na incorporadora, sem o morador final informado,** a unidade fica **instalada, sem titular**, só com os sinais
  técnicos, e o acesso do instalador fecha ao fim da instalação. Quando a incorporadora informar, a entrega acontece
  com o código gerado pelo administrador (DEC-114).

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
| Criar um ambiente | Instalador | Ajustes › Ambientes › criar › o nome | 4 (exceção, DEC-117) |
| Montar uma cena de entrega | Instalador | Cenas › Criar cena › o nome › os estados › salvar | 4, mais 1 por estado (exceção, DEC-117) |
| Adicionar um aparelho | Instalador | Ajustes › Montar a casa › o ambiente › adicionar aparelho › o aparelho | 5: passa da meta, Q-147 |
| Pôr um aparelho no lugar | Instalador | Ajustes › Montar a casa › o ambiente › pôr no lugar › o aparelho › o lugar no gêmeo | 6: passa da meta, Q-147 |
| Testar a porta | Instalador | Segurança › abrir a porta › confirmar | 3 |
| Entrar como titular | Morador final | o celular › o código › entrar (DEC-111) | 3 |
| Desligar uma automação da instalação | Titular | Ajustes › Regras › desligar na lista | 3 |

Criar um ambiente e montar uma cena de entrega passam da meta de 3 (DEC-013) e são exceções aceitas (DEC-117). As
ações de "Montar a casa" são do instalador, só na casa em instalação (DEC-116); a conta delas é a Q-147.

## Questões abertas para o Jean

As Q-135 a Q-142 viraram as DEC-110 a DEC-117. Também em [questoes-abertas.md](../questoes-abertas.md):

- **Q-147** As ações de "Montar a casa" (adicionar um aparelho: 5 toques; pôr um aparelho no lugar do gêmeo: 6) e
  criar um ambiente pelo titular (4, em J9) podem passar da meta da DEC-013?
  *Sugestão:* sim, todas as ações de "Montar a casa" ficam como exceção, como as da DEC-117: são trabalho do
  instalador, só na casa em instalação, e a tela some na entrega. Criar um ambiente pelo titular, que é raro, entra
  na mesma exceção da DEC-117.
