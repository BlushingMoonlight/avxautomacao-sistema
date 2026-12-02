# Venda: do simulador do site à casa vendida

O sétimo documento do fluxograma (etapa 3 da Fase 1, Issue #1). Conta o caminho de quem compra: do simulador do site
ao pedido de proposta, à proposta, à venda e ao cadastro de clientes, até a casa vendida passar ao instalador. A
instalação e a entrega ficam no `instalacao.md`; onde o cadastro fica guardado, no `arquitetura.md` (DEC-022).

Não diz **como** nada aparece (regra de [LEIA-ME.md](LEIA-ME.md)). Os papéis são os de [pessoas.md](pessoas.md)
(seções 1 e 3), os nomes são os de [dados.md](dados.md) (seção 2, o cadastro de clientes) e a casa é a de
[casa.md](casa.md) (seção 7, a vida da casa). Para o Jean aprovar e para as sessões do Claude seguirem.

O que não está decidido vai para as questões, no fim (Q-124 a Q-131), cada uma com a sugestão. Este documento não
trata nada disso como decidido.

## O caminho inteiro

```mermaid
flowchart TD
  V[Visitante no site] --> S[Simulador<br/>ambientes e aparelhos]
  S -- baixar o resumo --> PDF[O resumo em PDF<br/>no próprio celular]
  S -- solicitar proposta --> F[Formulário de contato<br/>com o resumo na mensagem]
  V -- direto --> F
  F --> W10[Workflow 10<br/>e-mail ao sac@]
  W10 --> CAD[Cadastro de clientes<br/>Q-124]
  CAD --> VT{Visita ou planta<br/>Q-125}
  VT --> P[Proposta, com a versão<br/>Q-126]
  P -- ajustes --> P
  P -- aceita --> VE[Venda<br/>Q-126 e Q-127]
  P -- não aceita --> G[Fica no cadastro<br/>até 2 anos, DEC-031]
  VE --> MF[O morador final<br/>informado antes da entrega, DEC-025]
  VE --> INS[A casa vendida passa ao instalador<br/>Q-130]
  INS --> INST[instalacao.md]
```

## Quem participa

| Quem | Papel aqui | Base |
| --- | --- | --- |
| **Visitante** | Usa o simulador e o formulário; ainda não é cliente | DEC-011, DEC-022 |
| **Morador comprador** | Compra a própria casa; na entrega, vira o titular | DEC-005, DEC-025 |
| **Incorporadora** | Compra várias unidades; informa o morador final de cada uma antes da entrega; depois da venda, não vê nada | DEC-005, DEC-025 |
| **Arquiteto** | Monta o projeto para o cliente dele e fica no cadastro como quem indicou; quem compra é o cliente; depois da venda, não vê nada | DEC-025 |
| **Venda** (equipe da AVX) | Faz a proposta e cuida do cadastro; nada das casas. Hoje quem lê e responde o `sac@` é o Jean | DEC-029, DEC-065 |
| **Administrador** (o Jean) | Lê o cadastro e credencia os instaladores | DEC-034, DEC-030 |

Comprar não dá uso da casa: o uso é só do titular e dos moradores (DEC-025).

## 1. O simulador

O visitante abre o simulador (`catalogo.html` do site) e monta o projeto por ambiente.

| Passo | O que ele faz | Conta |
| --- | --- | --- |
| Criar um ambiente | Digita o nome ("Sala") e cria | 2 toques (digitar conta como 1) |
| Escolher os aparelhos | As categorias vêm uma depois da outra, sem escolher; ele soma cada aparelho, e a quantidade sobe a cada toque | 1 toque por unidade |
| Ver o resumo | Os ambientes e os aparelhos, ambiente por ambiente | 1 toque |
| Baixar o resumo | O PDF é gerado no próprio celular | 1 toque, a partir do resumo |
| Solicitar a proposta | Leva o resumo ao formulário, já escrito na mensagem e com o tipo "Projeto Residencial" | 1 toque, a partir do resumo |

- O projeto fica **só no navegador** do visitante, até ele apagar ou recomeçar (a Política do site, seções 4 e 7).
  Nada vai à AVX até ele enviar o formulário.
- O resumo vai ao formulário como texto, na mensagem, que aceita até 3.000 letras: um projeto muito grande pode não
  caber inteiro. Quando houver cadastro, o projeto pode ir como dado, e não como texto (Q-124).
- As categorias e os produtos são os do catálogo do site ([casa.md](casa.md), seção 2); o simulador não mostra preço.
- O visitante pode também ir direto ao formulário, sem simulador.

## 2. O pedido de proposta

O formulário do site é hoje a única porta de entrada digital (sem WhatsApp no site, padrão do `avxautomacao`).

```mermaid
sequenceDiagram
  actor V as Visitante
  participant F as Formulário do site
  participant W as Workflow 10 (n8n da AVX)
  participant E as sac@ (Resend)
  V->>F: nome, e-mail, celular, tipo de projeto, estado, cidade, mensagem (com o resumo do simulador)
  F->>W: o envio, com o cabeçalho do site
  W->>W: confere os campos, o campo escondido e o limite de 30 por hora (DEC-074)
  W->>E: o e-mail ao sac@, com o e-mail da pessoa no "responder para"
  W-->>F: ok
  F-->>V: o agradecimento
```

- Do simulador ao envio: **o formulário mais 1 toque** (enviar), com a mensagem já preenchida.
- Hoje o contato **não é guardado**: vira só o e-mail ao `sac@`, que fica 30 dias no Resend (DEC-065, DEC-074).
- O tipo de projeto do formulário traz também opções comerciais e industriais, mas o produto é **só residencial**
  (DEC-005): é a Q-128.
- Como o contato entra no **cadastro de clientes** (DEC-022) é a Q-124.

## 3. O cadastro de clientes

Os dados são os da seção 2 do [dados.md](dados.md): `cliente_nome`, `cliente_tipo`, `cliente_contato`,
`cliente_local`, `projeto_simulador`, `proposta`, `venda`, `indicado_por`, `morador_final` e `ultimo_contato`.

- **Quem vê:** a venda e o administrador (DEC-029, DEC-034). O instalador lê só o nome e o celular do morador final
  (DEC-034). A incorporadora e o arquiteto não veem nada depois da venda (DEC-025).
- **Por quanto tempo** (DEC-031): quem não comprou, até 2 anos depois do `ultimo_contato`; quem comprou, enquanto houver
  contrato e garantia, mais o prazo fiscal. Cada contato novo atualiza o `ultimo_contato`.
- **Onde fica** é desenhado no `arquitetura.md` (DEC-022); como o contato do site entra nele é a Q-124.
- **A Política:** o cadastro entra na Política antes do primeiro cliente (DEC-031,
  [juridico/politica-e-termos.md](../juridico/politica-e-termos.md)).

## 4. Da conversa à proposta

```mermaid
stateDiagram-v2
  [*] --> Contato: o pedido chega
  Contato --> EmConversa: a AVX responde
  EmConversa --> Proposta: depois da visita ou da planta (Q-125)
  Proposta --> Proposta: ajuste (nova versão)
  Proposta --> Vendida: aceite (Q-126) e pagamento (Q-127)
  Proposta --> SemVenda: recusa ou sem resposta
  SemVenda --> Apagado: 2 anos sem contato (DEC-031)
  Vendida --> [*]
```

- **Quem responde:** hoje quem lê e responde o `sac@` é o Jean, o encarregado, no painel do Resend, pelo "responder
  para" (DEC-065). Se uma equipe de venda passar a ler, a DEC-065 e a Política mudam (Q-124).
- **A visita ou a planta:** a casa pronta é o caminho principal, e a casa em obra também entra (DEC-005). O site já
  oferece o "Estudo de Viabilidade (a partir da planta)". Se há visita técnica antes da proposta é a Q-125.
- **A proposta** diz o que (ambientes e aparelhos do catálogo fechado, DEC-006), quanto (o projeto e a instalação, uma
  vez, e a mensalidade opcional, DEC-011) e quando ("instalação sem obras, em média 7 dias úteis"), e tem **versão**
  (`proposta`). A garantia é a do site: "5 anos de garantia com check-ups anuais inclusos" (DEC-011). Como ela chega ao
  cliente e como ele aceita é a Q-126.
- **A mensalidade** é opcional e é do titular (DEC-011, DEC-032); ela começa depois da entrega, no App AVX (J6), não na
  venda.

## 5. A venda

- A proposta aceita vira a **venda** (`venda`): a data e quem comprou. O pagamento é a Q-127.
- **O morador comprador** compra e, na entrega, vira o titular (DEC-025).
- **O arquiteto:** quem compra é o cliente dele; o arquiteto fica como `indicado_por` (DEC-025).
- **A incorporadora:** compra várias unidades e informa o `morador_final` de cada uma **antes da entrega** (DEC-025);
  no caso do arquiteto, é ele quem informa o morador final do cliente dele (DEC-025).
  Como a proposta e a venda se dividem por unidade é a Q-129.
- **Depois da venda,** a incorporadora e o arquiteto não veem nada, nem o andamento da instalação (DEC-025).
- A casa passa a **vendida** ([casa.md](casa.md), seção 7). O **administrador** credencia o instalador e passa a casa
  vendida a ele ([pessoas.md](pessoas.md), seção 6; DEC-030), que só a vê enquanto instala e lê do cadastro só o nome e
  o celular do morador final (DEC-034). Como essa passagem acontece é a Q-130; o endereço da obra, a Q-131.

## 6. O que a venda nunca faz

- **Nunca** vê nada das casas (DEC-029).
- **Nunca** usa o WhatsApp no site; o canal digital de entrada é o formulário (padrão do `avxautomacao`).
- **Nunca** promete o que o site não promete: os claims têm redação fechada no `CLAUDE.md` do `avxautomacao` (a
  valorização, só "valorização estimada de até 11,3%*", nunca como garantia).
- **Nunca** guarda o cadastro além dos prazos da DEC-031.

## Os toques, juntos

| Ação | Quem | Conta |
| --- | --- | --- |
| Criar um ambiente no simulador | Visitante | 2 |
| Somar um aparelho | Visitante | 1 por unidade |
| Baixar o resumo em PDF | Visitante | 2 (o resumo, baixar) |
| Do resumo ao pedido de proposta enviado | Visitante | 2 (solicitar, enviar), mais os campos do formulário |
| Responder ao pedido | O Jean, hoje (DEC-065) | No e-mail do `sac@` |

A meta da DEC-013 é a do uso da casa. No site, a conta mostra só que o caminho do simulador ao pedido não tem passo
sobrando.

## Questões abertas para o Jean

Também em [questoes-abertas.md](../questoes-abertas.md).

- **Q-124** Como o contato do site entra no cadastro de clientes, e onde a venda trabalha?
  *Sugestão:* o cadastro fica no servidor da AVX, num banco próprio do projeto `avx` no Dokploy (ADR 0012), criado por
  plano aprovado e desenhado no `arquitetura.md`; isso traz de volta o `sql/` e a publicação do SQL que a DEC-077 tirou,
  por decisão nova. O workflow 10 passa a gravar o contato lá (com o projeto do simulador como dado, não como texto),
  além do e-mail ao `sac@`, e a Política ganha versão nova no mesmo par de PRs. A venda e o administrador trabalham numa
  seção "Clientes" do mesmo painel da AVX que o `frota.md` desenhar, sem nada das casas. Se alguém além do Jean passar
  a ler o `sac@`, a DEC-065 e a Política mudam junto. Até lá, o Jean registra à mão só quem seguir para a proposta.
- **Q-125** Há visita técnica antes da proposta?
  *Sugestão:* sim, na casa pronta, uma visita da própria venda, sem custo; na casa em obra, o estudo a partir da planta.
  A proposta sai depois. O instalador não visita antes da venda, porque ele só lê do cadastro o nome e o celular do
  morador final (DEC-034).
- **Q-126** Como a proposta chega ao cliente, por quanto tempo vale e como ele aceita?
  *Sugestão:* em PDF, pelo e-mail da AVX, com a versão e a validade de 15 dias; o aceite é o contrato assinado por
  assinatura eletrônica grátis (a do gov.br), que vira a `venda`. Na incorporadora, assina o representante dela.
- **Q-127** Como e quando o cliente paga o projeto e a instalação?
  *Sugestão:* um sinal na assinatura e o resto na entrega, por Pix ou boleto na conta da AVX, sem plataforma de
  cobrança no começo. A mensalidade (DEC-032) é outro assunto, depois da entrega.
- **Q-128** As opções comerciais e industriais do formulário (loja, escritório, hotel, indústria, galpão, silo)
  continuam, se o produto é só residencial (DEC-005)?
  *Sugestão:* saem do formulário num PR do `avxautomacao` (com o par no `n8n/` do workflow 10, se ele conferir a
  lista), ficando Projeto Residencial, Estudo de Viabilidade, Incorporadora, Parceria Arquiteto e Outro.
- **Q-129** Na incorporadora, como a proposta e a venda se dividem pelas unidades?
  *Sugestão:* uma proposta por empreendimento, com as unidades listadas; cada unidade vira uma casa no produto, com a
  própria Central e o próprio `morador_final`, informado antes da entrega daquela unidade.
- **Q-130** Como o administrador passa a casa vendida ao instalador (DEC-030)?
  *Sugestão:* pelo painel da AVX, ao registrar a venda: ele escolhe um instalador credenciado e abre o acesso dele só
  àquela casa; o instalador recebe o nome e o celular do morador final (DEC-034) e o que a instalação precisa, que é
  desenhado no `instalacao.md`. Se ele precisar do projeto do simulador, isso muda a DEC-034 e o `dados.md` (seção 2).
- **Q-131** O endereço da obra entra no cadastro de clientes? Hoje o `cliente_local` é só o estado e a cidade.
  *Sugestão:* sim, um dado novo, o `endereco_obra`, gravado pela venda só depois do aceite da proposta (ou para a
  visita, se a Q-125 for aceita); lido pela venda, pelo administrador e, até a entrega, pelo instalador daquela casa
  (o que muda a DEC-034); guardado pelo prazo de quem comprou (DEC-031). Nunca sai em PR, Issue nem log.
