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
| 6 | **O App AVX** | As telas da [árvore](../fluxo/arvore.md), do protótipo aprovado ao código | Servido pela Central (Q-143) | Aprovar o protótipo |
| 7 | **O painel técnico** | A frota, os clientes (a venda), as casas vendidas e as visitas | Servidor da AVX | Aprovar o protótipo |
| 8 | **O mordomo** | A OpenAI, as conversas no App AVX e no WhatsApp, as frases prontas (DEC-088) | A Central e o n8n da AVX | A conta da OpenAI e a chave |
| 9 | **O Headscale e a Evolution** | O túnel da frota (ADR 0010) e o WhatsApp do mordomo (DEC-053) | O projeto `avx` do Dokploy | Montar pelo painel, com o passo a passo do orquestrador; o número do WhatsApp |
| 10 | **As compras e o trabalho à mão** | O equipamento da Central e os aparelhos da casa de teste | — | Comprar e montar (seção 4) |
| 11 | **A instalação de teste** | A casa do Jean, pelo [instalacao.md](../fluxo/instalacao.md), até a entrega e as [jornadas](../fluxo/jornadas.md) | A casa do Jean | Estar na casa |
| 12 | **O gêmeo 3D** | A tela do gêmeo (G) no App AVX e a ferramenta com que a equipe da AVX monta o gêmeo pela planta (DEC-115) | O App AVX e o painel técnico | Aprovar o protótipo |
| 13 | **A cobrança** | O sinal e o restante por Pix ou boleto (DEC-101) e a mensalidade (DEC-011, DEC-032) | Servidor da AVX (Q-148) | Abrir a conta de pagamento da AVX (ADR 0011, item 3) |
| 14 | **A assinatura pelo gov.br** | O contrato (DEC-100) e o termo de entrega (DEC-112) | Fora do sistema (Q-149) | Assinar pelo gov.br |
| 15 | **As atualizações em ondas** | A versão testada numa casa de teste e liberada em ondas (DEC-010) | Servidor da AVX e as Centrais | Nada além da casa de teste (Q-150) |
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
  S --> COB[13. A cobrança<br/>a conta de pagamento do Jean]
  CE --> ON[15. As atualizações em ondas]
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
| 10 | As pranchetas do App AVX, uma seção por PR | site | 3 | PR 9 |
| 11 | As pranchetas do painel técnico | site | 3 | PR 9 |
| 12 | As pranchetas do site novo | site | 3 | PR 9 |
| 13 | A Central: a configuração do Home Assistant, o Postgres local e o túnel, num repositório ou pasta própria (Q-144) | sistema | 5 | PR 6, o Headscale e as compras |
| 14 | Os workflows do servidor: a frota, os avisos, a assinatura | sistema | 4 | PRs 5 e 6 |
| 15 | O App AVX, uma seção por PR, a partir das pranchetas aprovadas | sistema ou Central (Q-143) | 6 | PRs 10 e 13 |
| 16 | O painel técnico, a partir das pranchetas aprovadas | sistema e site | 7 | PRs 11 e 14 |
| 17 | O mordomo: a Central e os workflows 20 | sistema | 8 | PRs 6 e 13, a OpenAI e a Evolution |
| 18 | O site novo | site | 3 | PR 12 |
| 19 | O gêmeo 3D: a tela no App AVX e a ferramenta da equipe | sistema | 12 | PRs 10, 11 e 13 |
| 20 | A cobrança: o sinal, o restante e a mensalidade | sistema | 13 | PR 14 e a conta de pagamento |
| 21 | As atualizações em ondas: a versão, a casa de teste e a liberação | sistema | 15 | PRs 13 e 14 |
| 22 | A Política e os Termos do produto | site | 16 | PRs 6 e 7, e a revisão jurídica |
| 23 | A instalação de teste: o roteiro, o que deu certo e o que mudar | sistema | 11 | Todos acima |

## 4. O que o Jean compra e faz à mão

**Para comprar** (a lista fechada é a Q-145):

- a Central: **Raspberry Pi 5 de 8 GB**, **SSD**, **nobreak pequeno** e **rádio Zigbee dedicado** (DEC-006), mais a
  fonte e a caixa;
- os aparelhos da casa de teste, do catálogo do site (um de cada categoria que ele queira testar);
- uma fechadura com biometria compatível, se quiser testar a porta (DEC-014).

**Para fazer à mão** (sempre com o passo a passo do orquestrador; o Dokploy fica sem MCP, ADR 0005):

1. O usuário `avx_n8n`, o banco `avx` e o esquema `avx`, e a credencial `Postgres (cadastro AVX)` no n8n (DEC-106).
2. A credencial `Token do deploy (GitHub)` no n8n e o segredo `DEPLOY_TOKEN` no GitHub (o PR 2 traz o passo a passo).
3. O **Headscale** no projeto `avx` do Dokploy (ADR 0010).
4. A **Evolution** no projeto `avx` e o número do WhatsApp do mordomo (DEC-053).
5. A **conta da OpenAI** da AVX e a chave (ADR 0011, item 3).
6. A **conta de pagamento** da AVX, para o Pix, o boleto e a mensalidade (Q-148; ADR 0011, item 3: enquanto ela não
   existir, a dependência fica como pendência no `BACKLOG.md` do `saas-standards`, pelo orquestrador).
7. Assinar pelo **gov.br** o contrato e o termo de entrega da casa de teste (Q-149).
8. A **revisão jurídica** da Política e dos Termos do produto, antes do primeiro cliente (`docs/juridico/`).
9. Aprovar as pranchetas do design pelas capturas, no iPad.
10. Montar a Central e a casa de teste, e fazer a entrega a si mesmo.

## 5. A instalação de teste

A casa do Jean faz todo o caminho do [instalacao.md](../fluxo/instalacao.md): a Central preparada na base (DEC-110), a
montagem da casa (DEC-116), as cenas de entrega, os testes, o projeto da casa guardado pela AVX (DEC-113) e a entrega
pelo código (DEC-111). Depois, as [jornadas](../fluxo/jornadas.md) uma a uma, e o que não funcionar vira questão ou PR.
O papel do Jean nela é a Q-146.

## 6. Riscos

- **Tudo ao mesmo tempo** é muita coisa aberta: o índice #1 mostra a ordem e o que espera o Jean, para nada ficar
  parado sem dono.
- **Código antes do fluxograma fechado:** só o cadastro (peça 2), cujo fluxo já está decidido (DEC-098 a DEC-105),
  começa antes do PR 7; o resto espera a peça que o desenha.
- **A casa de teste é a casa de verdade do Jean:** os dados dela são dados pessoais de verdade (LGPD), e nada deles
  entra em PR, Issue, commit ou log.

## Questões abertas para o Jean

Também em [questoes-abertas.md](../questoes-abertas.md).

- **Q-143** Onde o App AVX roda?
  *Sugestão:* um app web instalável (PWA), servido pela própria Central: dentro de casa, o celular fala direto com a
  Central, sem internet (DEC-015); de fora, pelo acesso de fora, desenhado no `arquitetura.md`. Sem loja de apps no
  começo; o código fica neste repositório, numa pasta própria.
- **Q-144** Como a Central é montada?
  *Sugestão:* o Home Assistant OS no Raspberry, com o Postgres local como complemento dele (o histórico e as tabelas da
  casa, DEC-009), o cliente do túnel apontado para o Headscale (ADR 0010) e uma integração própria da AVX, que serve o
  App AVX e fala com o mordomo. A configuração fica numa pasta `central/` deste repositório, com o mesmo cuidado do
  `n8n/` (nada de segredo no arquivo).
- **Q-145** Qual a lista de compras da casa de teste?
  *Sugestão:* a Central (Raspberry Pi 5 de 8 GB, SSD de 256 GB, fonte oficial, caixa com ventilação, nobreak pequeno e
  o rádio Zigbee); um AVX-Touchpad, um AVX-H&T, um AVX-MMWave, um AVX-Socket e um AVX-Curtain, se houver cortina;
  um sensor de fumaça e um de abertura; a fechadura, se ele quiser testar a porta. A sessão monta a lista com os modelos
  do catálogo e os preços, num PR, para o Jean aprovar antes de comprar.
- **Q-146** Na instalação de teste, o Jean é o instalador e o titular ao mesmo tempo?
  *Sugestão:* sim, só na casa de teste: como administrador (DEC-029), ele se credencia como instalador (DEC-030), monta a casa e depois se entrega
  a casa pelo código (DEC-111). Fica registrado que é uma exceção da casa de teste.
- **Q-148** Como a AVX cobra o sinal, o restante e a mensalidade?
  *Sugestão:* o sinal e o restante por Pix ou boleto da conta da AVX, conferidos à mão pela venda no começo (DEC-101);
  a mensalidade por uma plataforma de cobrança recorrente com Pix e cartão, numa conta da AVX, ligada ao servidor pelo
  n8n (o pagamento libera ou para o mordomo na nuvem e o acesso de fora, DEC-032, DEC-060). A plataforma entra na
  Política, e a escolha vem num PR com as opções, os preços e a data.
- **Q-149** A assinatura pelo gov.br é integrada ao sistema?
  *Sugestão:* não no começo: o PDF do contrato (e o do termo de entrega) é gerado pelo painel, assinado pelas partes no
  portal do gov.br e guardado no volume do projeto `avx` (DEC-109); o painel anota só a data e o nome do arquivo.
- **Q-150** A casa de teste das ondas de atualização (DEC-010) é a casa do Jean?
  *Sugestão:* sim: toda versão nova roda primeiro na Central da casa do Jean, por pelo menos 7 dias, antes de ir em
  ondas às outras; com mais clientes, entra uma Central só de teste na base da AVX.
- **Q-151** Na unidade sem morador final (DEC-114), quem assina o termo de entrega, e quando começa a garantia?
  *Sugestão:* a incorporadora assina o termo da unidade instalada, e a garantia começa nessa data, como no contrato
  com ela; o morador final, quando informado, só recebe o código de entrada (DEC-111).
