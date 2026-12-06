# Funcionalidades: a lista única de tudo o que o produto AVX faz

O último documento do fluxograma (etapa 3, Issue #1; peça 1 do [plano do projeto inteiro](../planos/projeto-inteiro.md)).
É a **lista única** de tudo o que o produto faz: cada funcionalidade com quem usa, onde fica (a tela da
[árvore](arvore.md) ou do painel da [frota](frota.md), a conversa ou o workflow), a decisão que a criou e a **peça do
plano** em que ela é construída. Para o Jean conferir que nada ficou de fora e para as sessões do Claude saberem o que
construir.

Toda mudança que acrescenta, tira ou muda uma funcionalidade atualiza esta lista no mesmo PR, como o resto do
fluxograma (a regra do `saas-standards` e do [LEIA-ME.md](LEIA-ME.md)). Sem visual.

**O estado:** **construída** (no ar), **desenhada** (no fluxograma, esperando a peça) ou **depende de questão** (uma
questão aberta decide como ela funciona ou por onde passa). As peças são as da seção 1 do
[plano](../planos/projeto-inteiro.md); "antes do plano" é o que já estava no ar antes dele.

## 1. A casa no dia a dia (App AVX, keypad, voz)

| # | Funcionalidade | Quem | Onde | Base | Peça | Estado |
| --- | --- | --- | --- | --- | --- | --- |
| F-001 | Ligar uma cena (favorita, da lista, pelo keypad, pela voz) | T, M, L (só nos ambientes liberados) | I, C, C1; keypad; M | DEC-007, DEC-067, DEC-150 | 5, 6 | desenhada |
| F-002 | Acender, apagar e ajustar um aparelho | T, M, L | A1, A2; M | DEC-006, DEC-007 | 5, 6 | desenhada |
| F-003 | Mudar o clima e mexer nas cortinas | T, M, L | A1; M | DEC-006, DEC-007 | 5, 6 | desenhada |
| F-004 | Ver o gêmeo 3D (sempre em 3D, leve) e abrir um ambiente por ele | T, M, L | G | DEC-006, DEC-068, DEC-144 | 12 | desenhada |
| F-005 | Criar, mudar e apagar cenas (casa.md, seção 3) | T, M | C1, C2 | DEC-027, DEC-151 | 6 | desenhada |
| F-006 | Uma cena que tranca a porta ou arma o alarme, com o sim antes | T, M | C2; AV | DEC-094, DEC-097 | 5, 6 | desenhada |
| F-007 | "A casa agiu" e desfazer em 1 toque | T, M | H | DEC-008, DEC-044 | 6 | desenhada |
| F-008 | Os avisos que pedem ação, um por vez, no início | T, M, L (o de segurança) | AV | DEC-069, DEC-095, DEC-097 | 6 | desenhada |
| F-009 | O horário de silêncio dos avisos | T, M, L | J3 | DEC-083 | 6 | desenhada |
| F-010 | Escolher os avisos e por onde (App AVX, WhatsApp) | T, M, L (só App AVX) | J3 | DEC-040, DEC-138 | 6 | desenhada |
| F-011 | O acesso de fora (a mesma árvore, de fora de casa) | T, M (com a mensalidade) | todas; o portão | DEC-032, DEC-042, DEC-137, DEC-141 | 4, 5, 6 | desenhada |
| F-012 | Funcionar sem internet (tudo menos o mordomo e o acesso de fora) | todos | a casa | DEC-015, DEC-145 | 5 | desenhada |
| F-013 | O histórico da casa (os estados, a presença, o que o mordomo fez, o consumo), na Central até o disco encher; o titular apaga antes | T apaga; o mordomo e as regras leem | a Central | DEC-037, DEC-047 | 5 | desenhada |

## 2. A segurança

| # | Funcionalidade | Quem | Onde | Base | Peça | Estado |
| --- | --- | --- | --- | --- | --- | --- |
| F-020 | Abrir, fechar, trancar a porta, com confirmação | T, M | S, S1 | DEC-008, DEC-027 | 5, 6 | desenhada |
| F-021 | Armar e desarmar o alarme na própria Segurança, com confirmação | T, M | S, S2 | DEC-096 | 5, 6 | desenhada |
| F-022 | A foto da câmera na hora, sem vídeo ao vivo | T, M, L (só ambientes liberados) | S3; M | DEC-035, DEC-052, DEC-070 | 5, 8 | desenhada |
| F-023 | Os sensores de segurança: a sirene local e o aviso que não se desliga | todos os adultos; L vê | S4; AV | DEC-051, DEC-069 | 5 | desenhada |
| F-024 | Desligar a sirene (e ligar de novo) | T | S4 | DEC-062, DEC-154, DEC-158 | 5, 6 | desenhada |
| F-025 | O aviso da casa vazia destrancada ou desarmada | T, M | AV | DEC-095 | 5, 6 | desenhada |
| F-026 | O lembrete de testar a sirene e os sensores, uma vez por mês, com o caminho para S4; desliga em J3 | T | AV; J3 | DEC-168 | 5, 6 | desenhada |

## 3. As regras e as cenas da instalação

| # | Funcionalidade | Quem | Onde | Base | Peça | Estado |
| --- | --- | --- | --- | --- | --- | --- |
| F-030 | Ligar, mudar e desligar regras (quando, se, faça) | T | J2, J2a; M (só no App AVX) | DEC-008, DEC-045, DEC-082 | 5, 6 | desenhada |
| F-031 | As automações da instalação, ligadas desde a entrega | I monta; T desliga | J2 | DEC-046 | 5 | desenhada |
| F-032 | A regra de chegar e sair, com a localização e a mensalidade | T; cada pessoa consente | J2a | DEC-045, DEC-059, DEC-060, DEC-064, DEC-137 | 5, 6 | desenhada |
| F-033 | As cenas de entrega | I | C2 | DEC-030 | 5 | desenhada |

## 4. O mordomo

| # | Funcionalidade | Quem | Onde | Base | Peça | Estado |
| --- | --- | --- | --- | --- | --- | --- |
| F-040 | Conversar por texto e voz, a 1 toque de qualquer tela; à OpenAI vai o contexto só de quem consentiu | T, M, L | M | DEC-007, DEC-066, DEC-136, DEC-146, DEC-166 | 8 | desenhada |
| F-041 | O mordomo pelo WhatsApp (sem porta, fechadura nem alarme) | T, M | WhatsApp | DEC-018, DEC-053, DEC-141 | 8, 9 | desenhada |
| F-042 | Criar cenas da rotina (no máximo uma por semana; roda só com o sim do titular) | mordomo; T aprova | C3; AV | DEC-008, DEC-019, DEC-085 | 8 | desenhada |
| F-043 | Lembrar o que a pessoa conta de si; ver, corrigir e apagar | T, M, L (só vê) | J10; J1a | DEC-087, DEC-090 | 8 | desenhada |
| F-044 | Convidar e renomear pela voz, só no App AVX | T, M; T renomeia | M | DEC-071, DEC-081 | 8 | desenhada |
| F-045 | O tempo lá fora, com só a cidade | todos | M | DEC-084, DEC-089 | 8 | desenhada |
| F-046 | As frases prontas pelo WhatsApp quando a casa cai ou a OpenAI está fora | T, M | WhatsApp | DEC-088, DEC-091, DEC-139, DEC-147 | 4, 8 | desenhada |
| F-047 | A resposta neutra a número desconhecido, e o aviso ao titular | desconhecido; T | WhatsApp; J3 | DEC-028 | 8 | desenhada |
| F-048 | Dar nome ao mordomo | T, M, L | J5 | DEC-008 | 6 | desenhada |
| F-049 | Apagar a própria conversa com o mordomo, com confirmação | T, M, L (cada um a sua) | M | DEC-169 | 6, 8 | desenhada |

## 5. As pessoas e os consentimentos

| # | Funcionalidade | Quem | Onde | Base | Peça | Estado |
| --- | --- | --- | --- | --- | --- | --- |
| F-050 | Entrar pelo celular com um código, pelo link que leva também o código da Central; a Central confere o código e guarda a entrada de cada celular enquanto a pessoa morar na casa ([integracao.md](integracao.md)) | todos | a entrada | DEC-024, DEC-195 | 6 | desenhada |
| F-051 | Convidar (pelo compartilhar do celular; vale 7 dias) | T, M | J, JC, J1 | DEC-024, DEC-092, DEC-096, DEC-156 | 6 | desenhada |
| F-052 | Tirar um morador; passar a titularidade | T | J1a | DEC-033, DEC-096 | 6 | desenhada |
| F-053 | O morador com limites: os ambientes liberados e os consentimentos pelo responsável legal (o titular, se declarar que é; se não, o pai ou a mãe que mora na casa, que o titular marca entre os moradores adultos; sem pai nem mãe na casa, o mordomo não atende a criança; o pedido dela vai à OpenAI como o de "um morador") | T; o pai ou a mãe | J1a | DEC-026, DEC-034, DEC-072, DEC-167, DEC-173 | 6 | desenhada |
| F-054 | Os consentimentos, um por finalidade, no primeiro uso | cada pessoa | J4 | DEC-039, DEC-059 | 6 | desenhada |
| F-055 | O aviso pronto para hóspedes e funcionários | T, M | J1 | DEC-012, DEC-093 | 6 | desenhada |
| F-106 | Um código novo para quem trocou de celular ou apagou o App AVX: o morador, pelo titular; o titular, por outro titular ou, se é o único, pelo administrador | T; A | J1a; P4a | DEC-195 | 6 | desenhada |

## 6. A conta da casa

| # | Funcionalidade | Quem | Onde | Base | Peça | Estado |
| --- | --- | --- | --- | --- | --- | --- |
| F-060 | A mensalidade (o mordomo na nuvem e o acesso de fora), pelo Asaas; para depois de 10 dias de atraso, com aviso antes; o cancelamento em J6 vale no fim do mês pago | T | J6 | DEC-011, DEC-032, DEC-125, DEC-135, DEC-157, DEC-164 | 13 | desenhada |
| F-061 | A saúde da Central (o resumo simples) | T | J7 | DEC-034 | 5, 6 | desenhada |
| F-062 | Criar, mudar e renomear ambientes | T (depois da entrega) | J9 | DEC-048, DEC-124 | 6 | desenhada |
| F-063 | Pedir o "entregar a casa" (reset total), e desistir enquanto espera | T pede ou desiste; A faz, em até 15 dias | J8; P6 (o reset confirmado escrevendo o código da Central) | DEC-029, DEC-038, DEC-134, DEC-160, DEC-162, DEC-164 | 6, 7 | desenhada |

## 7. A venda e o cadastro

| # | Funcionalidade | Quem | Onde | Base | Peça | Estado |
| --- | --- | --- | --- | --- | --- | --- |
| F-070 | O simulador do site e o resumo em PDF; no site novo, o simulador como ação principal do Início, o recomeçar com confirmação e o aviso antes de pedir com o resumo de mais de 3.000 letras | visitante | `catalogo.html`; o site novo | DEC-011, DEC-161 | antes do plano; o site novo, 3 | construída; o site novo, desenhado |
| F-071 | O formulário do site, só residencial, com o telefone opcional e o e-mail ao `sac@` | visitante | site; workflow 10 | DEC-074, DEC-102, DEC-161 | 2 | construída |
| F-072 | O contato guardado no cadastro de clientes | sistema | workflow 10; banco `avx` | DEC-098, DEC-119 | 2 | construída |
| F-073 | A limpeza do cadastro pelos prazos | sistema | workflow 02 | DEC-031, DEC-108 | 2 | construída |
| F-074 | O pedido do titular: ver, corrigir, apagar | A | workflow 03 | DEC-119 | 2 | construída |
| F-075 | A visita técnica e a proposta em PDF, por 15 dias | V | P3, P3a | DEC-099, DEC-100 | 7 | desenhada |
| F-076 | O contrato e o termo pelo gov.br (fora do sistema) | V, A; o cliente | P3a; P4a | DEC-100, DEC-112, DEC-126 | 14 | desenhada |
| F-077 | O sinal e o restante pelo Asaas | V; o cliente | P3a | DEC-101, DEC-125 | 13 | desenhada |
| F-078 | A incorporadora: uma proposta por empreendimento | V | P3a | DEC-103 | 7 | desenhada |
| F-079 | A incorporadora ou o arquiteto informa o morador final, que vira titular na entrega | V, A; o comprador | P3a; P4a | DEC-025 | 7 | desenhada |
| F-103 | O material de vendas para arquitetos: a página no site e o PDF, com a reunião com o Jean como chamada única | arquiteto; o Jean e a Maria mandam | site (`material/arquiteto/`); a Action "Material de vendas" | DEC-177 a DEC-180 | fora do plano | construída |
| F-104 | O material de vendas para quem vai morar na casa: a página no site e o PDF, com a mesma chamada | morador comprador; o Jean e a Maria mandam | site (`material/cliente/`); a Action "Material de vendas" | DEC-177, DEC-178 | fora do plano | construída |
| F-105 | A ficha técnica para o arquiteto: o que cada família faz e o que a obra costuma pedir, com o modelo e as medidas definidos no projeto, a página no site e o PDF | arquiteto; o Jean e a Maria mandam | site (`material/ficha/`); a Action "Material de vendas" | DEC-180, DEC-193 | fora do plano | construída |
| F-107 | As perguntas frequentes do Início, com os dados estruturados, geradas do conhecimento da Maria ("site: sim" e "site: só") | visitante; a busca e a IA | site (Início, "Dúvidas"); `maria/conhecimento.md` | DEC-203 | fora do plano | construída |
| F-108 | Os 13 guias do site, por tema (para a sua casa, para arquitetos, tecnologia), com fontes, e a página Guias (um PR por guia, em rascunho; o último publica todos) | visitante; a busca e a IA | site (`guias/`) | DEC-203 | fora do plano | desenhada |
| F-109 | O robots com os robôs de IA nomeados e liberados (as páginas de uso fora) e o sitemap com a data de cada página | a busca e a IA | site (`robots.txt`, `sitemap.xml`) | DEC-203 | fora do plano | construída |

## 8. A instalação e a entrega

| # | Funcionalidade | Quem | Onde | Base | Peça | Estado |
| --- | --- | --- | --- | --- | --- | --- |
| F-080 | Passar a casa vendida ao instalador, com o código do instalador mandado à Central pelo túnel | A | P4a | DEC-104, DEC-195 | 7 | desenhada |
| F-081 | Preparar a Central na base (a pasta `central/` e as regras dela) | A | painel; a Central | DEC-110, DEC-121, DEC-163 | 5, 9 | desenhada |
| F-082 | O gêmeo montado pela equipe, pela planta | equipe da AVX | painel | DEC-115 | 12 | desenhada |
| F-083 | "Montar a casa": aparelhos, câmeras, sensores, o lugar no gêmeo | I | J11 | DEC-116, DEC-124 | 6 | desenhada |
| F-084 | Testar porta, fechadura e alarme | I | S | DEC-030, DEC-073 | 5 | desenhada |
| F-085 | A entrega: o código na casa e o termo de entrega | I; T | a entrada; P4a | DEC-111, DEC-112 | 6, 7 | desenhada |
| F-086 | A unidade instalada, sem titular | A; a incorporadora | P4a | DEC-114, DEC-128 | 7 | desenhada |
| F-087 | O projeto da casa guardado pela AVX (só a última versão; a planta sai 30 dias depois da entrega; na casa revendida, passa ao novo dono) | sistema | túnel; banco `avx` | DEC-017, DEC-113, DEC-140, DEC-162 | 4, 5 | desenhada (o plano foi aprovado, DEC-162) |
| F-088 | Reinstalar a casa pelo projeto quando a Central morre (o SSD; na garantia, a AVX paga a Central nova) | A; I numa visita | P4a | DEC-017, DEC-049, DEC-132, DEC-164 | 5, 7 | desenhada |

## 9. A frota

| # | Funcionalidade | Quem | Onde | Base | Peça | Estado |
| --- | --- | --- | --- | --- | --- | --- |
| F-090 | O painel da AVX, com a entrada da equipe (endereço com HTTPS, e-mail da AVX e verificação em duas etapas); cada papel só encontra as seções dele (a venda, Clientes; o suporte, Início e Centrais) | S, A, V | P; P7 | DEC-029, DEC-130, DEC-160 | 7 | desenhada |
| F-091 | Os sinais técnicos de cada Central, guardados 90 dias | S, A | P1, P1a | DEC-010, DEC-141, DEC-164 | 5, 7 | desenhada |
| F-092 | Entrar na Central para consertar, pelo servidor da AVX, sem registro | S, A | P1a | DEC-029, DEC-041, DEC-130, DEC-141 | 7, 9 | desenhada |
| F-093 | As atualizações: primeiro numa Central só de teste, na base da AVX, por pelo menos 7 dias (DEC-200), depois para todas de uma vez, de madrugada, com a volta sozinha à versão anterior | A | P2, P2a; P1a | DEC-010, DEC-133, DEC-200 | 15 | desenhada |
| F-094 | Credenciar instaladores (o documento com foto, o CNPJ, a NR-10 válida e o contrato) e reabrir o acesso para visitas | A | P5; P4a | DEC-030, DEC-049, DEC-165 | 7 | desenhada |
| F-095 | O túnel da frota (Headscale) | sistema | servidor; a Central | DEC-023, ADR 0010 | 9 | desenhada |
| F-096 | A Central sem sinal há 24 horas: no início do painel e um e-mail ao `sac@`; o titular não é avisado | S, A | P, P1 | DEC-010, DEC-131 | 4, 7 | desenhada |
| F-097 | O suporte acha a Central de um titular pelo código dela ("AVX-" e 4 algarismos), pela busca no alto de P1 | S; T manda o código | P1; J7 | DEC-029, DEC-034, DEC-132, DEC-160 | 7 | desenhada |

## 10. O sistema

| # | Funcionalidade | Quem | Onde | Base | Peça | Estado |
| --- | --- | --- | --- | --- | --- | --- |
| F-100 | As falhas por e-mail ao `sac@` | sistema | workflow 01 | DEC-076 | antes do plano | construída |
| F-101 | O SQL aplicado pelo GitHub, uma vez só | sistema | workflow 00 | DEC-118 | 2 | construída |
| F-102 | A cópia diária do n8n no GitHub | sistema | Action | DEC-056 | antes do plano | construída |

## Questões abertas para o Jean

Nenhuma. As Q-178 a Q-182 viraram as DEC-165 a DEC-169: a F-094 diz o que o credenciamento pede, a F-040 o contexto
de quem consentiu, a F-053 o consentimento da criança, e entraram a F-026 (o lembrete de testar a sirene e os
sensores) e a F-049 (apagar a própria conversa). O material de vendas (DEC-177) entrou como F-103 e F-104, construídas, e a
ficha técnica (DEC-180) como F-105, por família desde a DEC-193 ([material.md](material.md)). O código novo de quem trocou de celular (DEC-195) entrou como F-106. As perguntas frequentes e os guias do site (DEC-203) entraram como F-107 e F-108, e o robots e o sitemap, como F-109.
