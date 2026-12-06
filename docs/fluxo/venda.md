# Venda: do simulador do site à casa vendida

O sétimo documento do fluxograma (etapa 3 da Fase 1, Issue #1). Conta o caminho de quem compra: do simulador do site
ao pedido de proposta, à proposta, à venda e ao cadastro de clientes, até a casa vendida passar ao instalador. A
instalação e a entrega ficam no `instalacao.md`; onde o cadastro fica guardado, no `arquitetura.md` (DEC-022).

Não diz **como** nada aparece (regra de [LEIA-ME.md](LEIA-ME.md)). Os papéis são os de [pessoas.md](pessoas.md)
(seções 1 e 3), os nomes são os de [dados.md](dados.md) (seção 2, o cadastro de clientes) e a casa é a de
[casa.md](casa.md) (seção 7, a vida da casa). Para o Jean aprovar e para as sessões do Claude seguirem.

**Decidido em 02/12/2026** (DEC-097 a DEC-105, respostas às Q-123 a Q-131). O cadastro no banco do projeto `avx` segue
o [plano](../planos/cadastro-clientes.md), aprovado (DEC-106). O Início, o recomeçar e o formulário do site novo foram
aprovados em 03/12/2026 (DEC-161).

## O caminho inteiro

```mermaid
flowchart TD
  MV[Material de vendas<br/>o PDF e a página, material.md] -- a reunião com o Jean --> F
  IA[Busca e assistente de IA<br/>Google, ChatGPT, Perplexity, Claude] -- cita e leva --> G[Guias e perguntas frequentes<br/>seção 7, DEC-203]
  G --> V
  V[Visitante no site] --> S[Simulador<br/>ambientes e aparelhos]
  S -- baixar o resumo --> PDF[O resumo em PDF<br/>no próprio celular]
  S -- solicitar proposta --> F[Formulário de contato<br/>com o resumo na mensagem]
  V -- direto --> F
  F --> W10[Workflow 10<br/>e-mail ao sac@]
  W10 --> CAD[Cadastro de clientes<br/>banco do projeto avx, por plano, DEC-098]
  CAD --> VT{Visita na casa pronta<br/>ou planta na casa em obra, DEC-099}
  VT --> P[Proposta em PDF, com a versão<br/>15 dias, DEC-100]
  P -- ajustes --> P
  P -- aceita --> VE[Venda<br/>contrato pelo gov.br e sinal, DEC-100 e DEC-101]
  P -- não aceita --> G[Fica no cadastro<br/>até 2 anos, DEC-031]
  VE --> MF[O morador final<br/>informado antes da entrega, DEC-025]
  VE --> INS[O administrador passa a casa vendida<br/>ao instalador, pelo painel, DEC-104]
  INS --> INST[instalacao.md]
```

**O Início do site** (DEC-161) leva ao simulador: montar o projeto é a ação principal, e pedir a proposta direto fica
ao lado (1 toque até cada um). Depois vêm, nesta ordem, a promessa, as frases da marca, a linha AVX, a demonstração do
App AVX, as marcas compatíveis, o portfólio com a valorização, como funciona e a chamada final, que leva de novo ao
simulador. **Nenhuma dessas partes é a ação principal.** O portfólio só entra no site publicado com o primeiro projeto
real aprovado pelo Jean.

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
- **Recomeçar o projeto** fica separado das ações de pedir, depois da lista, e pergunta antes, com "Recomeçar" e "Agora
  não", porque apaga o projeto do navegador: **2 toques** (DEC-161).
- O resumo vai ao formulário como texto, na mensagem, que aceita até 3.000 letras: um projeto muito grande pode não
  caber inteiro. Quando o resumo passa de 3.000 letras, o visitante é avisado **antes** de pedir: a mensagem leva os
  ambientes e as quantidades, e o PDF vai depois, quando a AVX responder (DEC-161). Com o cadastro no banco, o projeto
  vai como dado, e não como texto ([plano](../planos/cadastro-clientes.md)).
- As categorias e os produtos são os do catálogo do site ([casa.md](casa.md), seção 2); o simulador não mostra preço.
- O visitante pode também ir direto ao formulário, sem simulador.

## 2. O pedido de proposta

O formulário do site é hoje a única porta de entrada digital (sem WhatsApp no site, padrão do `avxautomacao`).

```mermaid
sequenceDiagram
  actor V as Visitante
  participant F as Formulário do site
  participant W as Workflow 10 (n8n da AVX)
  participant B as Cadastro (banco avx)
  participant E as sac@ (Resend)
  participant M as Maria (workflow 11)
  V->>F: nome, e-mail, telefone (opcional), tipo de projeto, estado, cidade, mensagem (com o resumo do simulador) e a caixa do aceite (opcional)
  F->>W: o envio, com o cabeçalho do site, a página, o site de onde veio e a campanha
  W->>W: confere os campos, o campo escondido e o limite de 30 por hora (DEC-074)
  W->>B: grava primeiro o contato, a origem e o aceite (DEC-192)
  B->>B: põe o aviso à Maria na fila, se ligado
  W->>E: o e-mail ao sac@, com o e-mail da pessoa no "responder para"
  W-->>F: ok
  F-->>V: o agradecimento
  B-->>M: a cada minuto, o workflow 11 manda o aviso à Maria (formulario.enviado)
  M-->>B: se a pessoa diz "pare" à Maria, ou o Jean manda a Maria esquecê-la, o pessoa.saiu volta pelo workflow 12
```

- Do simulador ao envio: **o formulário mais 1 toque** (enviar), com a mensagem já preenchida.
- O contato é **gravado primeiro no cadastro de clientes** (DEC-119, DEC-192) e depois vira o e-mail ao `sac@`, que fica
  30 dias no Resend (DEC-065, DEC-074). Se o e-mail não sair, o contato já está guardado; se a gravação falhar, o
  e-mail sai mesmo assim; a pessoa só vê o erro quando nenhum dos dois deu certo, e o 01 avisa o `sac@` em todos os
  casos de falha.
- **A caixa do aceite** ("Aceito que a AVX fale comigo por mensagem no celular, inclusive pela assistente virtual
  dela") é desmarcada e nunca obrigatória; vai gravada com a versão do texto (DEC-192).
- **A Maria** (a assistente que atende pela AVX, ADR 0014): com o aviso ligado, recebe o contato e segue o fluxo de
  concierge da seção 7.8 do plano dela (`docs/planos/maria-funcionaria.md` do `marialuisa-sistema`): avisa o Jean e,
  se houver telefone, chama a pessoa por mensagem no celular para marcar a reunião com o Jean. Sem telefone, fica com
  o Jean, pelo e-mail. O aviso nasce desligado (DEC-192).
- **A volta da Maria** (DEC-202): quando a pessoa diz "pare" à Maria, ou o Jean manda a Maria esquecê-la, a Maria
  avisa a AVX (o `pessoa.saiu`, pelo workflow 12). A AVX acha a pessoa pelo número do contato que mandou, anota
  `maria_saiu` e não manda mais à Maria o aviso dela: nem o que estava na fila nem o de um contato novo. **O cadastro
  fica**: apagar é o pedido do titular (o workflow 03), que ainda avisa a Maria para esquecer. Nenhuma mensagem do
  Jean no caminho. Nasce desligado: sem a chave da Maria para a AVX, toda chamada é recusada.
- O telefone é **opcional** (DEC-161): a AVX responde pelo e-mail.
- O tipo de projeto é **só residencial**: Projeto Residencial, Estudo de Viabilidade, Incorporadora, Parceria
  Arquiteto e Outro (DEC-005, DEC-102).
- O workflow 10 grava no banco do projeto `avx` (`avx.receber_contato`): um cliente por e-mail, e cada envio; a limpeza
  diária tira o que passou do prazo (DEC-118, DEC-119; [plano](../planos/cadastro-clientes.md)).

## 3. O cadastro de clientes

Os dados são os da seção 2 do [dados.md](dados.md): `cliente_nome`, `cliente_tipo`, `cliente_contato`,
`cliente_local`, `projeto_simulador`, `proposta`, `venda`, `indicado_por`, `morador_final`, `endereco_obra` e
`ultimo_contato`.

- **Quem vê:** a venda e o administrador (DEC-029, DEC-034). O instalador lê só o nome e o celular do morador final e,
  até a entrega, o endereço da obra da casa que instala (DEC-034, DEC-105). A incorporadora e o arquiteto não veem nada depois da venda (DEC-025).
- **Por quanto tempo** (DEC-031): quem não comprou, até 2 anos depois do `ultimo_contato`; quem comprou, enquanto houver
  contrato e garantia, mais o prazo fiscal. Cada contato novo atualiza o `ultimo_contato`.
- **Onde fica:** num banco do projeto `avx` do Dokploy, separado do banco do n8n, com usuário próprio (DEC-098,
  ADR 0012). Nada é criado antes de o Jean aprovar o [plano](../planos/cadastro-clientes.md); o `arquitetura.md` mostra
  como ele se encaixa no resto.
- **A Política:** o cadastro entra na Política do site no mesmo par de PRs que liga a gravação (o plano, seção 5;
  DEC-031,
  [juridico/politica-e-termos.md](../juridico/politica-e-termos.md)).

## 4. Da conversa à proposta

```mermaid
stateDiagram-v2
  [*] --> Contato: o pedido chega
  Contato --> EmConversa: a AVX responde
  EmConversa --> Proposta: depois da visita ou da planta (DEC-099)
  Proposta --> Proposta: ajuste (nova versão)
  Proposta --> Vendida: contrato pelo gov.br (DEC-100) e sinal (DEC-101)
  Proposta --> Proposta: vencida em 15 dias, nova versão (DEC-100)
  Proposta --> SemVenda: recusa ou sem resposta
  SemVenda --> Apagado: 2 anos sem contato (DEC-031)
  Vendida --> [*]
```

- **Quem responde:** hoje quem lê e responde o `sac@` é o Jean, o encarregado, no painel do Resend, pelo "responder
  para" (DEC-065). Se uma equipe de venda passar a ler, a DEC-065 e a Política mudam.
- **A visita ou a planta:** a casa pronta é o caminho principal, e a casa em obra também entra (DEC-005). Antes da proposta,
  há **visita técnica**: na casa pronta, uma visita da própria venda, sem custo; na casa em obra, o estudo a partir da
  planta, que o site já oferece ("Estudo de Viabilidade"). O instalador não visita antes da venda (DEC-099, DEC-034).
- **A proposta** diz o que (ambientes e aparelhos do catálogo fechado, DEC-006), quanto (o projeto e a instalação, uma
  vez, e a mensalidade opcional, DEC-011) e quando ("instalação sem obras, em média 7 dias úteis"), e tem **versão**
  (`proposta`). A garantia é a do site: "5 anos de garantia com check-ups anuais inclusos" (DEC-011). Ela vai **em PDF,
  pelo e-mail da AVX**, com a validade de **15 dias**; o aceite é o **contrato assinado pela assinatura eletrônica
  grátis do gov.br** (na incorporadora, pelo representante dela) (DEC-100).
- **A mensalidade** é opcional e é do titular (DEC-011, DEC-032); ela começa depois da entrega, no App AVX (J6), não na
  venda.

## 5. A venda

- O contrato assinado vira a **venda** (`venda`): a data e quem comprou. O pagamento é um **sinal na assinatura** e o
  **restante na entrega**, pelo **Asaas**, numa conta só da AVX (DEC-101, DEC-125).
- **O morador comprador** compra e, na entrega, vira o titular (DEC-025).
- **O arquiteto:** quem compra é o cliente dele; o arquiteto fica como `indicado_por` (DEC-025).
- **A incorporadora:** compra várias unidades e informa o `morador_final` de cada uma **antes da entrega** (DEC-025);
  no caso do arquiteto, é ele quem informa o morador final do cliente dele (DEC-025).
  É **uma proposta por empreendimento**, com as unidades listadas, e **cada unidade vira uma casa**, com a própria
  Central e o próprio morador final (DEC-103).
- **Depois da venda,** a incorporadora e o arquiteto não veem nada, nem o andamento da instalação (DEC-025).
- A casa passa a **vendida** ([casa.md](casa.md), seção 7). A venda grava o **endereço da obra** (`endereco_obra`)
  depois do aceite, ou antes, só para a visita técnica; sem venda, ele sai pelo prazo de quem não comprou (DEC-105). O **administrador**, ao registrar a venda, escolhe um instalador credenciado e abre o
  acesso dele só àquela casa, pelo **painel da AVX** (DEC-030, DEC-104). O instalador lê o nome e o celular do morador
  final e o endereço da obra, até a entrega (DEC-034, DEC-105); o projeto do simulador não vai a ele.

## 6. O que a venda nunca faz

- **Nunca** vê nada das casas (DEC-029).
- **Nunca** usa o WhatsApp no site; o canal digital de entrada é o formulário (padrão do `avxautomacao`).
- **Nunca** promete o que o site não promete: os claims têm redação fechada no `CLAUDE.md` do `avxautomacao` (a
  valorização, só "valorização estimada de até 11,3%*", nunca como garantia).
- **Nunca** guarda o cadastro além dos prazos da DEC-031.

## 7. As perguntas frequentes e os guias (o que a busca e a IA leem)

Muita gente chega ao site pela pergunta que fez ao Google ou a um assistente de IA (ChatGPT, Perplexity, Claude,
Gemini), e não pelo nome da AVX. Os clientes do RXSync chegaram assim. Por isso o site responde, com fonte, às
perguntas de quem vai morar numa casa automatizada e de quem projeta essa casa, no mesmo padrão do site do RXSync
(DEC-203; a pesquisa em [`docs/design/pesquisa-geo.md`](../design/pesquisa-geo.md)).

| O quê | Onde fica | De onde vem o texto | Quem lê |
| --- | --- | --- | --- |
| **As perguntas frequentes** | No Início do site, logo antes do formulário; também nos dados estruturados da página | Do conhecimento da Maria ([`maria/conhecimento.md`](../../maria/conhecimento.md)): as respostas com "site: sim" (a Maria e o site dizem o mesmo) e "site: só" (só o site) | Visitante, busca e IA |
| **Os guias** | Uma página por guia, mais a página Guias, que junta todos por tema: para a sua casa, para arquitetos e tecnologia | Escritos para o site, com as fontes no fim de cada um | Visitante, busca e IA |
| **O robots e o sitemap** | Na raiz do site | Os robôs de busca e de IA nomeados e liberados; o de treino que não respeita o site, barrado | Robôs |

- **O caminho do visitante:** da pergunta ao guia (0 toque, ele chega pela busca), do guia à resposta (lida na
  página), do guia ao formulário ("Iniciar Projeto", 1 toque) e do Início às perguntas ("Dúvidas", 1 toque). Cada
  pergunta abre e fecha com 1 toque. Do guia a outro guia, 1 toque ("Leia também").
- **Uma chamada só:** o guia e as perguntas levam ao formulário do site, como todo o site; nada de WhatsApp.
- **O que fica fora** da busca e da IA: a demonstração do App AVX (`app.html`), os protótipos e o material de vendas,
  que vai por link (os três sem indexação; o robots barra os protótipos e o material e libera a demonstração, para o
  robô ler o noindex dela).
- **O texto segue o padrão de marca** do `CLAUDE.md` do `avxautomacao`: os claims com a redação fechada, nada de
  preço, número, cliente, projeto ou certificação inventados, e marca de terceiro só como compatibilidade.
- **Mudar uma pergunta frequente** é mudar a resposta no conhecimento da Maria, por PR aqui, e copiar a lista para o
  site no PR de lá (`node scripts/maria_conhecimento.mjs --faq`), com a ordem do Merge: este primeiro.
- **Um guia entra como rascunho** (a página existe, mas fica fora da busca, do sitemap, da página Guias e do menu), um
  PR por guia; o último PR do trabalho publica todos juntos.
- **Nada é coletado:** os guias não têm Google Analytics nem cookie; o Início continua com o aviso de cookies que já
  tinha.

## Os toques, juntos

| Ação | Quem | Conta |
| --- | --- | --- |
| Criar um ambiente no simulador | Visitante | 2 |
| Somar um aparelho | Visitante | 1 por unidade |
| Baixar o resumo em PDF | Visitante | 2 (o resumo, baixar) |
| Do resumo ao pedido de proposta enviado | Visitante | 2 (solicitar, enviar), mais os campos do formulário |
| Responder ao pedido | O Jean, hoje (DEC-065) | No e-mail do `sac@` |
| Do Início a uma pergunta frequente respondida | Visitante | 2 (Dúvidas, a pergunta) |
| Do guia ao formulário | Visitante | 1 (Iniciar Projeto), mais os campos do formulário |

A meta da DEC-013 é a do uso da casa. No site, a conta mostra só que o caminho do simulador ao pedido não tem passo
sobrando.

## Questões abertas para o Jean

Nenhuma neste documento (as do material de vendas, que leva ao formulário, estão no [material.md](material.md)). As Q-124 a Q-131 viraram as DEC-098 a DEC-105; as do cadastro no banco estão no
[plano](../planos/cadastro-clientes.md) (Q-132 a Q-134).
