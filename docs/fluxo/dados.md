# Dados: o dicionário do produto AVX

O segundo documento do fluxograma (etapa 3 da Fase 1, Issue #1). Diz **que informações existem**, **onde ficam** (na
casa ou fora dela), **de onde vêm**, **quem lê e quem grava** e **o que é sensível**. Tem também a **lista fechada do
que sai da casa** (DEC-015). É a fonte dos nomes: os outros documentos de `docs/fluxo/`, o App AVX, o mordomo e o banco
usam os nomes daqui. Nome novo entra aqui no mesmo PR que o usa. Sem visual (regra de [LEIA-ME.md](LEIA-ME.md)). Para
o Jean aprovar e para as sessões do Claude seguirem.

## Como ler as tabelas

Para caber no iPad, as colunas usam letras curtas.

| Coluna | Valores |
| --- | --- |
| **Fica** | **Central**: no Postgres local da casa (DEC-009) · **Fechadura** e **a própria câmera**: no próprio aparelho (DEC-014, DEC-006) · **AVX**: nos sistemas da AVX, fora das casas (onde exatamente é o `arquitetura.md`) · **Passa**: não fica, só passa (vai e volta no mesmo pedido) |
| **Origem** | **Pessoa** (digita ou escolhe) · **Aparelho** (vem do aparelho, pelo Home Assistant) · **Mordomo** (a IA cria ou deduz) · **Instalação** (o instalador monta) · **Site** (o simulador e o formulário) · **Sistema** (a Central ou a AVX geram) |
| **Lê** e **Grava** | **T** titular · **M** morador · **L** morador com limites · **I** instalador (só na casa em instalação) · **V** venda · **S** suporte · **A** administrador · **Mo** o mordomo · **Sis** o sistema (papéis de [pessoas.md](pessoas.md)) |
| **Sens.** | **S**: sensível pela decisão do produto (voz, imagem, biometria, DEC-012, DEC-014) · **P**: pessoal (revela a vida de quem mora ali, LGPD) · **—**: não é dado pessoal |

As colunas **Lê** e **Grava** seguem a tabela "O que cada um pode" de [pessoas.md](pessoas.md); onde ela não decide,
a célula cita a questão (a Q-068 junta as leituras e gravações que as DECs não cobrem). Toda informação que a pessoa dá pode ser vista, corrigida e apagada por ela. Nada da casa sai dela fora da lista da
seção 9 (DEC-015).

## 1. Os nomes do produto

Os termos que todos os documentos usam, com o mesmo sentido.

| Termo | O que quer dizer |
| --- | --- |
| **Central** | A Central de Controle (AVX-Pro-Server): o Raspberry Pi 5 da casa, com o Home Assistant e o Postgres local (DEC-006) |
| **Casa em instalação** | A casa vendida enquanto o instalador trabalha nela, até a entrega ao titular ([pessoas.md](pessoas.md)) |
| **Casa entregue** | A casa depois da entrega: só o titular e os moradores usam |
| **Casa em obra** | O imóvel ainda em construção, na hora da venda (DEC-005). Não é o mesmo que "casa em instalação" |
| **Entregar a casa** | Zerar a casa para um novo dono (DEC-012): o administrador faz, a pedido do titular (DEC-029) |
| **Mordomo** | A IA do produto. Fala como "a casa", sem nome; os moradores podem dar um nome (DEC-008) |
| **Cena** | Um conjunto de estados que se liga de uma vez ("Cinema", "Dormir") |
| **Cena de entrega** | Cena montada pelo instalador, que vem com a casa (DEC-030) |
| **Regra** | O que o titular liga para o mordomo agir sozinho, ou para uma cena criada pelo mordomo rodar sozinha (DEC-008, DEC-019) |
| **Gêmeo** | O gêmeo digital 3D da casa (DEC-006) |
| **Projeto da casa** | Os aparelhos, os ambientes, as cenas de entrega e o gêmeo, guardados pela AVX para reinstalar a casa (DEC-017) |
| **Acesso de fora** | O App AVX usado fora de casa (mensalidade, DEC-011, DEC-032) |
| **Túnel da frota** | O caminho da AVX até cada Central, pelo Headscale (ADR 0010, DEC-023) |
| **Sinais técnicos** | Os dados de saúde da Central, sem nada do que acontece na casa (DEC-010) |

**Os produtos do site** (nomes do `avxautomacao`): AVX-Touchpad (keypads), AVX-H&T (temperatura e umidade),
AVX-MMWave (radar de presença), AVX-IP (multimídia), AVX-Curtain (cortinas), AVX-Socket (tomadas que medem energia),
AVX-Pro-Server (a Central) e o App AVX.

**As categorias**, na ordem do site: Central de Controle · Iluminação · Elétrica & Acabamentos · Climatização ·
Cortinas & Persianas · Multimídia · AI Security.

## 2. Cadastro de clientes (fica na AVX)

Quem pediu proposta, comprou ou indicou (DEC-022). Hoje o formulário do site chega pelo workflow 41 do RXSync e não é
vira cadastro (recurso compartilhado; o aviso chega à equipe no Telegram); o cadastro próprio substitui isso numa entrega futura, num par de PRs com o
`rxsync-sistema`.

| Nome | O que é | Fica | Origem | Lê | Grava | Sens. |
| --- | --- | --- | --- | --- | --- | --- |
| `cliente_nome` | Nome da pessoa ou da empresa | AVX | Site | V (A: Q-068) | V | P |
| `cliente_tipo` | Morador, incorporadora ou arquiteto (DEC-005) | AVX | Site | V (A: Q-068) | V | — |
| `cliente_contato` | Celular e e-mail | AVX | Site | V (A: Q-068) | V | P |
| `cliente_local` | Estado e cidade do projeto | AVX | Site | V (A: Q-068) | V | P |
| `projeto_simulador` | Os ambientes e os aparelhos escolhidos no simulador | AVX | Site | V (A: Q-068) | V | — |
| `proposta` | A proposta enviada (o que, quanto, quando), com a versão | AVX | Sistema | V (A: Q-068) | V | — |
| `venda` | A proposta aceita, com a data e quem comprou | AVX | Sistema | V (A: Q-068) | V | P |
| `indicado_por` | O arquiteto que indicou, quando quem compra é o cliente dele (DEC-025) | AVX | Pessoa | V (A: Q-068) | V | P |
| `morador_final` | Quem será o titular: nome e celular, informados pela incorporadora ou pelo arquiteto antes da entrega (DEC-025) | AVX | Pessoa | V (A, I: Q-068) | V | P |
| `ultimo_contato` | A data do último contato, para o prazo de guarda | AVX | Sistema | V (A: Q-068) | Sis | — |

**Prazo de guarda (DEC-031):** quem não comprou, até 2 anos depois do `ultimo_contato`; quem comprou, enquanto houver
contrato e garantia, mais o prazo fiscal. A venda cuida das propostas e do cadastro (DEC-029). Depois da venda, a incorporadora e o arquiteto não
veem nada da casa (DEC-025).

## 3. Pessoas da casa (fica na Central)

| Nome | O que é | Fica | Origem | Lê | Grava | Sens. |
| --- | --- | --- | --- | --- | --- | --- |
| `pessoa_nome` | Como a pessoa quer ser chamada pela casa | Central | Pessoa | T, M, L, Mo | a própria pessoa | P |
| `pessoa_papel` | Titular ou morador (DEC-005) | Central | Sis (no convite, DEC-024), T (na passagem de titularidade, DEC-024) | T, M, L, Mo | Sis, T | — |
| `pessoa_limites` | Se o morador é "com limites" (DEC-026). Quem marca, e se todo morador sem limites conta como adulto (DEC-027, DEC-032), é a Q-068 | Central | Pessoa | T, Mo | Q-068 | P |
| `ambientes_liberados` | Os ambientes que o morador com limites comanda (DEC-026) | Central | Pessoa | T, L, Mo | T | — |
| `pessoa_celular` | O celular da entrada com código e do WhatsApp (DEC-018, DEC-024) | Central | Pessoa | T, Mo | a própria pessoa | P |
| `convidado_por` | Quem convidou o morador (DEC-024) | Central | Sistema | T | Sis | — |
| `nome_mordomo` | O nome que os moradores deram ao mordomo, se deram (DEC-008) | Central | Pessoa | T, M, L, Mo | T, M, L | — |
| `consentimentos` | O que cada pessoa autorizou, com data e versão do texto (quais são é a Q-065) | Central | Pessoa | T, a própria pessoa | a própria pessoa | P |

## 4. A casa (fica na Central)

| Nome | O que é | Fica | Origem | Lê | Grava | Sens. |
| --- | --- | --- | --- | --- | --- | --- |
| `ambiente` | Cada ambiente da casa (sala, suíte, varanda) | Central | Instalação | T, M, L (os liberados), I, Mo | I (DEC-030); depois da entrega, Q-068 | — |
| `aparelho` | Cada aparelho, do catálogo fechado (DEC-006), com o ambiente e a categoria | Central | Instalação | T, M, L (os liberados), I, Mo | I | — |
| `aparelho_estado` | O estado de agora (ligado, aberto, temperatura) | Central | Aparelho | T, M, L (os liberados), I, Mo | Aparelho, quem comanda | P |
| `cena` | Uma cena, com a origem: de entrega (I), criada por pessoa (T, M) ou pelo mordomo (DEC-008) | Central | Instalação, Pessoa, Mordomo | T, M, L (as dos ambientes liberados), I, Mo | I, T, M, Mo | P |
| `cena_aprovada` | Se a cena criada pelo mordomo pode rodar sozinha (o sim do titular, DEC-019) | Central | Pessoa | T, Mo | T | — |
| `regra` | Uma regra em que o mordomo age sozinho (DEC-008) | Central | Pessoa | T, Mo (M, L: Q-068) | T | P |
| `presenca` | Se há alguém no ambiente, sem identificar quem (DEC-012) | Central | Aparelho | T, M, L (os liberados), Mo | Aparelho | P |
| `fechadura_evento` | "Abriu" ou "não abriu", com a hora; nunca a digital nem o rosto (DEC-014) | Central | Aparelho | T, M (adulto), I (na casa em instalação), Mo | Aparelho | P |
| `alarme_estado` | Ligado, desligado ou disparado | Central | Aparelho | T, M (adulto), I (na casa em instalação), Mo | Aparelho, T, M (adulto), I (testa, DEC-030) | P |
| `energia` | O consumo medido pelas tomadas (AVX-Socket) | Central | Aparelho | T, M, Mo (L: Q-068) | Aparelho | P |
| `historico` | O histórico de estados do Home Assistant, no mesmo Postgres (DEC-009): por quanto tempo é a Q-062 | Central | Sistema | T, M, Mo (L: Q-068) | Sis | P |
| `gemeo` | O gêmeo 3D, feito a partir da planta (DEC-006) | Central | Instalação | T, M, L (Q-059), I, Mo | I | P |
| `camera` | Uma câmera que o cliente já tinha ou instalou por conta própria (DEC-006); o que o produto faz com a imagem é a Q-063 | a própria câmera | Aparelho | Q-063 | — | S |

A **biometria** fica só na fechadura (DEC-014): não há nome para ela aqui, porque o produto nunca a recebe.

## 5. O mordomo (fica na Central, menos o que sai na seção 9)

| Nome | O que é | Fica | Origem | Lê | Grava | Sens. |
| --- | --- | --- | --- | --- | --- | --- |
| `pedido_audio` | A voz do pedido, no App AVX ou no áudio do WhatsApp. Vai à OpenAI para virar texto e não é guardado (DEC-020) | Passa | Pessoa | Mo | — | S |
| `pedido_texto` | O pedido em texto (digitado ou já transcrito); por quanto tempo fica é a Q-062 | Central | Pessoa, Sistema | a própria pessoa, Mo (T: Q-068) | Sis | P |
| `pedido_canal` | App AVX ou WhatsApp (DEC-007) | Central | Sistema | Mo | Sis | — |
| `resposta` | O que o mordomo respondeu | Central | Mordomo | a própria pessoa (T: Q-068) | Mo | P |
| `acao_mordomo` | O que o mordomo fez, com a hora e o porquê ("A casa agiu"); toda ação se desfaz em 1 toque (DEC-008) | Central | Mordomo | T, M, Mo | Mo | P |
| `confirmacao` | O "sim" de quem pediu porta, fechadura ou alarme (DEC-008) | Central | Pessoa | T, Mo | a própria pessoa | P |
| `sugestao_cena` | A cena que o mordomo criou da rotina, avisada aos moradores (DEC-008) | Central | Mordomo | T, M, Mo | Mo | P |
| `tentativa_desconhecida` | Uma mensagem de um número que não é de titular nem de morador, para avisar o titular (DEC-028) | Central | Sistema | T | Sis | P |

## 6. A frota (fica na AVX)

| Nome | O que é | Fica | Origem | Lê | Grava | Sens. |
| --- | --- | --- | --- | --- | --- | --- |
| `central_no` | O nó da Central no túnel da frota, com a etiqueta `central` e a chave dela (ADR 0010) | AVX | Sistema | S, A | A | — |
| `sinais_tecnicos` | Ligada, espaço, temperatura, versão, internet (DEC-010); nada do que acontece na casa | AVX | Sistema | S, A (T e M: Q-059) | Sis | — |
| `onda_atualizacao` | Em que onda de atualização a Central está, e se passou na casa de teste (DEC-010) | AVX | Sistema | S, A | A | — |
| `registro_acesso` | Quem da AVX entrou em qual Central e quando (DEC-029); por quanto tempo fica é a Q-067 | AVX (e o titular vê) | Sistema | T, S, A | Sis | P |
| `instalador_credenciado` | O parceiro, o credenciamento e as casas que ele está instalando (DEC-030) | AVX | Pessoa | A | A | P |
| `acesso_equipe` | Quem da equipe da AVX tem qual papel (venda, suporte, administrador) (DEC-029) | AVX | Pessoa | A | A | P |
| `projeto_casa` | O projeto da casa: aparelhos, ambientes, cenas de entrega e o gêmeo, para reinstalar se o SSD morrer (DEC-017) | AVX | Instalação | S, A | I, A | P |

## 7. A mensalidade (fica na AVX)

| Nome | O que é | Fica | Origem | Lê | Grava | Sens. |
| --- | --- | --- | --- | --- | --- | --- |
| `mensalidade` | Se a casa tem a mensalidade (o mordomo na nuvem e o acesso de fora), quem paga (o titular) e a situação (DEC-011, DEC-032) | AVX | Pessoa, Sistema | T, A | Sis | P |

O serviço de cobrança e o que acontece no atraso ficam para o `venda.md`.

## 8. O que é sensível

- **Sensível pela decisão do produto (S):** voz, imagem e biometria (DEC-012, DEC-014). A voz só passa (DEC-020); a
  biometria fica na fechadura; a imagem depende da Q-063.
- **Pessoal (P):** presença, rotina, horários, quem mora na casa, o que a casa fez, a planta (no gêmeo) e o contato
  dos clientes. Não saem da casa fora da seção 9.
- O produto **percebe presença, não identifica pessoas** (DEC-012).

## 9. A lista fechada do que sai da casa (DEC-015)

Sem internet, a casa funciona inteira: param só o mordomo e o acesso de fora (o do morador e o da AVX) (DEC-015). Fora
desta lista, nada sai.

| O que sai | Para onde | Para quê | Base |
| --- | --- | --- | --- |
| `pedido_audio` (só o áudio do pedido, sem nome) | OpenAI | Virar texto | DEC-020 |
| `pedido_texto` e o estado necessário para responder (o que vai junto é a Q-060) | OpenAI | O mordomo entender e responder | DEC-009 |
| As mensagens do mordomo pelo WhatsApp (pedido e resposta) | WhatsApp, pela Evolution na VPS compartilhada com o RXSync (por quanto tempo a Evolution guarda é a Q-061) | Atender pelo WhatsApp | DEC-018 |
| `sinais_tecnicos` | Painel técnico da AVX, pelo túnel da frota | Saúde da frota e atualizações | DEC-010, DEC-023 |
| O que o App AVX mostra e comanda fora de casa (quais dados passam é a Q-069) | O caminho do acesso de fora (desenhado em `arquitetura.md`) | O acesso de fora | DEC-032 |
| O aviso ao titular de uma `tentativa_desconhecida` (por onde chega é a Q-066; se for notificação do App AVX, passa pelo serviço de notificações da Apple ou do Google) | O celular do titular | Avisar da tentativa | DEC-028 |
| O `projeto_casa` (aparelhos, ambientes, cenas de entrega e o gêmeo) | AVX, na instalação | Reinstalar a casa se o SSD morrer | DEC-017 |

O `registro_acesso` não está na lista porque nasce na AVX, não na casa: o titular o vê (DEC-029). O que acontece com o
`projeto_casa` no "entregar a casa" é a Q-064.

## 10. O que o "entregar a casa" apaga

| Base | O que diz |
| --- | --- |
| **DEC-012** | Apaga as contas (as pessoas da seção 3), o histórico, as vozes e o gêmeo pessoal; desfaz o acesso; deixa a Central pronta para o novo dono |
| **DEC-023** | O nó da Central no túnel é removido (e entra de novo para o novo dono) |
| **DEC-017** | O que a família criou depois da entrega se perde quando a casa volta como foi entregue (aqui, por analogia: as cenas criadas pela família e as regras) |
| **DEC-031** | O cadastro de clientes, na AVX, segue os seus prazos |

O resto (os pedidos, as respostas, as ações do mordomo, os consentimentos, as tentativas desconhecidas, se os ambientes
e as cenas de entrega ficam, e o `projeto_casa` na AVX) é a Q-064.

## Questões abertas para o Jean

Também em [questoes-abertas.md](../questoes-abertas.md), com uma sugestão cada:

- **Q-060** O que vai à OpenAI junto com o pedido.
- **Q-061** As mensagens do WhatsApp na Evolution: se ficam guardadas na VPS e por quanto tempo.
- **Q-062** Por quanto tempo a Central guarda o histórico, os pedidos e as respostas.
- **Q-063** As câmeras do cliente: se o produto mostra, guarda ou manda a imagem a algum lugar.
- **Q-064** O que fica e o que sai no "entregar a casa", além do que a DEC-012 diz (e o projeto da casa na AVX).
- **Q-065** Quais consentimentos o produto pede, a quem e quando.
- **Q-066** Por onde chegam os avisos ao titular (a tentativa desconhecida, o que o mordomo fez).
- **Q-067** Por quanto tempo fica o registro de quem da AVX entrou numa Central.
- **Q-068** As leituras e gravações que as DECs não cobrem.
- **Q-069** Quais dados passam pelo acesso de fora.
