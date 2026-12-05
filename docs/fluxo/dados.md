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
| **Regra** | O que a casa faz sozinha: as que o titular liga, as automações da instalação (rodam desde a entrega, DEC-046) e a cena criada pelo mordomo com o sim do titular (DEC-008, DEC-019) |
| **Automação da instalação** | Regra montada pelo instalador; roda desde a entrega, e o titular desliga as que não quiser (DEC-046). O aviso dos sensores de segurança não se desliga (DEC-051); a sirene, o titular pode desligar, e ela fica desligada até ele ligar de novo (DEC-062, DEC-154) |
| **Gêmeo** | O gêmeo digital 3D da casa (DEC-006) |
| **Projeto da casa** | Os aparelhos, os ambientes, as cenas de entrega e o gêmeo, guardados pela AVX para reinstalar a casa (DEC-017) |
| **Acesso de fora** | O App AVX usado fora de casa (mensalidade, DEC-011, DEC-032) |
| **Túnel da frota** | O caminho da AVX até cada Central, pelo Headscale (ADR 0010, DEC-023) |
| **Sinais técnicos** | Os dados de saúde da Central, sem nada do que acontece na casa (DEC-010) |

**Os produtos do site** (nomes do `avxautomacao`): AVX-Touchpad (keypads), AVX-H&T (temperatura e umidade),
AVX-MMWave (radar de presença), AVX-IP (multimídia), AVX-Curtain (cortinas), AVX-Socket (tomadas que medem energia),
AVX-Pro-Server (a Central) e o App AVX. **Cada nome AVX é uma família de produto, não um modelo** (DEC-193): o modelo e
o fornecedor de cada peça são escolhidos em cada projeto, conforme o orçamento do cliente; o nome continua o mesmo.

**As categorias**, na ordem do site: Central de Controle · Iluminação · Elétrica & Acabamentos · Climatização ·
Cortinas & Persianas · Multimídia · AI Security.

## 2. Cadastro de clientes (fica na AVX)

Quem pediu proposta, comprou ou indicou (DEC-022). O formulário do site vai ao workflow 10 do n8n da AVX, que grava primeiro
o contato no cadastro e depois manda o aviso por e-mail ao `sac@` (DEC-119, DEC-192). O cadastro fica no banco `avx`
do projeto `avx` do Dokploy, separado do banco do n8n (DEC-098, DEC-118, ADR 0012), pelo
[plano](../planos/cadastro-clientes.md); a coluna **Fica** desta seção diz **AVX**: esse banco. O caminho até ele está
no [venda.md](venda.md). Nada passa pelo RXSync (DEC-079).

| Nome | O que é | Fica | Origem | Lê | Grava | Sens. |
| --- | --- | --- | --- | --- | --- | --- |
| `cliente_nome` | Nome da pessoa ou da empresa | AVX | Site | V, A | V | P |
| `cliente_tipo` | Morador, incorporadora ou arquiteto (DEC-005) | AVX | Site | V, A | V | — |
| `cliente_contato` | E-mail e telefone (opcional, DEC-161) | AVX | Site | V, A | V | P |
| `cliente_local` | Estado e cidade do projeto | AVX | Site | V, A | V | P |
| `projeto_simulador` | Os ambientes e os aparelhos escolhidos no simulador | AVX | Site | V, A | V | — |
| `proposta` | A proposta enviada (o que, quanto, quando), com a versão; em PDF, pelo e-mail da AVX, válida por 15 dias; na incorporadora, uma por empreendimento (DEC-100, DEC-103) | AVX | Sistema | V, A | V | — |
| `venda` | A proposta aceita pelo contrato assinado no gov.br, com a data, quem comprou, o sinal e o restante (DEC-100, DEC-101) | AVX | Sistema | V, A | V | P |
| `indicado_por` | O arquiteto que indicou, quando quem compra é o cliente dele (DEC-025) | AVX | Pessoa | V, A | V | P |
| `morador_final` | Quem será o titular: nome e celular, informados pela incorporadora ou pelo arquiteto antes da entrega (DEC-025); na incorporadora, um por unidade (DEC-103) | AVX | Pessoa | V, A, I (só o nome e o celular, DEC-034) | V | P |
| `endereco_obra` | O endereço da casa vendida, gravado só depois do aceite da proposta, ou para a visita técnica (DEC-099, DEC-105); nunca em PR, Issue nem log | AVX | Pessoa | V, A, I (só da casa que instala, até a entrega, DEC-105) | V | P |
| `termo_entrega` | A data do termo de entrega, assinado pelo gov.br, com a lista dos aparelhos, das cenas de entrega e das automações; começa a garantia e o prazo de quem comprou (DEC-112) | AVX | Pessoa | V, A | V | — |
| `ultimo_contato` | A data do último contato, para o prazo de guarda | AVX | Sistema | V, A | Sis | — |
| `contato_origem` | De onde veio o contato: só o caminho da página do site e só o domínio do site que mandou a pessoa (DEC-192) | AVX | Site | V, A | Sis | — |
| `contato_campanha` | A campanha do endereço (`utm_source`, `utm_medium` e `utm_campaign`), quando houver (DEC-192) | AVX | Site | V, A | Sis | — |
| `aceite_mensagem` | A caixa "Aceito que a AVX fale comigo por mensagem no celular, inclusive pela assistente virtual dela", desmarcada e nunca obrigatória, com a versão do texto e a hora (DEC-192) | AVX | Pessoa | V, A | Sis | — |
| `aviso_maria` | O aviso do contato à Maria, a assistente que atende pela AVX (ADR 0014): o nome, o telefone, o e-mail, a cidade, o assunto, a mensagem, a origem e o aceite; fica na fila até a Maria receber (no máximo 7 dias) e sai dela em seguida; desligado até o Jean ligar (DEC-192) | AVX, até a Maria receber | Sistema | — | Sis | P |
| `maria_saiu` | Que a pessoa saiu da Maria e quando: "pare" (ela pediu à Maria para parar) ou "esquecer" (o Jean mandou a Maria esquecê-la); daí em diante, nenhum aviso dela vai à Maria, e o cadastro fica (DEC-202); chega da Maria, pelo workflow 12 | AVX | Sistema | V, A | Sis | P |

**Prazo de guarda (DEC-031):** quem não comprou, até 2 anos depois do `ultimo_contato`; quem comprou, enquanto houver
contrato e garantia, mais o prazo fiscal. A origem, a campanha e o aceite saem junto com o contato. A venda cuida das propostas e do cadastro (DEC-029); o administrador também lê (DEC-034). Depois da venda, a incorporadora e o arquiteto não
veem nada da casa (DEC-025).

## 3. Pessoas da casa (fica na Central)

| Nome | O que é | Fica | Origem | Lê | Grava | Sens. |
| --- | --- | --- | --- | --- | --- | --- |
| `pessoa_nome` | Como a pessoa quer ser chamada pela casa | Central | Pessoa | T, M, L, Mo | a própria pessoa | P |
| `pessoa_papel` | Titular ou morador (DEC-005) | Central | Sistema, Pessoa | T, M, L, Mo | Sis (no convite), T (na passagem de titularidade) (DEC-024) | — |
| `pessoa_limites` | Se o morador é "com limites" (DEC-026). Todo morador sem limites conta como adulto (DEC-034) | Central | Pessoa | T, Mo | T (DEC-034) | P |
| `ambientes_liberados` | Os ambientes que o morador com limites comanda (DEC-026) | Central | Pessoa | T, L, Mo | T | — |
| `pessoa_celular` | O celular da entrada com código e do WhatsApp (DEC-018, DEC-024) | Central | Pessoa | T, Mo | a própria pessoa | P |
| `entrada_celular` | A entrada de cada celular na Central: a pessoa, o resumo da chave (que não deixa refazer a chave) e quando entrou; vale enquanto a pessoa morar na casa e sai quando a pessoa é tirada e na entrega da casa ([integracao.md](integracao.md)) | Central | Sistema | Sis | Sis | P |
| `convidado_por` | Quem convidou o morador: o titular ou um morador adulto (DEC-024, DEC-033) | Central | Sistema | T | Sis | — |
| `convite` | O convite pendente: o celular, o papel, quem convidou e o código de entrada; vale 7 dias, quem convidou reenvia e o titular cancela (DEC-096). Chega à pessoa pelo compartilhar do celular de quem convida, sem sair da casa pela AVX (DEC-092) | Central | Pessoa | T, quem convidou | quem convidou; T cancela | P |
| `nome_mordomo` | O nome que os moradores deram ao mordomo, se deram (DEC-008) | Central | Pessoa | T, M, L, Mo | T, M, L | — |
| `consentimentos` | O que cada pessoa autorizou (o do morador com limites, o titular dá e retira por ele, DEC-072, se declarar que é o responsável legal da criança; se não for, o pai ou a mãe que mora na casa, que o titular marca entre os moradores adultos, DEC-167, DEC-173), com data, versão do texto e, no da criança, quem declarou ser o responsável: um por finalidade, no primeiro uso: o mordomo na nuvem (OpenAI, com a voz, o contexto completo e as fotos das câmeras) e o WhatsApp (DEC-039); e a localização do celular, de cada pessoa cujo celular a regra de chegar e sair usa (DEC-059, DEC-064) | Central | Pessoa | T, a própria pessoa | a própria pessoa; o do morador com limites, T ou o pai ou a mãe que mora na casa (DEC-072, DEC-167) | P |
| `preferencias_avisos` | Quais avisos a pessoa recebe e por onde: notificação do App AVX, WhatsApp ou os dois (DEC-040); o aviso dos sensores de segurança aos adultos não pode ser desligado (DEC-051); o horário de silêncio dos outros avisos, das 22h às 7h até a pessoa mudar (DEC-083); no titular, o lembrete de testar a sirene e os sensores, uma vez por mês, ligado até ele desligar, no dia da entrega às 10h, e nos meses sem esse dia, no último dia do mês às 10h; se as 10h caem no silêncio, espera no início (DEC-168, DEC-173, DEC-175) | Central | Pessoa | a própria pessoa, Sis | a própria pessoa | — |
| `localizacao_celular` | Se o celular da pessoa chegou ou saiu de casa, para as regras (DEC-045); vem do celular, com o consentimento próprio de cada pessoa cujo celular a regra usa; sem ele, a regra ignora aquele celular (DEC-059, DEC-064) | Central | Aparelho (o celular) | Mo, Sis | Sis | P |

## 4. A casa (fica na Central)

| Nome | O que é | Fica | Origem | Lê | Grava | Sens. |
| --- | --- | --- | --- | --- | --- | --- |
| `ambiente` | Cada ambiente da casa (sala, suíte, varanda) | Central | Instalação | T, M, L (os liberados), I, Mo | I (DEC-030); depois da entrega, T (e a equipe da AVX, a pedido dele) (DEC-034) | — |
| `aparelho` | Cada aparelho, do catálogo fechado (DEC-006) ou do cliente, sem garantia (DEC-049), com o ambiente, a categoria e o nome (o titular renomeia, DEC-048) | Central | Instalação | T, M, L (os liberados), I, Mo | I (também numa visita depois da entrega, DEC-049); o nome, T (DEC-048) | — |
| `aparelho_estado` | O estado de agora (ligado, aberto, temperatura) | Central | Aparelho | T, M, L (os liberados), I, Mo | Aparelho, quem comanda | P |
| `cena` | Uma cena, com a origem: de entrega (I), criada por pessoa (T, M) ou pelo mordomo (DEC-008) | Central | Instalação, Pessoa, Mordomo | T, M, L (as dos ambientes liberados), I, Mo | I, T, M, Mo | P |
| `cena_aprovada` | Se a cena criada pelo mordomo pode rodar sozinha (o sim do titular, DEC-019) | Central | Pessoa | T, Mo | T | — |
| `regra` | Uma regra: "quando" (horário, nascer e pôr do sol, presença, sensor, estado de aparelho, casa vazia, localização do celular, DEC-045), "se" e "faça"; com a origem (do titular ou da instalação, DEC-046) e se está ligada | Central | Pessoa, Instalação | T, M, Mo (DEC-034) | T; I (as da instalação) | P |
| `presenca` | Se há alguém no ambiente, sem identificar quem (DEC-012) | Central | Aparelho | T, M, L (os liberados), Mo | Aparelho | P |
| `fechadura_evento` | "Abriu" ou "não abriu", com a hora; nunca a digital nem o rosto (DEC-014) | Central | Aparelho | T, M (adulto), I (na casa em instalação), Mo | Aparelho | P |
| `fechadura_estado` | Trancada ou destrancada (DEC-153); a porta aberta de verdade é do sensor de abertura | Central | Aparelho | T, M (adulto), I (na casa em instalação), Mo | Aparelho, T, M (adulto), I (testa, DEC-030) | P |
| `alarme_estado` | Armado, desarmado ou disparado (DEC-153) | Central | Aparelho | T, M (adulto), I (na casa em instalação), Mo | Aparelho, T, M (adulto), I (testa, DEC-030) | P |
| `energia` | O consumo medido pelas tomadas (AVX-Socket) | Central | Aparelho | T, M, Mo (DEC-034) | Aparelho | P |
| `historico` | O histórico de estados do Home Assistant, no mesmo Postgres (DEC-009). Guardado até o disco encher; aí a Central apaga sozinha o mais antigo; o titular pode apagar antes (DEC-037, DEC-047) | Central | Sistema | T, M, Mo (DEC-034) | Sis | P |
| `gemeo` | O gêmeo 3D, feito a partir da planta (DEC-006) | Central | Instalação | T, M, L (só os ambientes liberados, DEC-034), I, Mo | I; a planta e o lugar dos aparelhos, a equipe da AVX a pedido do titular (DEC-048) | P |
| `camera` | Uma câmera que o cliente já tinha ou instalou por conta própria (DEC-006). Sem vídeo ao vivo no produto (DEC-035) | a própria câmera | Aparelho | Mo (só pela `camera_foto`) | — | S |
| `camera_foto` | A foto que o mordomo tira na hora em que um morador pergunta sobre uma câmera (o morador com limites, só das câmeras dos ambientes liberados, DEC-052); a OpenAI analisa. Pelo App AVX, não é guardada (DEC-035); **pelo WhatsApp, vai na conversa e fica na Evolution** (DEC-052) | Passa (App AVX); Evolution (WhatsApp) | Aparelho | Mo; quem pediu | — | S |

A **biometria** fica só na fechadura (DEC-014): não há nome para ela aqui, porque o produto nunca a recebe.

## 5. O mordomo (fica na Central, menos o que sai na seção 9)

| Nome | O que é | Fica | Origem | Lê | Grava | Sens. |
| --- | --- | --- | --- | --- | --- | --- |
| `pedido_audio` | A voz do pedido, no App AVX ou no áudio do WhatsApp. Vai à OpenAI para virar texto; a Central não o guarda (DEC-020), e a Evolution o apaga logo depois de virar texto (DEC-043) | Passa | Pessoa | Mo | — | S |
| `pedido_texto` | O pedido em texto (digitado ou já transcrito); guardado como o histórico (DEC-037, DEC-047), até a própria pessoa apagar a conversa (DEC-169) ou o titular apagar o histórico da casa (DEC-037) | Central | Pessoa, Sistema | a própria pessoa, Mo (DEC-034) | Sis; a própria pessoa apaga (DEC-169) | P |
| `pedido_canal` | App AVX ou WhatsApp (DEC-007) | Central | Sistema | Mo | Sis | — |
| `resposta` | O que o mordomo respondeu; guardada como o histórico (DEC-037, DEC-047), até a própria pessoa apagar a conversa (DEC-169) ou o titular apagar o histórico da casa (DEC-037) | Central | Mordomo | a própria pessoa (DEC-034) | Mo; a própria pessoa apaga (DEC-169) | P |
| `acao_mordomo` | O que o mordomo fez, com a hora e o porquê ("A casa agiu"); toda ação se desfaz em 1 toque (DEC-008) | Central | Mordomo | T (DEC-034), M (sem mostrar quem pediu, DEC-044), Mo; L não (DEC-034) | Mo | P |
| `confirmacao` | O "sim" de quem pediu porta, fechadura ou alarme (DEC-008) | Central | Pessoa | T, Mo | a própria pessoa | P |
| `sugestao_cena` | A cena que o mordomo criou da rotina, avisada aos moradores (DEC-008) | Central | Mordomo | T, M, Mo | Mo | P |
| `tentativa_desconhecida` | Uma mensagem de um número que não é de titular nem de morador, para avisar o titular (DEC-028) | Central | Sistema | T | Sis | P |
| `lembranca` | O que a pessoa contou de si ao mordomo ("gosto da sala a 23 graus"), numa lista dela, com a data de cada item; vai à OpenAI no contexto (DEC-087). Apagada quando a pessoa sai da casa; se ela retira o consentimento do mordomo, fica parada na Central (DEC-090) | Central | Pessoa, Mordomo | a própria pessoa, Mo; a do L, também T | Mo; a própria pessoa corrige e apaga; a do L, só T (DEC-087) | P |
| `conversa_whatsapp` | As conversas do mordomo pelo WhatsApp: só o texto (o áudio é apagado depois de virar texto) e as fotos das câmeras pedidas por lá; para sempre, até o "entregar a casa" ou até a pessoa sair da casa ou retirar o consentimento do WhatsApp (DEC-043, DEC-052, DEC-061) | Evolution da AVX (DEC-053) | Pessoa, Mordomo | a própria pessoa (no WhatsApp) | Sis | S |

## 6. A frota (fica na AVX)

| Nome | O que é | Fica | Origem | Lê | Grava | Sens. |
| --- | --- | --- | --- | --- | --- | --- |
| `central_no` | O nó da Central no túnel da frota, com a etiqueta `central` e a chave dela (ADR 0010); o Headscale diz se ele está ligado e a hora em que foi visto por último (DEC-139) | AVX | Sistema | S, A | A | — |
| `chave_mordomo` | A chave da OpenAI só daquela Central, para o mordomo falar direto com a OpenAI; a AVX a cria e apaga com a mensalidade (DEC-136, DEC-146). Fica na Central, fora de qualquer tela | Central | Sistema | Sis | Sis | — |
| `central_codigo` | O código da Central: "AVX-" e 4 algarismos (como AVX-0142); o titular o vê em J7 e o manda ao `sac@`, e o suporte acha a Central por ele em P1, sem ler o cadastro (DEC-132, DEC-160) | AVX | Sistema | S, A; T (em J7) | A | — |
| `sinais_tecnicos` | Ligada, espaço, temperatura, versão, internet (DEC-010); nada do que acontece na casa; guardados 90 dias, e todos saem no "entregar a casa" (DEC-134, DEC-164) | AVX | Sistema | S, A; T (um resumo simples); I (só da Central que instala, até a entrega) (DEC-034) | Sis | — |
| `atualizacao_central` | A versão da Central, a anterior (para voltar) e se a versão passou na casa de teste; sem ondas (DEC-010, DEC-133) | AVX | Sistema | S, A | A | — |
| `instalador_credenciado` | O parceiro, o credenciamento e as casas que ele está instalando (DEC-030): o nome, o e-mail, o tipo e o número do documento com foto (a imagem só é conferida, sem ficar guardada), o CNPJ quando for empresa, a validade do certificado da NR-10 e a data do contrato assinado com a AVX (DEC-165) | AVX | Pessoa | A | A | P |
| `acesso_equipe` | Quem da equipe da AVX tem qual papel (venda, suporte, administrador) (DEC-029) | AVX | Pessoa | A | A | P |
| `projeto_casa` | O projeto da casa: aparelhos, ambientes, cenas de entrega e o gêmeo, para reinstalar se precisar (DEC-017); chega à AVX pelo túnel da frota na entrega e a cada mudança, e o renomear do titular também o atualiza (DEC-113); continua na AVX depois do "entregar a casa" (DEC-038) e passa à casa vendida do novo dono, quando houver; só a última versão; a planta sai 30 dias depois do termo de entrega (DEC-162) | AVX | Instalação | S, A | I, A | P |

**Não existe registro** de quem da AVX entrou numa Central (DEC-041).

## 7. A mensalidade (fica na AVX)

| Nome | O que é | Fica | Origem | Lê | Grava | Sens. |
| --- | --- | --- | --- | --- | --- | --- |
| `mensalidade` | Se a casa tem a mensalidade (o mordomo na nuvem e o acesso de fora), quem paga (o titular) e a situação (DEC-011, DEC-032) | AVX | Pessoa, Sistema | T, A | Sis | P |

O serviço de cobrança é o Asaas, numa conta só da AVX (DEC-125); o que acontece no atraso é a DEC-060 (a regra de
chegar e sair para) e a DEC-032 (o mordomo na nuvem e o acesso de fora param).

## 8. O que é sensível

- **Sensível pela decisão do produto (S):** voz, imagem e biometria (DEC-012, DEC-014). A voz passa pela OpenAI e a
  Central não a guarda, e a Evolution a apaga depois de virar texto (DEC-020, DEC-043); a biometria fica na
  fechadura; a imagem das câmeras sai como a foto do momento, sem ser guardada pelo App AVX (DEC-035), mas **guardada na
  Evolution** quando pedida pelo WhatsApp (DEC-052).
- **Pessoal (P):** presença, rotina, horários, quem mora na casa, o que a casa fez, a planta (no gêmeo) e o contato
  dos clientes. Saem da casa só pela seção 9; o contexto completo do mordomo leva nomes e histórico à OpenAI, só de quem consentiu (DEC-035, DEC-166).
- O produto **percebe presença, não identifica pessoas** (DEC-012).
- **Prazos:** a Central guarda o histórico até o disco encher, e o titular pode apagar antes (DEC-037, DEC-047); o
  cadastro de clientes segue a DEC-031; as conversas na Evolution ficam para sempre, até o "entregar a casa" (DEC-043).

## 9. A lista fechada do que sai da casa (DEC-015)

Sem internet, a casa funciona inteira: param só o mordomo e o acesso de fora (o do morador e o da AVX) (DEC-015). Fora
desta lista, nada sai. Tudo o que sai entra na Política antes do primeiro cliente (DEC-015) e, o que é do mordomo, no
consentimento (DEC-039).

| O que sai | Para onde | Para quê | Base |
| --- | --- | --- | --- |
| `pedido_audio` (só o áudio do pedido, sem nome) | OpenAI, direto da Central (DEC-136) | Virar texto | DEC-020 |
| `pedido_texto` com o contexto completo, **inclusive nomes e histórico** e a `lembranca` de quem pediu, **só de quem deu o consentimento do mordomo**: quem não deu, a criança e os hóspedes ficam fora, no máximo como "um morador" (DEC-166), inclusive dentro do nome de um ambiente ("o quarto de um morador", DEC-176) | OpenAI, direto da Central, com a chave daquela casa (DEC-136) | O mordomo entender e responder de um jeito mais pessoal | DEC-009, DEC-035, DEC-087, DEC-166, DEC-176 |
| `camera_foto` (a foto do momento) | OpenAI; pelo WhatsApp, também a conversa na Evolution | Responder a uma pergunta sobre a câmera; pelo App AVX, não é guardada | DEC-035, DEC-052 |
| A `conversa_whatsapp` (só o texto, e as fotos pedidas por lá) | WhatsApp, pela **Evolution própria da AVX**, que **guarda** as conversas para sempre, até o "entregar a casa" ou até a pessoa sair da casa ou retirar o consentimento (DEC-061) | Atender pelo WhatsApp | DEC-018, DEC-043, DEC-053 |
| A `localizacao_celular` (chegou ou saiu) | Do celular para a Central (pelo acesso de fora: sem a mensalidade, a regra não funciona, DEC-060; pelo portão do servidor da AVX e pelo túnel, DEC-137); pelo contexto completo, também à OpenAI (DEC-035) | As regras de chegar e sair | DEC-045 |
| Os avisos (tentativa desconhecida, o que o mordomo fez, cena nova, convite feito pelo mordomo, e os dos sensores de segurança, que não se desligam nem silenciam), conforme as `preferencias_avisos` | O celular de quem escolheu: pela notificação do App AVX (cifrada pela Central; o servidor da AVX e o serviço da Apple ou do Google só repassam, DEC-138) e pelo WhatsApp, pela Evolution da AVX, que os guarda como as conversas, até o "entregar a casa" (DEC-164) | Avisar | DEC-028, DEC-040, DEC-044, DEC-051, DEC-081, DEC-083 |
| O mesmo que o App AVX mostra e comanda dentro de casa, só na hora do uso, sem guardar nada fora | O portão do servidor da AVX, que repassa pelo túnel sem guardar (DEC-137) | O acesso de fora | DEC-032, DEC-042 |
| As frases prontas do mordomo quando a casa está sem internet ou a OpenAI está fora do ar (sem nada da casa) | O WhatsApp de titulares e moradores, pelo n8n e pela Evolution da AVX | Dizer que o mordomo está parado | DEC-088 |
| O resumo de cada número de titular e morador (não o número nem o nome), mandado sempre que a lista de pessoas muda | O n8n da AVX, que guarda só o HMAC no banco `avx` (DEC-140) | Saber, com a casa fora do ar, a quem mandar as frases prontas | DEC-091, DEC-140 |
| A cidade da casa (nunca o endereço) | Um serviço de previsão grátis e sem conta, consultado pelo Home Assistant | O tempo lá fora, para o mordomo, as cortinas e o clima | DEC-089 |
| O endereço da Central na rede da casa (um número interno da rede, sem nada da casa), quando ele muda | O servidor da AVX, que o escreve num registro público de nomes, ligado ao código da Central (DEC-137) | O App AVX achar a Central dentro de casa | DEC-145, DEC-164 |
| `sinais_tecnicos` | Painel técnico da AVX, pelo túnel da frota (DEC-141) | Saúde da frota e atualizações | DEC-010, DEC-023 |
| O `projeto_casa` (aparelhos, ambientes, cenas de entrega e o gêmeo) | AVX, na instalação e a cada mudança, pelo túnel, para o banco `avx` (DEC-140) | Reinstalar a casa se precisar | DEC-017 |

## 10. O que o "entregar a casa" apaga (DEC-038)

**Reset total:** apaga **tudo** da Central, **inclusive as cenas de entrega** (DEC-012, DEC-038), e as conversas
daquela casa na Evolution, com os avisos mandados pelo WhatsApp (DEC-043, DEC-164), e os resumos dos números daquela
casa, no banco `avx` (DEC-162); a Central fica pronta para o novo dono, que a recebe com uma chave nova no túnel e
o projeto da casa recarregado (DEC-012, DEC-050). O nó da Central no túnel é removido (DEC-023). A tabela abaixo lista o que fica
**fora da Central**; os outros dados da AVX ligados àquela casa (a `mensalidade`, os `sinais_tecnicos`) ficam para
o `frota.md`.

| Fica | Base |
| --- | --- |
| O `projeto_casa`, na AVX, para reinstalar se precisar; passa à casa vendida do novo dono, quando houver | DEC-017, DEC-038, DEC-162 |
| O cadastro de clientes, na AVX, pelos prazos dele | DEC-031 |

## Questões abertas para o Jean

As Q-060 a Q-072 viraram as DEC-034 a DEC-044, as Q-086 e Q-087, as DEC-059 e DEC-060, e a Q-091, a DEC-064. O dado
novo `lembranca` veio da DEC-087, e o `convite`, da DEC-096; o `fechadura_estado`, da DEC-153; o `central_codigo`, da DEC-160; as linhas novas da seção 9 vieram das DEC-089, DEC-091 e DEC-164. A Q-178 (o credenciamento do instalador) virou a DEC-165; a Q-179 (o contexto de quem não consentiu), a DEC-166; a Q-180 (o consentimento da criança), a DEC-167; o lembrete da DEC-168 e o apagar da conversa da DEC-169 entraram nas linhas que já existiam.
Nenhuma em aberto.
