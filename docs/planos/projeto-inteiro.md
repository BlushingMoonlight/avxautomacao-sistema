# Plano: o projeto inteiro da AVX, até a instalação de teste na casa do Jean

O plano de tudo o que falta para a AVX funcionar de ponta a ponta, para o Jean, o orquestrador e as sessões do Claude.
Escrito em 02/12/2026, com a decisão do Jean de montar **o projeto inteiro agora, todas as peças, integralmente**, até
uma **instalação de teste na casa dele**, sem sobrar nada no fim (DEC-107). Substitui a regra de a Fase 1 ser só
documentos (DEC-003, na parte das fases) e junta o antigo plano da Fase 2 ([fase-2.md](fase-2.md), o design pelo
ADR 0004), que continua valendo como o passo a passo do design.

O que já existe: o fluxograma até o `instalacao.md` (`docs/fluxo/`), o n8n da AVX com os workflows 01 e 10, o Resend
com o domínio da AVX e o plano do cadastro de clientes aprovado ([cadastro-clientes.md](cadastro-clientes.md),
DEC-106).

## 1. As peças

| # | Peça | O que é | Onde fica | Depende do Jean |
| --- | --- | --- | --- | --- |
| 1 | **O fluxograma que falta** | `frota.md`, `arquitetura.md` e `funcionalidades.md` (etapa 3 do índice #1) | `docs/fluxo/` | Responder às questões |
| 2 | **O cadastro de clientes** | O banco `avx`, o pipeline de SQL, o workflow 10 gravando o contato, a limpeza e a Política nova | Servidor da AVX ([plano](cadastro-clientes.md)) | Criar o usuário, o banco, o esquema e as credenciais; o segredo `DEPLOY_TOKEN` |
| 3 | **O design em HTML** (ADR 0004) | A pesquisa, os tokens e os componentes, as pranchetas do site novo, do App AVX e do painel técnico | O `avxautomacao` (público) e `docs/design/` aqui | Aprovar cada prancheta pelas capturas, no iPad |
| 4 | **O servidor da AVX** | Os workflows das faixas da DEC-057 (o painel, a frota, os avisos, a assinatura) e as tabelas que eles usam | O n8n e o banco `avx` | Nada além das peças 2 e 7 |
| 5 | **A Central** | O Raspberry com o Home Assistant, o Postgres local, o cliente do túnel e o que liga a casa ao App AVX e ao mordomo | Na casa | Comprar o equipamento (peça 9) |
| 6 | **O App AVX** | As telas da [árvore](../fluxo/arvore.md), do protótipo aprovado ao código | App web instalável: as telas em `app.avxautomacao.com.br`, guardadas no celular; os dados e os comandos, da Central (DEC-120, DEC-137) | Aprovar o protótipo |
| 7 | **O painel técnico** | A frota, os clientes (a venda), as casas vendidas e as visitas | Servidor da AVX | Aprovar o protótipo |
| 8 | **O mordomo** | A OpenAI, as conversas no App AVX e no WhatsApp, as frases prontas (DEC-088) | A Central (direto à OpenAI, DEC-136) e o n8n da AVX | A conta da OpenAI, o projeto do mordomo e a chave de administrador (DEC-146) |
| 9 | **O Headscale e a Evolution** | O túnel da frota (ADR 0010) e o WhatsApp do mordomo (DEC-053) | O projeto `avx` do Dokploy | Montar pelo painel, com o passo a passo do orquestrador; o número do WhatsApp |
| 10 | **As compras e o trabalho à mão** | O equipamento da Central e os aparelhos da casa de teste | — | Comprar e montar (seção 4) |
| 11 | **A instalação de teste** | A casa do Jean, pelo [instalacao.md](../fluxo/instalacao.md), até a entrega e as [jornadas](../fluxo/jornadas.md) | A casa do Jean | Estar na casa |
| 12 | **O gêmeo 3D** | A tela do gêmeo (G) no App AVX e a ferramenta com que a equipe da AVX monta o gêmeo pela planta (DEC-115) | O App AVX e o painel técnico | Aprovar o protótipo |
| 13 | **A cobrança** | O sinal e o restante por Pix ou boleto (DEC-101) e a mensalidade (DEC-011, DEC-032), pelo Asaas (DEC-125) | O n8n da AVX e a conta do Asaas | Abrir a conta da AVX no Asaas (seção 4) |
| 14 | **A assinatura pelo gov.br** | O contrato (DEC-100) e o termo de entrega (DEC-112) | Fora do sistema, no começo (DEC-126) | Assinar pelo gov.br |
| 15 | **As atualizações** | A versão testada numa casa de teste e liberada para todas de uma vez (DEC-010, DEC-133) | Servidor da AVX e as Centrais | A casa de teste é a dele (DEC-127) |
| 16 | **A Política e os Termos completos** | A [lista jurídica](../juridico/politica-e-termos.md) virando os textos do produto, antes do primeiro cliente | O `avxautomacao` | A revisão jurídica (tarefa do Jean) |

## 2. A ordem

```mermaid
flowchart TD
  F[1. O fluxograma que falta<br/>frota, arquitetura, funcionalidades] --> D[3. O design em HTML<br/>pesquisa, tokens, pranchetas]
  C[2. O cadastro de clientes<br/>banco, SQL, workflow 10, Política] --> S[4. O servidor da AVX<br/>os outros workflows]
  F --> S
  H[9. Headscale e Evolution<br/>o Jean monta] --> CE[5. A Central<br/>Home Assistant, Postgres, túnel]
  K[10. As compras<br/>o Jean compra] --> CE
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
  APP --> T[11. A instalação de teste<br/>na casa do Jean]
  COB --> T
  ON --> T
  J --> T
  P --> T
  M --> T
```

O cadastro (peça 2) e o fluxograma (peça 1) andam juntos, porque não dependem um do outro. As compras e o Headscale
podem começar já, porque levam tempo.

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
| 13 | A Central: a configuração do Home Assistant, o Postgres local e o túnel, na pasta [`central/`](../../central/LEIA-ME.md) (DEC-121, DEC-163); os arquivos estão prontos, e a montagem espera o Headscale e as compras | sistema | 5 | PR 6, o ADR 0013 (DEC-141), o Headscale e as compras |
| 14 | Os workflows do servidor: a frota, os avisos, a assinatura, o portão do App AVX | sistema | 4 | PRs 5 e 6, o ADR 0013 (DEC-141), o DNS (seção 4) e o PR 14a |
| 14a | O plano das tabelas `projetos_casa` e `numeros_resumo`, com a linha nova na Política (DEC-140): [projeto-da-casa.md](projeto-da-casa.md), aprovado (DEC-162) | sistema | 4 | — |
| 15 | O App AVX, uma seção por PR, a partir das pranchetas aprovadas, na pasta [`app/`](../../app/LEIA-ME.md) (DEC-120, DEC-171): a Casa, Cenas, Segurança, Ajustes e a conversa com o mordomo saíram, com a Central simulada e o mordomo simulado; vem a integração da AVX no Home Assistant, que liga o app à Central de verdade: o fluxo dela está no [`integracao.md`](../fluxo/integracao.md), e o código em [`central/integracao/`](../../central/integracao/LEIA-ME.md): o núcleo, a porta, a ligação ao Home Assistant e o banco local saíram (DEC-194); a `CentralReal` vem em seguida | sistema, numa pasta própria (DEC-120) | 6 | PRs 10 e 13 |
| 16 | O painel técnico, a partir das pranchetas aprovadas | sistema e site | 7 | PRs 11 e 14 |
| 17 | O mordomo: a Central, a chave de cada casa e os workflows 20 | sistema | 8 | PRs 6 e 13, a DEC-146, a OpenAI e a Evolution |
| 18 | O site novo | site | 3 | PR 12 |
| 19 | O gêmeo 3D: a tela no App AVX e a ferramenta da equipe | sistema | 12 | PRs 10, 11 e 13 |
| 20 | A cobrança: o sinal, o restante e a mensalidade | sistema | 13 | PR 14 e a conta de teste do Asaas |
| 21 | As atualizações: a versão, a casa de teste, a liberação para todas e a volta sozinha | sistema | 15 | PRs 13 e 14 |
| 22 | A Política e os Termos do produto: o rascunho saiu em [`docs/juridico/`](../juridico/politica-de-privacidade-produto.md) (a [Política](../juridico/politica-de-privacidade-produto.md) e os [Termos](../juridico/termos-de-uso-produto.md)), as decisões de negócio dele foram tomadas (DEC-164), e a página no site espera a revisão jurídica | sistema, depois site | 16 | PRs 6 e 7, e a revisão jurídica |
| 23 | A instalação de teste: o roteiro, o que deu certo e o que mudar | sistema | 11 | Todos acima |

## 4. O que o Jean compra e faz à mão (o detalhe)

Aqui fica o passo a passo de cada tarefa. **A lista do que falta é a Issue "Tarefas do Jean" do `saas-standards`
(saas-standards#2, ADR 0015)**, que só o orquestrador escreve; esta seção não é lista de pendências.

**Para comprar** (a lista fechada, com os modelos e os preços, vem num PR para o Jean aprovar, DEC-122; a pesquisa e as recomendações estão na [lista de compras](lista-de-compras.md), com os modelos escolhidos na DEC-185; falta o número da Anatel, pedido pelo Jean; a lista é a da casa de teste, e não a ficha do produto, DEC-193):

- a Central: **Raspberry Pi 5 de 8 GB**, **SSD**, **nobreak pequeno** (DEC-006; o rádio Zigbee saiu pela DEC-181), mais a
  fonte e a caixa;
- os aparelhos da casa de teste, do catálogo do site (um de cada categoria que ele queira testar);
- uma fechadura com biometria compatível, se quiser testar a porta (DEC-014).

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
7. Assinar pelo **gov.br**, no portal, o contrato e o termo de entrega da casa de teste (DEC-126).
8. A **revisão jurídica** da Política e dos Termos do produto, antes do primeiro cliente (`docs/juridico/`).
9. Aprovar as pranchetas do design pelas capturas, no iPad. **Feito** em 03/12/2026 (DEC-149 a DEC-161 e DEC-170),
   menos a do gêmeo 3D, que espera o teste num Android de entrada.
10. Montar a Central e a casa de teste, e fazer a entrega a si mesmo.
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

## 5. A instalação de teste

A casa do Jean faz todo o caminho do [instalacao.md](../fluxo/instalacao.md): a Central preparada na base (DEC-110), a
montagem da casa (DEC-116), as cenas de entrega, os testes, o projeto da casa guardado pela AVX (DEC-113) e a entrega
pelo código (DEC-111). Depois, as [jornadas](../fluxo/jornadas.md) uma a uma, e o que não funcionar vira questão ou PR.
Nela, o Jean é instalador e titular ao mesmo tempo, como exceção da casa de teste (DEC-123), e ela é também a casa
de teste das atualizações (DEC-127, DEC-133).

## 6. Riscos

- **Tudo ao mesmo tempo** é muita coisa aberta: o índice #1 mostra a ordem, e o que espera o Jean está na saas-standards#2
  (ADR 0015), para nada ficar parado sem dono.
- **Código antes do fluxograma fechado:** só o cadastro (peça 2), cujo fluxo já está decidido (DEC-098 a DEC-105),
  começa antes do PR 7; o resto espera a peça que o desenha.
- **A casa de teste é a casa de verdade do Jean:** os dados dela são dados pessoais de verdade (LGPD), e nada deles
  entra em PR, Issue, commit ou log.

## Questões abertas para o Jean

Nenhuma. As Q-143 a Q-146 e as Q-148 a Q-151 viraram as DEC-120 a DEC-123 e DEC-125 a DEC-128.
