# Plano: o projeto inteiro da AVX, até o produto pronto para a primeira casa de cliente

O plano de tudo o que falta para a AVX funcionar de ponta a ponta, para o Jean, o orquestrador e as sessões do Claude.
Escrito em 02/12/2026, com a decisão do Jean de montar **o projeto inteiro agora, todas as peças, integralmente**, sem
sobrar nada no fim (DEC-107), até o produto pronto para a primeira casa de cliente. **O teste do Jean não é etapa**
(DEC-196): quando uma parte fica pronta, a sessão diz "pode testar" no relatório, ele usa e traz o retorno, e o
retorno vira PR. Substitui a regra de a Fase 1 ser só
documentos (DEC-003, na parte das fases) e junta o antigo plano da Fase 2 ([fase-2.md](fase-2.md), o design pelo
ADR 0004), que continua valendo como o passo a passo do design.

O que já existe (em 06/12/2026): o fluxograma inteiro (`docs/fluxo/`); o n8n da AVX com os workflows 00 a 03 e 10 a
12 e o banco `avx` com o cadastro de clientes ([cadastro-clientes.md](cadastro-clientes.md), DEC-106, DEC-118); o
Resend com o domínio da AVX; as pranchetas aprovadas; o App AVX em código; a Central (a configuração e a integração da
AVX, com o mordomo); o portão do App AVX e as regras do túnel; o começo do painel técnico; e o rascunho da Política e
dos Termos do produto. O que espera o Jean montar o Headscale e a Evolution está na seção 4.

## 1. As peças

| # | Peça | O que é | Onde fica | Depende do Jean |
| --- | --- | --- | --- | --- |
| 1 | **O fluxograma que falta** | `frota.md`, `arquitetura.md` e `funcionalidades.md` (etapa 3 do índice #1) | `docs/fluxo/` | Responder às questões |
| 2 | **O cadastro de clientes** | O banco `avx`, o pipeline de SQL, o workflow 10 gravando o contato, a limpeza e a Política nova | Servidor da AVX ([plano](cadastro-clientes.md)) | Criar o usuário, o banco, o esquema e as credenciais; o segredo `DEPLOY_TOKEN` |
| 3 | **O design em HTML** (ADR 0004) | A pesquisa, os tokens e os componentes, as pranchetas do site novo, do App AVX e do painel técnico | O `avxautomacao` (público) e `docs/design/` aqui | Aprovar cada prancheta pelas capturas, no iPad |
| 4 | **O servidor da AVX** | Os workflows das faixas da DEC-057 (o painel, a frota, os avisos, a assinatura) e as tabelas que eles usam | O n8n e o banco `avx` | Nada além das peças 2 e 7 |
| 5 | **A Central** | O Raspberry com o Home Assistant, o Postgres local, o cliente do túnel e o que liga a casa ao App AVX e ao mordomo | Na casa | Nada: o equipamento é escolhido e comprado em cada projeto (DEC-193) |
| 6 | **O App AVX** | As telas da [árvore](../fluxo/arvore.md), do protótipo aprovado ao código | App web instalável: as telas em `app.avxautomacao.com.br`, guardadas no celular; os dados e os comandos, da Central (DEC-120, DEC-137) | Aprovar o protótipo |
| 7 | **O painel técnico** | A frota, os clientes (a venda), as casas vendidas e as visitas | Servidor da AVX | Aprovar o protótipo |
| 8 | **O mordomo** | A OpenAI, as conversas no App AVX e no WhatsApp, as frases prontas (DEC-088) | A Central (direto à OpenAI, DEC-136) e o n8n da AVX | A conta da OpenAI, o projeto do mordomo e a chave de administrador (DEC-146) |
| 9 | **O Headscale e a Evolution** | O túnel da frota (ADR 0010) e o WhatsApp do mordomo (DEC-053) | O projeto `avx` do Dokploy | Montar pelo painel, com o passo a passo do orquestrador; o número do WhatsApp |
| 10 | ~~As compras~~ | Saiu: o teste do Jean não é etapa (DEC-196) | — | — |
| 11 | ~~A instalação de teste~~ | Saiu: o Jean testa cada parte quando ela fica pronta (DEC-196, seção 5) | — | — |
| 12 | **O gêmeo 3D** | A tela do gêmeo (G) no App AVX e a ferramenta com que a equipe da AVX monta o gêmeo pela planta (DEC-115) | O App AVX e o painel técnico | Aprovar o protótipo |
| 13 | **A cobrança** | O sinal e o restante por Pix ou boleto (DEC-101) e a mensalidade (DEC-011, DEC-032), pelo Asaas (DEC-125) | O n8n da AVX e a conta do Asaas | Abrir a conta da AVX no Asaas (seção 4) |
| 14 | **A assinatura pelo gov.br** | O contrato (DEC-100) e o termo de entrega (DEC-112) | Fora do sistema, no começo (DEC-126) | Nada: o cliente e a AVX assinam em cada venda |
| 15 | **As atualizações** | A versão testada antes e liberada para todas de uma vez (DEC-010, DEC-133) | Servidor da AVX e as Centrais | Nada: a versão roda primeiro numa Central só de teste da AVX (DEC-200) |
| 16 | **A Política e os Termos completos** | A [lista jurídica](../juridico/politica-e-termos.md) virando os textos do produto, antes do primeiro cliente | O `avxautomacao` | A revisão jurídica (tarefa do Jean) |

## 2. A ordem

```mermaid
flowchart TD
  F[1. O fluxograma que falta<br/>frota, arquitetura, funcionalidades] --> D[3. O design em HTML<br/>pesquisa, tokens, pranchetas]
  C[2. O cadastro de clientes<br/>banco, SQL, workflow 10, Política] --> S[4. O servidor da AVX<br/>os outros workflows]
  F --> S
  H[9. Headscale e Evolution<br/>o Jean monta] --> CE[5. A Central<br/>Home Assistant, Postgres, túnel]
  F --> CE
  D --> APP[6. O App AVX]
  D --> P[7. O painel técnico]
  S --> P
  CE --> APP
  O[A conta da OpenAI<br/>o Jean abre] --> M[8. O mordomo]
  CE --> M
  H --> M
  CE --> G3[12. O gêmeo 3D]
  D --> G3
  G3 --> APP
  S --> COB[13. A cobrança<br/>a conta da AVX no Asaas]
  CE --> ON[15. As atualizações]
  F --> J[16. A Política e os Termos<br/>a revisão do Jean]
  APP --> PRONTO[O produto pronto<br/>para a primeira casa de cliente]
  COB --> PRONTO
  ON --> PRONTO
  J --> PRONTO
  P --> PRONTO
  M --> PRONTO
```

O cadastro (peça 2) e o fluxograma (peça 1) andam juntos, porque não dependem um do outro. O Headscale
pode começar já, porque leva tempo.

## 3. Os PRs, em ordem

Cada PR é pequeno, em português, com o revisor independente; o Merge é do orquestrador. Os pares com o `avxautomacao`
dizem a ordem do Merge.

| # | PR | Repositório | Peça | Depende de |
| --- | --- | --- | --- | --- |
| 1 | Este plano, as respostas às Q-132 a Q-142 (DEC-106 a DEC-117) | sistema | — | — |
| 2 | O pipeline de SQL, o `sql/001` e o `sql/002` do cadastro, no lugar da DEC-077 (o workflow 00, a Action, o conferidor; DEC-118) | sistema | 2 | O banco, o usuário e as credenciais (o Jean) |
| 3 | O workflow 10 gravando o contato e o workflow de limpeza | sistema | 2 | O PR 2 publicado |
| 4 | A Política nova (o contato guardado) | site | 2 | Entra no mesmo dia do PR 3 |
| 5 | O `frota.md` (com o painel técnico e a seção "Clientes") | sistema | 1 | — |
| 6 | O `arquitetura.md` (casa e nuvem, o App AVX, o acesso de fora, o caminho do mordomo e do resumo dos números) | sistema | 1 | — |
| 7 | O `funcionalidades.md` e a conferência final do fluxograma | sistema | 1 | PRs 5 e 6 |
| 8 | A pesquisa de design (com as fontes e as datas) | sistema | 3 | PR 7 |
| 9 | Os tokens e os componentes | site | 3 | PR 8 |
| 10 | As pranchetas do App AVX, uma seção por PR (o índice em [`docs/design/pranchetas.md`](../design/pranchetas.md)): aprovadas a Casa, Cenas, Segurança, Ajustes e o mordomo (DEC-149 a DEC-170); a do gêmeo, depois do teste num Android (DEC-144) | site e sistema (as capturas) | 3 | PR 9 |
| 11 | As pranchetas do painel técnico: aprovadas (DEC-160); a prancheta sai do site no PR 16 | site | 3 | PR 9 |
| 12 | As pranchetas do site novo: aprovadas (DEC-161); a prancheta sai do site no PR 18 | site | 3 | PR 9 |
| 13 | A Central: a configuração do Home Assistant, o Postgres local e o túnel, na pasta [`central/`](../../central/LEIA-ME.md) (DEC-121, DEC-163); os arquivos estão prontos, e a montagem numa Central espera o Headscale | sistema | 5 | PR 6, o ADR 0013 (DEC-141) e o Headscale |
| 14 | O servidor: o portão do App AVX e as regras do túnel saíram em [`servidor/`](../../servidor/LEIA-ME.md) (DEC-204), à espera do Headscale, do DNS e do Compose montados pelo Jean; vêm os workflows da frota, dos avisos e da assinatura (a mensalidade que chega à Central) | sistema | 4 | PRs 5 e 6, o ADR 0013 (DEC-141), o DNS (seção 4) e o PR 14a |
| 14a | O plano das tabelas `projetos_casa` e `numeros_resumo`, com a linha nova na Política (DEC-140): [projeto-da-casa.md](projeto-da-casa.md), aprovado (DEC-162) | sistema | 4 | — |
| 15 | O App AVX, uma seção por PR, a partir das pranchetas aprovadas, na pasta [`app/`](../../app/LEIA-ME.md) (DEC-120, DEC-171): a Casa, Cenas, Segurança, Ajustes e a conversa com o mordomo saíram, com a Central simulada e o mordomo simulado; vem a integração da AVX no Home Assistant, que liga o app à Central de verdade: o fluxo dela está no [`integracao.md`](../fluxo/integracao.md), e o código em [`central/integracao/`](../../central/integracao/LEIA-ME.md): o núcleo, a porta, a ligação ao Home Assistant e o banco local saíram (DEC-194), a `CentralReal`, com a entrada pelo link (DEC-201), e, dos Ajustes, as pessoas e os convites (DEC-206), as regras, os avisos, os consentimentos, o que o mordomo lembra e os sinais técnicos da Central (DEC-208 a DEC-212); vem o que o estado da casa ainda não traz (mandar os avisos e "A casa agiu") | sistema, numa pasta própria (DEC-120) | 6 | PRs 10 e 13 |
| 16 | O painel técnico, a partir das pranchetas aprovadas, na pasta [`painel/`](../../painel/LEIA-ME.md), uma seção por PR (DEC-213): o Início e as Centrais saíram, com a frota simulada; vêm as outras seções, a entrada da equipe e a frota de verdade | sistema e site | 7 | PRs 11 e 14 |
| 17 | O mordomo: a Central, a chave de cada casa e os workflows 20, pelo plano [`mordomo.md`](mordomo.md) (DEC-215): a conversa por texto (DEC-216), a voz e a foto (DEC-217), a chave recebida pela Central (DEC-218), o WhatsApp na Central (DEC-219) e a Evolution sem gravar as conversas (DEC-220) saíram; os workflows da chave e do WhatsApp vêm quando o n8n estiver no túnel (seção 4 do plano) | sistema | 8 | PRs 6 e 13, a DEC-146, a OpenAI e a Evolution |
| 18 | O site novo | site | 3 | PR 12 |
| 19 | O gêmeo 3D: a tela no App AVX e a ferramenta da equipe | sistema | 12 | PRs 10, 11 e 13 |
| 20 | A cobrança: o sinal, o restante e a mensalidade | sistema | 13 | PR 14 e a conta de teste do Asaas |
| 21 | As atualizações: a versão, a Central de teste da AVX (DEC-200), a liberação para todas e a volta sozinha | sistema | 15 | PRs 13 e 14 |
| 22 | A Política e os Termos do produto: o rascunho saiu em [`docs/juridico/`](../juridico/politica-de-privacidade-produto.md) (a [Política](../juridico/politica-de-privacidade-produto.md) e os [Termos](../juridico/termos-de-uso-produto.md)), as decisões de negócio dele foram tomadas (DEC-164), e a página no site espera a revisão jurídica | sistema, depois site | 16 | PRs 6 e 7, e a revisão jurídica |
| 23 | ~~A instalação de teste~~: saiu (DEC-196); o retorno do teste do Jean vira PR quando ele trouxer | — | — | — |

## 4. O que o Jean compra e faz à mão (o detalhe)

Aqui fica o passo a passo de cada tarefa. **A lista do que falta é a Issue "Tarefas do Jean" do `saas-standards`
(saas-standards#2, ADR 0015)**, que só o orquestrador escreve; esta seção não é lista de pendências.

**Para comprar:** nada como etapa do projeto (DEC-196). Os modelos que o Jean escolheu para testar em casa estão na
[lista de compras](lista-de-compras.md), como registro, para quando ele quiser; o equipamento de cada cliente é escolhido
em cada projeto (DEC-193).

**Para fazer à mão** (sempre com o passo a passo do orquestrador; o Dokploy fica sem MCP, ADR 0005):

1. O usuário `avx_n8n`, o banco `avx` e o esquema `avx`, e a credencial `Postgres (cadastro AVX)` no n8n (DEC-106).
   **Feito** em 02/12/2026.
2. A variável `NODE_FUNCTION_ALLOW_BUILTIN=crypto` no `environment:` do serviço **`n8n`** do Compose (não no do
   `postgres`), a credencial `Token do deploy (GitHub)` no n8n e o segredo `DEPLOY_TOKEN` no GitHub (o passo a passo
   está em [`sql/LEIA-ME.md`](../../sql/LEIA-ME.md)). **Feito** em 02/12/2026; a variável foi para o serviço certo em 03/12/2026, e a
   publicação aplicou o `sql/001` e o `sql/002`.
3. O **Headscale** no projeto `avx` do Dokploy (ADR 0010), no **endereço automático do Dokploy**, como o n8n, sem
   nome no DNS (DEC-163), com as regras do ADR 0013 (DEC-141) num arquivo deste repositório, e a **chave da API** dele
   só como credencial do n8n, para o n8n saber se cada Central está ligada (DEC-139).
4. A **Evolution** no projeto `avx` e o número do WhatsApp do mordomo (DEC-053).
5. A **conta da OpenAI** da AVX (ADR 0011, item 3), com **um projeto só do mordomo** e a **chave de administrador**,
   só como credencial do n8n, para criar e apagar a chave de cada Central (DEC-136, DEC-146).
6. A **conta da AVX no Asaas** (DEC-125), só da AVX, como a do RXSync:
   - **o quê:** a conta de pessoa jurídica no Asaas, com o CNPJ e os documentos da AVX, e a conta bancária para os
     saques;
     depois da aprovação, a **chave da API** (só no n8n da AVX, como credencial, nunca no GitHub) e o **token dos avisos
     de pagamento** (o webhook);
   - **quando:** a conta de teste do Asaas (o ambiente de testes dele) antes do PR 20, para a sessão construir a
     cobrança sem dinheiro de verdade; a conta de produção antes do primeiro cliente. A tarefa está na
     saas-standards#2. É a conta da AVX: o Asaas de produção do RXSync é outra conta, de outro projeto.
7. Saiu (DEC-196): o contrato e o termo de entrega da casa do Jean. O gov.br vale para os clientes (DEC-126).
8. A **revisão jurídica** da Política e dos Termos do produto, antes do primeiro cliente (`docs/juridico/`).
9. Aprovar as pranchetas do design pelas capturas, no iPad. **Feito** em 03/12/2026 (DEC-149 a DEC-161 e DEC-170),
   menos a do gêmeo 3D, que espera o teste num Android de entrada.
10. Saiu (DEC-196): montar a Central e fazer a entrega a si mesmo. O Jean testa cada parte quando ela fica pronta (seção 5).
11. O **DNS do `avxautomacao.com.br`**, uma vez, no painel onde o domínio está, com o passo a passo do orquestrador
    (DEC-137, DEC-130). Entram:
    - `app.avxautomacao.com.br`, apontando para a VPS (o portão do App AVX);
    - `painel.avxautomacao.com.br`, apontando para a VPS (o painel da AVX);
    - a **delegação de `casa.avxautomacao.com.br`** (ou, no mínimo, do `_acme-challenge.casa.avxautomacao.com.br`) para
      uma zona separada, com uma chave que só alcança essa zona, guardada só no servidor (o serviço que pede o
      certificado a lê do ambiente dele no Dokploy). Assim, a chave não alcança o site nem o e-mail (`sac@`,
      `privacidade@`). Com ela, o servidor pede e renova sozinho o certificado de todos os nomes debaixo de
      `casa.avxautomacao.com.br`;
    - para onde aponta o nome de cada Central (`<código>.casa.avxautomacao.com.br`) é o **registro
      público** com o endereço da Central na rede da casa (DEC-145), que o servidor escreve pela mesma chave, nunca à
      mão.

    Nunca o nome de um cliente num nome do DNS nem no certificado (os certificados ficam num registro público). O
    site (`avxautomacao.com.br`) não muda.

## 5. O teste do Jean

O teste do Jean não é etapa do projeto nem código (DEC-196). Ele testa naturalmente, como testa a Maria: quando uma
parte fica pronta, a sessão diz no relatório "pode testar X", com um "como testar" curto; ele usa e traz o retorno, e o
retorno vira PR. Nada de código, teste automatizado ou workflow é feito só para a casa dele: o que ele testa é o que o
cliente recebe.

## 6. Riscos

- **Tudo ao mesmo tempo** é muita coisa aberta: o índice #1 mostra a ordem, e o que espera o Jean está na saas-standards#2
  (ADR 0015), para nada ficar parado sem dono.
- **Código antes do fluxograma fechado:** só o cadastro (peça 2), cujo fluxo já está decidido (DEC-098 a DEC-105),
  começa antes do PR 7; o resto espera a peça que o desenha.
- **O teste do Jean usa a casa de verdade dele:** os dados dela são dados pessoais de verdade (LGPD), e nada deles
  entra em PR, Issue, commit ou log, também no retorno do teste.

## Questões abertas para o Jean

Nenhuma. A Q-212 virou a DEC-200.
