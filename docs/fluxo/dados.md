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
a célula cita a questão. Toda informação que a pessoa dá pode ser vista, corrigida e apagada por ela. Nada da casa sai dela fora da lista da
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

Quem pediu proposta, comprou ou indicou (DEC-022). Hoje o formulário do site chega pelo workflow 41 do RXSync e não
vira cadastro (recurso compartilhado; o aviso chega à equipe no Telegram); o cadastro próprio substitui isso numa entrega futura, num par de PRs com o
`rxsync-sistema`.

| Nome | O que é | Fica | Origem | Lê | Grava | Sens. |
| --- | --- | --- | --- | --- | --- | --- |
| `cliente_nome` | Nome da pessoa ou da empresa | AVX | Site | V, A | V | P |
| `cliente_tipo` | Morador, incorporadora ou arquiteto (DEC-005) | AVX | Site | V, A | V | — |
| `cliente_contato` | Celular e e-mail | AVX | Site | V, A | V | P |
| `cliente_local` | Estado e cidade do projeto | AVX | Site | V, A | V | P |
| `projeto_simulador` | Os ambientes e os aparelhos escolhidos no simulador | AVX | Site | V, A | V | — |
| `proposta` | A proposta enviada (o que, quanto, quando), com a versão | AVX | Sistema | V, A | V | — |
| `venda` | A proposta aceita, com a data e quem comprou | AVX | Sistema | V, A | V | P |
| `indicado_por` | O arquiteto que indicou, quando quem compra é o cliente dele (DEC-025) | AVX | Pessoa | V, A | V | P |
| `morador_final` | Quem será o titular: nome e celular, informados pela incorporadora ou pelo arquiteto antes da entrega (DEC-025) | AVX | Pessoa | V, A, I (só o nome e o celular, DEC-034) | V | P |
| `ultimo_contato` | A data do último contato, para o prazo de guarda | AVX | Sistema | V, A | Sis | — |

**Prazo de guarda (DEC-031):** quem não comprou, até 2 anos depois do `ultimo_contato`; quem comprou, enquanto houver
contrato e garantia, mais o prazo fiscal. A venda cuida das propostas e do cadastro (DEC-029); o administrador também lê (DEC-034). Depois da venda, a incorporadora e o arquiteto não
veem nada da casa (DEC-025).

## 3. Pessoas da casa (fica na Central)

| Nome | O que é | Fica | Origem | Lê | Grava | Sens. |
| --- | --- | --- | --- | --- | --- | --- |
| `pessoa_nome` | Como a pessoa quer ser chamada pela casa | Central | Pessoa | T, M, L, Mo | a própria pessoa | P |
| `pessoa_papel` | Titular ou morador (DEC-005) | Central | Sistema, Pessoa | T, M, L, Mo | Sis (no convite), T (na passagem de titularidade) (DEC-024) | — |
| `pessoa_limites` | Se o morador é "com limites" (DEC-026). Todo morador sem limites conta como adulto (DEC-034) | Central | Pessoa | T, Mo | T (DEC-034) | P |
| `ambientes_liberados` | Os ambientes que o morador com limites comanda (DEC-026) | Central | Pessoa | T, L, Mo | T | — |
| `pessoa_celular` | O celular da entrada com código e do WhatsApp (DEC-018, DEC-024) | Central | Pessoa | T, Mo | a própria pessoa | P |
| `convidado_por` | Quem convidou o morador: o titular ou um morador adulto (DEC-024, DEC-033) | Central | Sistema | T | Sis | — |
| `nome_mordomo` | O nome que os moradores deram ao mordomo, se deram (DEC-008) | Central | Pessoa | T, M, L, Mo | T, M, L | — |
| `consentimentos` | O que cada pessoa autorizou, com data e versão do texto: um por finalidade, no primeiro uso: o mordomo na nuvem (OpenAI, com a voz, o contexto completo e as fotos das câmeras) e o WhatsApp (DEC-039) | Central | Pessoa | T, a própria pessoa | a própria pessoa | P |
| `preferencias_avisos` | Quais avisos a pessoa recebe e por onde: notificação do App AVX, WhatsApp ou os dois (DEC-040) | Central | Pessoa | a própria pessoa, Sis | a própria pessoa | — |

## 4. A casa (fica na Central)

| Nome | O que é | Fica | Origem | Lê | Grava | Sens. |
| --- | --- | --- | --- | --- | --- | --- |
| `ambiente` | Cada ambiente da casa (sala, suíte, varanda) | Central | Instalação | T, M, L (os liberados), I, Mo | I (DEC-030); depois da entrega, T (e a equipe da AVX, a pedido dele) (DEC-034) | — |
| `aparelho` | Cada aparelho, do catálogo fechado (DEC-006), com o ambiente e a categoria | Central | Instalação | T, M, L (os liberados), I, Mo | I | — |
| `aparelho_estado` | O estado de agora (ligado, aberto, temperatura) | Central | Aparelho | T, M, L (os liberados), I, Mo | Aparelho, quem comanda | P |
| `cena` | Uma cena, com a origem: de entrega (I), criada por pessoa (T, M) ou pelo mordomo (DEC-008) | Central | Instalação, Pessoa, Mordomo | T, M, L (as dos ambientes liberados), I, Mo | I, T, M, Mo | P |
| `cena_aprovada` | Se a cena criada pelo mordomo pode rodar sozinha (o sim do titular, DEC-019) | Central | Pessoa | T, Mo | T | — |
| `regra` | Uma regra em que o mordomo age sozinho (DEC-008) | Central | Pessoa | T, M, Mo (DEC-034) | T | P |
| `presenca` | Se há alguém no ambiente, sem identificar quem (DEC-012) | Central | Aparelho | T, M, L (os liberados), Mo | Aparelho | P |
| `fechadura_evento` | "Abriu" ou "não abriu", com a hora; nunca a digital nem o rosto (DEC-014) | Central | Aparelho | T, M (adulto), I (na casa em instalação), Mo | Aparelho | P |
| `alarme_estado` | Ligado, desligado ou disparado | Central | Aparelho | T, M (adulto), I (na casa em instalação), Mo | Aparelho, T, M (adulto), I (testa, DEC-030) | P |
| `energia` | O consumo medido pelas tomadas (AVX-Socket) | Central | Aparelho | T, M, Mo (DEC-034) | Aparelho | P |
| `historico` | O histórico de estados do Home Assistant, no mesmo Postgres (DEC-009). Guardado para sempre, enquanto o SSD aguentar; o titular pode apagar (DEC-037) | Central | Sistema | T, M, Mo (DEC-034) | Sis | P |
| `gemeo` | O gêmeo 3D, feito a partir da planta (DEC-006) | Central | Instalação | T, M, L (só os ambientes liberados, DEC-034), I, Mo | I | P |
| `camera` | Uma câmera que o cliente já tinha ou instalou por conta própria (DEC-006). Sem vídeo ao vivo no produto (DEC-035) | a própria câmera | Aparelho | Mo (só pela `camera_foto`) | — | S |
| `camera_foto` | A foto que o mordomo tira na hora em que um morador pergunta sobre uma câmera; a OpenAI analisa e o produto não guarda a foto depois de responder (DEC-035) | Passa | Aparelho | Mo | — | S |

A **biometria** fica só na fechadura (DEC-014): não há nome para ela aqui, porque o produto nunca a recebe.

## 5. O mordomo (fica na Central, menos o que sai na seção 9)

| Nome | O que é | Fica | Origem | Lê | Grava | Sens. |
| --- | --- | --- | --- | --- | --- | --- |
| `pedido_audio` | A voz do pedido, no App AVX ou no áudio do WhatsApp. Vai à OpenAI para virar texto e a Central não o guarda (DEC-020); se os áudios ficam na Evolution é a Q-071 | Passa | Pessoa | Mo | — | S |
| `pedido_texto` | O pedido em texto (digitado ou já transcrito); guardado para sempre (DEC-037) | Central | Pessoa, Sistema | a própria pessoa, Mo (DEC-034) | Sis | P |
| `pedido_canal` | App AVX ou WhatsApp (DEC-007) | Central | Sistema | Mo | Sis | — |
| `resposta` | O que o mordomo respondeu; guardada para sempre (DEC-037) | Central | Mordomo | a própria pessoa (DEC-034) | Mo | P |
| `acao_mordomo` | O que o mordomo fez, com a hora e o porquê ("A casa agiu"); toda ação se desfaz em 1 toque (DEC-008) | Central | Mordomo | T (DEC-034), Mo (M: Q-072; L não, DEC-034, DEC-037) | Mo | P |
| `confirmacao` | O "sim" de quem pediu porta, fechadura ou alarme (DEC-008) | Central | Pessoa | T, Mo | a própria pessoa | P |
| `sugestao_cena` | A cena que o mordomo criou da rotina, avisada aos moradores (DEC-008) | Central | Mordomo | T, M, Mo | Mo | P |
| `tentativa_desconhecida` | Uma mensagem de um número que não é de titular nem de morador, para avisar o titular (DEC-028) | Central | Sistema | T | Sis | P |

## 6. A frota (fica na AVX)

| Nome | O que é | Fica | Origem | Lê | Grava | Sens. |
| --- | --- | --- | --- | --- | --- | --- |
| `central_no` | O nó da Central no túnel da frota, com a etiqueta `central` e a chave dela (ADR 0010) | AVX | Sistema | S, A | A | — |
| `sinais_tecnicos` | Ligada, espaço, temperatura, versão, internet (DEC-010); nada do que acontece na casa | AVX | Sistema | S, A; T (um resumo simples); I (só da Central que instala, até a entrega) (DEC-034) | Sis | — |
| `onda_atualizacao` | Em que onda de atualização a Central está, e se passou na casa de teste (DEC-010) | AVX | Sistema | S, A | A | — |
| `instalador_credenciado` | O parceiro, o credenciamento e as casas que ele está instalando (DEC-030) | AVX | Pessoa | A | A | P |
| `acesso_equipe` | Quem da equipe da AVX tem qual papel (venda, suporte, administrador) (DEC-029) | AVX | Pessoa | A | A | P |
| `projeto_casa` | O projeto da casa: aparelhos, ambientes, cenas de entrega e o gêmeo, para reinstalar se precisar (DEC-017); continua na AVX depois do "entregar a casa" (DEC-038) | AVX | Instalação | S, A | I, A | P |

**Não existe registro** de quem da AVX entrou numa Central (DEC-041).

## 7. A mensalidade (fica na AVX)

| Nome | O que é | Fica | Origem | Lê | Grava | Sens. |
| --- | --- | --- | --- | --- | --- | --- |
| `mensalidade` | Se a casa tem a mensalidade (o mordomo na nuvem e o acesso de fora), quem paga (o titular) e a situação (DEC-011, DEC-032) | AVX | Pessoa, Sistema | T, A | Sis | P |

O serviço de cobrança e o que acontece no atraso ficam para o `venda.md`.

## 8. O que é sensível

- **Sensível pela decisão do produto (S):** voz, imagem e biometria (DEC-012, DEC-014). A voz passa pela OpenAI e a
  Central não a guarda (DEC-020); a biometria fica na fechadura; a imagem das câmeras sai só como a foto do momento,
  sem ser guardada (DEC-035).
- **Pessoal (P):** presença, rotina, horários, quem mora na casa, o que a casa fez, a planta (no gêmeo) e o contato
  dos clientes. Saem da casa só pela seção 9; o contexto completo do mordomo leva nomes e histórico à OpenAI (DEC-035).
- O produto **percebe presença, não identifica pessoas** (DEC-012).
- **Prazos:** a Central guarda o histórico para sempre, e o titular pode apagar (DEC-037); o cadastro de clientes segue
  a DEC-031; as conversas na Evolution, a Q-070.

## 9. A lista fechada do que sai da casa (DEC-015)

Sem internet, a casa funciona inteira: param só o mordomo e o acesso de fora (o do morador e o da AVX) (DEC-015). Fora
desta lista, nada sai. Tudo o que sai entra na Política antes do primeiro cliente (DEC-015) e, o que é do mordomo, no
consentimento (DEC-039).

| O que sai | Para onde | Para quê | Base |
| --- | --- | --- | --- |
| `pedido_audio` (só o áudio do pedido, sem nome) | OpenAI | Virar texto | DEC-020 |
| `pedido_texto` com o contexto completo, **inclusive nomes e histórico** | OpenAI | O mordomo entender e responder de um jeito mais pessoal | DEC-009, DEC-035 |
| `camera_foto` (a foto do momento) | OpenAI | Responder a uma pergunta sobre a câmera; não é guardada | DEC-035 |
| As conversas do mordomo pelo WhatsApp | WhatsApp, pela Evolution na VPS compartilhada com o RXSync, que **guarda** as conversas (prazo: Q-070; os áudios: Q-071) | Atender pelo WhatsApp | DEC-018, DEC-036 |
| Os avisos (tentativa desconhecida, o que o mordomo fez, cena nova), conforme as `preferencias_avisos` | O celular de quem escolheu: pela notificação do App AVX (o serviço de notificações da Apple ou do Google) e pelo WhatsApp | Avisar | DEC-028, DEC-040 |
| O mesmo que o App AVX mostra e comanda dentro de casa, só na hora do uso, sem guardar nada fora | O caminho do acesso de fora (desenhado em `arquitetura.md`) | O acesso de fora | DEC-032, DEC-042 |
| `sinais_tecnicos` | Painel técnico da AVX, pelo túnel da frota | Saúde da frota e atualizações | DEC-010, DEC-023 |
| O `projeto_casa` (aparelhos, ambientes, cenas de entrega e o gêmeo) | AVX, na instalação | Reinstalar a casa se precisar | DEC-017 |

## 10. O que o "entregar a casa" apaga (DEC-038)

**Reset total:** apaga **tudo** da Central, **inclusive as cenas de entrega** (DEC-012, DEC-038), e a Central fica
pronta para o novo dono (DEC-012). O nó da Central no túnel é removido (DEC-023). A tabela abaixo lista o que fica
**fora da Central**; os outros dados da AVX ligados àquela casa (a `mensalidade`, os `sinais_tecnicos`) seguem o
contrato e ficam para o `frota.md`.

| Fica | Base |
| --- | --- |
| O `projeto_casa`, na AVX, para reinstalar se precisar | DEC-017, DEC-038 |
| O cadastro de clientes, na AVX, pelos prazos dele | DEC-031 |
| As conversas na Evolution: se o "entregar a casa" as apaga é a Q-070 | DEC-036 |

## Questões abertas para o Jean

As Q-060 a Q-069 viraram as DEC-034 a DEC-042. Ficaram, também em [questoes-abertas.md](../questoes-abertas.md):

- **Q-070** Por quanto tempo a Evolution guarda as conversas do mordomo, e se o "entregar a casa" as apaga.
- **Q-071** Se os áudios do WhatsApp entram nas conversas guardadas pela Evolution.
- **Q-072** Se o morador e o morador com limites veem o que o mordomo fez (de [pessoas.md](pessoas.md)).
