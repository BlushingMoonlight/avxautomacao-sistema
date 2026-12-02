# Plano: o cadastro de clientes no banco do projeto `avx`

O plano para levar o cadastro de clientes da AVX (DEC-022) a um banco próprio, no projeto `avx` do Dokploy (DEC-098,
ADR 0012 do `saas-standards`). Escrito em 02/12/2026, para o Jean aprovar e para o orquestrador montar o passo a passo.

**Situação: aprovado pelo Jean em 02/12/2026 (DEC-106).** O Jean cria o usuário `avx_n8n`, o banco `avx`, o esquema
`avx` e a credencial `Postgres (cadastro AVX)` no n8n. A parte 1 (seção 6) começa no PR que traz o `sql/` e o pipeline
de SQL, e que substitui a DEC-077. O plano é executado por inteiro agora, junto com o resto do projeto (DEC-107,
[projeto-inteiro.md](projeto-inteiro.md)).

O fluxo da venda está no [venda.md](../fluxo/venda.md), e os nomes, na seção 2 do [dados.md](../fluxo/dados.md).

## 1. Onde fica

```mermaid
flowchart LR
  SITE[Formulário do site] --> W10[Workflow 10<br/>n8n da AVX]
  W10 -- e-mail, como hoje --> SAC[sac@, pelo Resend]
  W10 -- grava o contato --> DB[(Banco avx<br/>esquema avx<br/>dono: avx_n8n)]
  subgraph PG[Postgres do modelo n8n with Postgres · projeto avx do Dokploy]
    N8NDB[(Banco do n8n)]
    DB
  end
  PAINEL[Painel da AVX<br/>seção Clientes, Fase 2] -. pelo n8n .-> DB
  LIMPA[Workflow de limpeza<br/>todo dia] --> DB
```

- **O Postgres** é o que vem com o modelo "n8n with Postgres" do projeto `avx` (ADR 0012, item 1). Nenhum Postgres
  novo.
- **O banco `avx`**, separado do banco interno do n8n, com o **usuário `avx_n8n`** como dono do banco e do esquema `avx`
  (sem superusuário, sem criar banco nem usuário). O n8n entra por ele, pelo nome interno do serviço.
- **Sem porta pública e sem Adminer** (ADR 0012, item 3). Quem lê e grava é sempre o n8n.
- **A senha** do `avx_n8n` o Jean gera no gerenciador de senhas e põe só na credencial do n8n (`Postgres (cadastro
  AVX)`); ela nunca entra no repositório.
- **A cópia** é o backup da VPS inteira da Hostinger, com a restauração testada (ADR 0012, item 4).
- **O dado da casa não entra aqui:** ele continua no Postgres local de cada Central (DEC-004; ADR 0012, item 6).

## 2. As tabelas

Cada coluna leva um comentário no SQL, e cada arquivo começa com o cabeçalho (o que é, quem usa, se roda de novo), como
no `toada-sistema`. As regras (gravar um contato, apagar o vencido) ficam em funções do esquema `avx`, e o workflow só
as chama.

| Tabela | O que guarda | Nomes do `dados.md` |
| --- | --- | --- |
| `clientes` | Uma pessoa ou empresa: o nome, o tipo, o celular, o e-mail, o estado e a cidade, quem indicou, o último contato e, só quando há visita técnica antes da venda, o endereço da casa a visitar (DEC-099, DEC-105) | `cliente_nome`, `cliente_tipo`, `cliente_contato`, `cliente_local`, `indicado_por`, `ultimo_contato`, `endereco_obra` |
| `contatos` | Cada envio do formulário: a data, o tipo de projeto, a mensagem e o projeto do simulador | `projeto_simulador` |
| `propostas` | Cada versão: a data, a validade de 15 dias, os valores e o que entra (DEC-100) | `proposta` |
| `vendas` | A proposta aceita: a data do contrato, quem comprou, o sinal e o restante, com as datas de pagamento (DEC-101) | `venda` |
| `casas_vendidas` | Cada casa (uma por unidade da incorporadora, DEC-103): o morador final, o endereço da obra (depois do aceite, ou o da visita, que passa de `clientes` para cá, DEC-105) e o instalador (DEC-104), e a data do termo de entrega, que começa a garantia (DEC-112) | `morador_final`, `endereco_obra`, `termo_entrega` |

O PDF da proposta e o contrato assinado não entram no banco: ficam num volume do projeto `avx` no Dokploy, com o mesmo
backup da VPS e os mesmos prazos, e o banco guarda só o nome do arquivo (DEC-109).

## 3. Quem lê e quem grava

| Quem | Lê | Grava | Base |
| --- | --- | --- | --- |
| Workflow 10 (o formulário) | — | `clientes` e `contatos` (novos ou o `ultimo_contato`) | DEC-098 |
| Venda | o cadastro inteiro (nada da Central, DEC-029) | `clientes`, `propostas`, `vendas` e, em `casas_vendidas`, o morador final e o endereço da obra | DEC-025, DEC-029, DEC-105 |
| Administrador (o Jean) | tudo | o instalador de cada casa vendida | DEC-034, DEC-104 |
| Instalador | só o nome e o celular do morador final e o endereço da obra da casa que instala, até a entrega | — | DEC-034, DEC-105 |
| Incorporadora e arquiteto | nada depois da venda | — | DEC-025 |
| Workflow de limpeza | as datas | apaga o vencido | DEC-031 |
| Workflow 03, o pedido do titular (só o Jean, logado no n8n; DEC-119) | o cadastro de uma pessoa, pelo e-mail | corrige o nome, o celular, a UF ou a cidade; apaga quem não comprou nem indicou quem comprou | LGPD, art. 18 |

O painel da AVX (a seção "Clientes") é desenhado no `frota.md` e construído pelo [plano do projeto
inteiro](projeto-inteiro.md) (DEC-107). Até ele existir, a venda segue pelo e-mail do `sac@`, e o banco só recebe o que o
workflow 10 grava.

## 4. Por quanto tempo (DEC-031)

- **Quem não comprou:** até 2 anos depois do `ultimo_contato`. O workflow de limpeza apaga, todo dia, o cliente, os
  contatos e as propostas vencidos.
- **Quem comprou:** enquanto houver contrato e garantia ("5 anos de garantia com check-ups anuais inclusos"), mais o
  prazo fiscal, de **5 anos depois do fim da garantia** (DEC-108; tarefa jurídica do Jean confirmar). A garantia começa
  na data do termo de entrega (DEC-112).
- **O endereço da obra** sai junto com a casa vendida, pelo mesmo prazo; o da visita, se não houver venda, sai com o
  cliente, pelo prazo de quem não comprou.
- A cópia da VPS guarda o apagado até a cópia girar; a Política diz isso.

**O pedido do titular** (LGPD, art. 18): a pessoa pede pelo `privacidade@`, e o Jean responde pelo workflow 03 (ver,
corrigir ou apagar, pelas funções `avx.ver_cliente`, `avx.corrigir_cliente` e `avx.apagar_cliente`). A resposta vai
**sempre ao e-mail que está no cadastro**, nunca a outro: quem só digitou o e-mail de alguém não recebe os dados dele.
Quem comprou não é apagado pelo pedido (os prazos do contrato e fiscais, DEC-031, DEC-108). O workflow 03 entra no PR 2
desta seção 6.

## 5. A Política

O formulário passa a **guardar o contato**. A Política do site ganha versão nova (2026-12-v5 ou a seguinte) no mesmo
par de PRs que liga a gravação, dizendo:

- o que é guardado (os campos do formulário e o projeto do simulador), onde (no banco da AVX, na Hostinger, no Brasil) e
  por quanto tempo (a seção 4);
- para quê: responder ao pedido e, se a pessoa seguir, fazer a proposta e o contrato (procedimentos preliminares a um
  contrato, art. 7º, V, da LGPD);
- que a pessoa pede para ver, corrigir ou apagar pelo `privacidade@`;
- que nada disso vai a terceiros além dos que a Política já lista.

## 6. A ordem, em PRs (depois da aprovação)

```mermaid
flowchart TD
  A[Jean aprova este plano] --> B[Jean cria o usuário e o banco<br/>pelo terminal do Postgres, com o passo a passo do orquestrador]
  B --> C[Jean cria a credencial Postgres cadastro AVX no n8n]
  C --> P1[PR 1 · avxautomacao-sistema<br/>DEC nova no lugar da DEC-077, sql/001, o workflow 00 que aplica o SQL<br/>e a publicação do SQL nas Actions]
  P1 --> P2[PR 2 · avxautomacao-sistema<br/>o workflow 10 grava o contato e o workflow de limpeza]
  P2 --> P3[PR 3 · avxautomacao<br/>a Política nova]
  P3 --> T[Teste: um contato de mentira<br/>chega ao sac@ e ao banco, e é apagado]
```

1. **PR 1** (DEC-118) traz de volta o que a DEC-077 tirou: o `sql/` (`001_sistema.sql`, o aplicador, e
   `002_cadastro.sql`, as tabelas e as funções), o workflow `00 - Sistema - Aplicar SQL (GitHub)` e o token de
   publicação, como no `toada-sistema`. O passo a passo do Jean está em [`sql/LEIA-ME.md`](../../sql/LEIA-ME.md).
2. **PR 2** (DEC-119) muda o workflow 10 (a partir de uma cópia nova do n8n) para gravar o contato, além do e-mail, e cria o
   workflow de limpeza, na faixa 00 (DEC-057).
3. **PR 3**, no site: a Política nova. **Ordem do Merge:** o PR 1, o PR 2 publicado, e então o PR 3, no mesmo dia em
   que a gravação começa.

## 7. Riscos

- **Dado pessoal de clientes no servidor**, na mesma VPS de todos os projetos (ADR 0011). Se a VPS cair, caem o n8n e o
  cadastro juntos; a cópia depende da Hostinger (ADR 0012).
- **O Postgres do modelo é dividido** pelo n8n e pelo cadastro: carga alta num afeta o outro. O cadastro é pequeno; se
  acontecer, entra um Postgres à parte no mesmo projeto (ADR 0012, item 2).

## 8. O que depende do Jean

- ~~Aprovar este plano~~: aprovado em 02/12/2026 (DEC-106); as Q-132 a Q-134 viraram as DEC-107 a DEC-109.
- Criar o usuário, o banco, o esquema e a credencial `Postgres (cadastro AVX)` no n8n (em andamento, 02/12/2026).
- O segredo `DEPLOY_TOKEN` e a credencial `Token do deploy (GitHub)`, pelo passo a passo do PR da parte 1.

## Questões abertas para o Jean

As Q-132 a Q-134 viraram as DEC-107 a DEC-109. Também em [questoes-abertas.md](../questoes-abertas.md):

- **Q-152** Por quanto tempo fica no cadastro o arquiteto que indicou um cliente (DEC-025), se ele mesmo não comprou?
  *Sugestão:* enquanto o cliente indicado estiver no cadastro (pelo prazo dele), porque o `indicado_por` é parte da
  venda; depois, pelo prazo de quem não comprou. É o que a `avx.limpeza_cadastro` faz até a resposta (DEC-118).
