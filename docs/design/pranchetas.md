# As pranchetas do App AVX, do painel e do site

O índice das pranchetas do App AVX (PR 10 do [plano do projeto inteiro](../planos/projeto-inteiro.md)), para o Jean
aprovar no iPad e para as sessões do Claude construírem depois. É a etapa 3 do método do ADR 0004
([fase-2.md](../planos/fase-2.md)): uma prancheta por seção, com todas as telas e estados lado a lado, feita só com os
tokens e os componentes do `avxautomacao` (`assets/design/`, DEC-142 a DEC-144 e DEC-148) e com dados inventados.

As pranchetas ficam no site enquanto estão em aprovação, fora do sitemap e com `noindex`, e as capturas (390 e 820 px,
escuro e claro) ficam aqui, em [capturas/app/](capturas/app/). **Aprovada a seção, o desenho muda de casa:** as peças
novas viram componentes (`assets/design/componentes.css` do `avxautomacao`), a prancheta sai do site, para não haver
duas cópias da mesma tela, e o que fica é a captura aprovada e o commit da prancheta no histórico do `avxautomacao`.
O código da seção (PR 15 do plano) nasce dos componentes e das capturas. O "antes" é a demonstração atual do site, o `app.html`
([390 px](capturas/app/antes-390.jpg), [820 px](capturas/app/antes-820.jpg)).

## Como aprovar

1. Abrir a prancheta no iPad, pelo endereço da tabela, e trocar entre escuro e claro e entre as variantes, no alto da
   página. Quem preferir pode olhar as capturas.
2. Responder com a variante escolhida e uma **lista numerada** do que muda. A sessão faz tudo numa rodada e manda as
   capturas só das telas que mudaram (390 px, claro). O jogo completo sai na rodada final.
3. Com o "aprovada", a seção pode ir ao código (PR 15 do plano). O código nunca começa antes disso.

## As pranchetas

| Seção | Telas (árvore) | Endereço | Capturas | Situação |
| --- | --- | --- | --- | --- |
| **Casa** | I (o início), AV (o aviso que pede ação), H (A casa agiu), A1 (o ambiente), A2 (o aparelho) | Saiu do site; o HTML aprovado é o commit `c79d374` do `avxautomacao` | [390, escuro](capturas/app/casa/casa-a-390-escuro.jpg) · [390, claro](capturas/app/casa/casa-a-390-claro.jpg) · [820, escuro](capturas/app/casa/casa-a-820-escuro.jpg) · [820, claro](capturas/app/casa/casa-a-820-claro.jpg) | **Aprovada** em 03/12/2026, a variante A, sem ajustes (DEC-149) |
| O gêmeo 3D | G | — | — | Prancheta própria, depois do teste num Android de entrada (DEC-144) |
| **Cenas** | C (a lista), C1 (a cena), C2 (criar ou mudar uma cena), C3 (as cenas que o mordomo criou) | Saiu do site; o HTML aprovado é o commit `6f75b7e` do `avxautomacao` | [390, escuro](capturas/app/cenas/cenas-a-390-escuro.jpg) · [390, claro](capturas/app/cenas/cenas-a-390-claro.jpg) · [820, escuro](capturas/app/cenas/cenas-a-820-escuro.jpg) · [820, claro](capturas/app/cenas/cenas-a-820-claro.jpg) | **Aprovada** em 03/12/2026, a variante A, sem ajustes (DEC-152) |
| **Segurança** | S (a Segurança), S1 (a porta), S2 (o alarme), S3 (as câmeras), S4 (os sensores de segurança) | Saiu do site; o HTML aprovado é o commit `dcaa262` do `avxautomacao` | [390, escuro](capturas/app/seguranca/seguranca-a-390-escuro.jpg) · [390, claro](capturas/app/seguranca/seguranca-a-390-claro.jpg) · [820, escuro](capturas/app/seguranca/seguranca-a-820-escuro.jpg) · [820, claro](capturas/app/seguranca/seguranca-a-820-claro.jpg) | **Aprovada** em 03/12/2026, a variante A, sem ajustes (DEC-155) |
| **Ajustes** | J (os assuntos), JC (convidar alguém), J1 a J11 | Saiu do site; o HTML aprovado é o commit `d1fb9ca` do `avxautomacao` | [390, escuro, 1](capturas/app/ajustes/ajustes-a-390-escuro-1.jpg) · [390, escuro, 2](capturas/app/ajustes/ajustes-a-390-escuro-2.jpg) · [390, claro, 1](capturas/app/ajustes/ajustes-a-390-claro-1.jpg) · [390, claro, 2](capturas/app/ajustes/ajustes-a-390-claro-2.jpg) · [820, escuro, 1](capturas/app/ajustes/ajustes-a-820-escuro-1.jpg) · [820, escuro, 2](capturas/app/ajustes/ajustes-a-820-escuro-2.jpg) · [820, claro, 1](capturas/app/ajustes/ajustes-a-820-claro-1.jpg) · [820, claro, 2](capturas/app/ajustes/ajustes-a-820-claro-2.jpg) | Aprovada em 03/12/2026, na variante A (DEC-159) |
| **O mordomo** | M (a conversa) | Saiu do site; o HTML aprovado é o commit `ed8bb75` do `avxautomacao` | [390, escuro, 1](capturas/app/mordomo/mordomo-b-390-escuro-1.jpg) · [390, escuro, 2](capturas/app/mordomo/mordomo-b-390-escuro-2.jpg) · [390, claro, 1](capturas/app/mordomo/mordomo-b-390-claro-1.jpg) · [390, claro, 2](capturas/app/mordomo/mordomo-b-390-claro-2.jpg) · [820, escuro, 1](capturas/app/mordomo/mordomo-b-820-escuro-1.jpg) · [820, escuro, 2](capturas/app/mordomo/mordomo-b-820-escuro-2.jpg) · [820, claro, 1](capturas/app/mordomo/mordomo-b-820-claro-1.jpg) · [820, claro, 2](capturas/app/mordomo/mordomo-b-820-claro-2.jpg) | Aprovada em 03/12/2026, na variante B (DEC-170) |
| **A entrada** | A entrada pelo link (o convite e a entrega), os estados de quando não dá, a tela sem o link (variantes A e B) e o aviso da C2 quando a cena de entrega é guardada sem um aparelho | [`/prototipo/app/entrada/`](https://avxautomacao.com.br/prototipo/app/entrada/) | [390, escuro](capturas/app/entrada/entrada-a-390-escuro.jpg) · [390, claro](capturas/app/entrada/entrada-a-390-claro.jpg) · [820, escuro](capturas/app/entrada/entrada-a-820-escuro.jpg) · [820, claro](capturas/app/entrada/entrada-a-820-claro.jpg) · [sem o link, B, escuro](capturas/app/entrada/entrada-b-390-escuro.jpg) · [sem o link, B, claro](capturas/app/entrada/entrada-b-390-claro.jpg) | Esperando a aprovação do Jean (a variante A ou B da tela sem o link) |

## A prancheta da Casa

O que ela mostra, na ordem da árvore ([arvore.md](../fluxo/arvore.md)), com os estados da pesquisa (seção 12,
item 7):

- **I, o início:**
  - normal;
  - vazio, quando a pessoa ainda não tem favoritas e entram as cenas de entrega mais usadas (DEC-067);
  - erro, quando a Central não responde;
  - sem internet;
  - fora de casa, com e sem a mensalidade;
  - o morador com limites, no dia a dia e com um alerta de segurança acontecendo (DEC-069).
- **AV:** os quatro avisos, na ordem da DEC-069 e da DEC-095, e a confirmação de trancar.
- **H:** normal, vazio e o erro ao desfazer.
- **A1:** normal e vazio.
- **A2:** normal e o aparelho sem resposta.

Cada tela diz de que trecho do fluxograma veio e os toques. Nenhuma muda o fluxo: os toques são os da árvore (a cena
favorita a 1, a luz e o clima a 2, trancar pelo aviso a 2).

**A variante aprovada.** A prancheta mostrou duas variantes do início; o Jean aprovou a **A (a lista)**: os ambientes
em lista, com o estado de agora em palavras, como na linha I da árvore. A B (um resumo da casa no alto) saiu, com as
capturas dela (DEC-149).

**A correção de texto** (DEC-149, pela DEC-019): no aviso da cena nova do mordomo, a frase da captura "ela só existe
com o seu sim" passa, no código, a "ela já está pronta para usar e só roda sozinha com o seu sim".

**O que o design decidiu, dentro do fluxo:**

- O mordomo fica no topo de toda tela, a 1 toque (DEC-066), e a barra de baixo tem só as quatro seções: Casa, Cenas,
  Segurança e Ajustes. O morador com limites também tem as quatro: na Segurança, ele encontra só as câmeras dos
  ambientes liberados e o alerta que está acontecendo (DEC-026, DEC-069).
- A página de componentes mostra a barra com as quatro seções e, desde a aprovação, as peças das telas da Casa (o
  topo, a cena favorita, o passo, o link como alvo).
- As favoritas são a ação principal do início: a cena ligada mostra "Ligada", além da borda. O aviso fica acima delas,
  e a ação dele é um botão comum, para o início ter uma ação principal só.
- O alerta aparece só como fundo de selo e como borda do aviso (DEC-148). O estado vem sempre em palavra.
- Todo alvo de toque tem no mínimo 44 px, inclusive os links soltos (o "voltar", "A casa agiu", "Renomear").

## A prancheta de Cenas

Montada só com os componentes, inclusive as peças que vieram da Casa aprovada. O que ela mostra, na ordem da
[árvore](../fluxo/arvore.md):

- **C, a lista:** normal (as cenas pela origem: da entrega, da família e do mordomo, com o aviso da cena que espera o
  sim); o erro quando uma parte da cena não respondeu; sem internet; fora de casa; o morador com limites (só as cenas
  dos ambientes liberados, sem criar); e o instalador na casa em instalação, ainda sem cenas de entrega.
- **C1, a cena:** normal, com o "nas suas favoritas", o "mudar a cena" e, no fim, o "apagar a cena" (DEC-150,
  DEC-151); a do mordomo, que roda sozinha, com o "tirar o sim" da titular (jornada 10); a que tranca a porta e arma o
  alarme, com o sim antes (DEC-094, 1 toque a mais; a de entrega não tranca); apagar, com confirmação; e o morador com
  limites, que liga e escolhe as próprias favoritas.
- **C2, criar cena:** normal, ambiente por ambiente, com a parte da porta e do alarme só para a titular e o morador
  adulto; o erro sem nome; e a cena de entrega, do instalador.
- **C3:** a cena que espera o sim da titular (jornada 9) e o vazio.

Os toques são os da árvore: ligar outra cena a 2, aprovar a cena do mordomo a 2, a cena de entrega a 4, mais 1 por
estado.

**A variante aprovada.** A prancheta mostrou duas variantes da lista; o Jean aprovou a **A (a lista)**: cada cena
numa linha, com "Ligar" à direita, e o nome abre a cena, como a lista dos ambientes do início. A B (os blocos) saiu,
com as capturas dela, e a lista virou o padrão do App AVX na página de componentes (DEC-152).

**As Q-171 e Q-172** viraram as DEC-150 e DEC-151, como sugerido: o "A confirmar" saiu da C1, e o desenho ficou o da
sugestão. Pela DEC-150, a C1 do morador com limites ganhou o "nas suas favoritas".

## A prancheta de Segurança

Montada só com os componentes, inclusive as peças da Casa e de Cenas aprovadas (a lista, o link como alvo). O que ela
mostra, na ordem da [árvore](../fluxo/arvore.md):

- **S, a Segurança:** normal (as portas e o alarme com a ação ali mesmo, as câmeras e os sensores a 1 toque); a
  confirmação da porta e a do alarme; a porta que não respondeu; o alarme disparado; sem internet (tudo segue, menos a
  foto das câmeras, que precisa do mordomo); fora de casa, com e sem a mensalidade (dentro de casa, sem ela, só a foto
  para); o morador com limites, sem câmera
  nos ambientes dele e com o alerta acontecendo (o texto aprovado na Casa); e o instalador testando portas e alarme.
- **S1, a porta:** normal, com as últimas vezes que abriu e não abriu (sem quem, DEC-014); confirmar; a fechadura que
  não responde.
- **S2, o alarme:** desarmado, armado, disparado e confirmar.
- **S3, as câmeras:** a lista, sem vídeo ao vivo, com o "pedir a foto" em cada câmera; a foto de agora, com o que o
  mordomo viu nela e "ela não fica guardada" (DEC-035, DEC-070); sem internet; sem a mensalidade (a foto passa pelo
  mordomo, DEC-011); a câmera que não respondeu. A foto da
  prancheta é um espaço vazio, nunca uma casa de verdade.
- **S4, os sensores:** normal; disparou (a sirene tocando e o aviso aos adultos, que não se desliga); a confirmação de
  desligar a sirene, com o risco escrito antes do sim, e ela fica desligada até a titular ligar de novo (DEC-062,
  DEC-154); e o morador adulto, que vê sem desligar.

Os toques são os da árvore: trancar ou destrancar a porta a 3 e armar ou desarmar o alarme a 3, ali mesmo na
Segurança; a foto a 3; ver o que disparou a 1, pelo aviso do início; desligar a sirene a 4, como exceção (DEC-154).

**A variante aprovada.** A prancheta mostrou duas variantes das portas e do alarme; o Jean aprovou a **A (a lista)**:
cada porta e o alarme numa linha, com o estado em palavra embaixo do nome e a ação à direita, como a lista aprovada em
Cenas. A B (os blocos) saiu, com as capturas dela, e a lista com o estado entrou na página de componentes (DEC-155).

**As Q-173 e Q-174** viraram as DEC-153 e DEC-154, como sugerido: o "A confirmar" saiu, e o desenho ficou o da
sugestão. A árvore, as jornadas e o dicionário passaram a usar trancada ou destrancada e armado, desarmado ou
disparado.

## A prancheta de Ajustes

Montada só com os componentes, inclusive as peças da Casa, de Cenas e de Segurança aprovadas (a lista com o estado em
palavra, o link como alvo). O que ela mostra, na ordem da [árvore](../fluxo/arvore.md), para cada papel:

- **J, os assuntos:** a titular (convidar alguém no alto, os assuntos na ordem da árvore, o "entregar a casa" no fim e
  separado); o morador adulto; o morador com limites; o instalador, com "Montar a casa" primeiro e sem o mordomo
  (regra 8); sem internet.
- **JC, convidar alguém:** a titular, com o papel; o morador adulto, só como morador; o erro no celular.
- **J1, pessoas:** a titular, com o convite pendente e o cancelar; o morador adulto, só com os convites dele e o reenviar (regra 8); o
  compartilhar o aviso para hóspedes e funcionários (DEC-093, DEC-096).
- **J1a, uma pessoa:** o morador com limites (papel, ambientes liberados, os consentimentos dele, o que o mordomo lembra
  dele, DEC-072, DEC-087); o morador adulto, com o passar a titularidade (DEC-033); tirar e passar, com confirmação.
- **J2 e J2a, regras:** a titular, com o ligar e desligar na lista; a regra parada sem a mensalidade (DEC-060); o
  morador, só para ler; o instalador; uma regra, com o celular de cada um (DEC-064).
- **J3, avisos:** a titular, com o de segurança que não se desliga e o horário de silêncio (DEC-051, DEC-083); o morador
  com limites, só no App AVX (DEC-026).
- **J4, consentimentos:** os três, cada um com o que autoriza e o dar ou retirar ali mesmo (DEC-039, DEC-059); o
  morador com limites, que só vê.
- **J5, o nome do mordomo**, com e sem nome; **J10, o que o mordomo lembra:** a lista, corrigir, vazio e o morador com
  limites, que só vê.
- **J6, mensalidade:** ativa, parada e sem mensalidade, com o que ela libera e sem preço; **J7, a Central:** o resumo
  simples e o código da Central para o suporte (DEC-132), sem internet, e os sinais técnicos do instalador.
- **J9, ambientes:** a lista, criar e renomear; **J11, montar a casa:** os ambientes, um ambiente, adicionar aparelho
  (do catálogo ou do cliente, DEC-049) e pôr no lugar no gêmeo (um espaço vazio, nunca uma planta de verdade).
- **J8, entregar a casa:** o que sai e o que fica, o prazo de até 15 dias, confirmar e o pedido feito com o desistir
  (DEC-038, DEC-134).

Os toques são os da árvore: um assunto a 2; convidar a 4 e tirar um morador a 5 (exceções); compartilhar o aviso, o
escolher dos avisos e apagar um item do que o mordomo lembra a 3; renomear e criar um ambiente a 4, adicionar um
aparelho a 5 e pôr no lugar a 6 (exceções); entregar a casa e cancelar a mensalidade a 4 (exceções, DEC-157).

**O nome do canal de mensagens.** A prancheta é pública, e o site nunca escreve o nome do canal de mensagens do mordomo:
nela, o canal aparece como "por mensagem". No código do App AVX, o canal tem o nome dele (DEC-018).

**A variante aprovada.** A prancheta mostrou duas variantes da lista de assuntos; o Jean aprovou a **A (uma lista
só)**: os assuntos na ordem da árvore, cada um com como está em palavra embaixo do nome. A B (os grupos com rótulo)
saiu, com as capturas dela, e a lista dos assuntos, com o perigoso no fim, entrou na página de componentes (DEC-159).

**As Q-175 a Q-177** viraram as DEC-156 a DEC-158, como sugerido: o "A confirmar" saiu de JC e de J6, e o desenho
ficou o da sugestão. A árvore ganhou a linha JC, o cancelar da mensalidade no fim de J6 (4 toques, exceção) e o ligar
da sirene em S4 (3 toques).

## A prancheta do mordomo

A tela M, a conversa com o mordomo, montada com as peças das quatro seções aprovadas. Ela segue o
[mordomo.md](../fluxo/mordomo.md) e a [árvore](../fluxo/arvore.md) (a regra 2: a 1 toque de qualquer tela, e a conversa
não é uma seção). Os moradores da casa inventada deram ao mordomo o nome Íris. O que ela mostra:

- **A conversa:** a titular, aberta no início; aberta num ambiente ("apaga aqui" vale para ele); ouvindo, com a voz
  que não fica guardada; a primeira conversa, que diz o que o mordomo faz; e o mordomo sem nome, que é "a casa"
  (DEC-008).
- **Os pedidos que pedem o sim:** a porta, antes e depois do sim (só no App AVX, DEC-018); uma cena nova pedida; uma
  regra, um convite e um renomear, só da titular (DEC-071, DEC-081, DEC-082, DEC-156).
- **As perguntas:** a foto de uma câmera, sem vídeo ao vivo e sem ficar guardada (DEC-035, DEC-052); por que a casa
  fez algo, sem dizer ao morador quem pediu (DEC-044); o tempo lá fora (DEC-089); o que ele lembra (DEC-087).
- **Quando ele não faz:** não entendeu, com as cenas mais próximas; um assunto de fora da casa (DEC-084); o que fica
  fora dele, com o caminho no App AVX (DEC-086); o que a pessoa não pode.
- **Quando ele está parado:** sem internet; a OpenAI fora do ar; sem a mensalidade, para a titular (com o caminho para
  J6) e para o morador; o consentimento no primeiro uso (DEC-039); e o morador com limites ainda sem o consentimento,
  que só a titular dá (DEC-072).
- **O morador com limites:** só os ambientes liberados, só no App AVX (DEC-026, DEC-034).
- **Apagar a conversa:** no fim, separado, com confirmação, a 3 toques; só a própria pessoa apaga a dela (DEC-169).

Os toques são os da árvore: falar com o mordomo a 1, de qualquer tela, mais o pedido; as frases são as do
mordomo.md (1 para o de todo dia, 2 com o sim, 3 no convite sem o papel). Falar é a ação principal da tela; nos
pedidos que esperam o sim, a ação principal passa a ser o sim. O instalador não tem o mordomo (regra 8).

**O nome do canal de mensagens.** Como em Ajustes, a prancheta é pública, e o canal aparece como "por mensagem".

**A variante aprovada.** A prancheta mostrou duas variantes da conversa; o Jean aprovou a **B (os balões)**, sem
ajustes: as falas em balões, a pessoa de um lado e o mordomo do outro, com quem fala e a hora em cima. A A (a lista)
saiu, com as capturas dela, e a conversa em balões entrou na página de componentes (DEC-170). A Q-182 virou a DEC-169:
o "A confirmar" saiu do apagar da conversa, e o desenho ficou o da sugestão. Os textos do consentimento seguem as
DEC-166 (o contexto só de quem consentiu) e DEC-167 (o responsável pela criança).

**Com o mordomo, todas as pranchetas do App AVX estão aprovadas**, menos a do gêmeo 3D (DEC-144). O código do App AVX
(PR 15 do plano) começou pela Casa e seguiu por Cenas, Segurança, Ajustes e a conversa com o mordomo, na pasta [`app/`](../../app/LEIA-ME.md)
(DEC-171), com as capturas das telas em código ([Casa](capturas/app-codigo/casa/), [Cenas](capturas/app-codigo/cenas/),
[Segurança](capturas/app-codigo/seguranca/), [Ajustes](capturas/app-codigo/ajustes/), [o mordomo](capturas/app-codigo/mordomo/)) ao lado das da
prancheta. Em
Ajustes, o horário de silêncio e o pôr no lugar seguem a árvore (3 e 6 toques), e não a prancheta (DEC-174).

## As pranchetas do painel técnico e do site novo

Feitas por uma segunda sessão pelo mesmo método (PRs 11 e 12 do plano) e aprovadas pelo Jean em 03/12/2026, na
variante A. Como no App AVX, a prancheta aprovada sai do site, e o que fica é a captura e o commit no histórico do
`avxautomacao`; aqui, a saída é no PR que faz o código, porque até lá elas são a referência dele.

| Prancheta | Telas | Endereço | Capturas | Situação |
| --- | --- | --- | --- | --- |
| **O painel técnico** | P (o início), P1 a P7 ([frota.md](../fluxo/frota.md)) | `https://avxautomacao.com.br/prototipo/painel/` | [as fotos, em 390 e 820 px, claro e escuro](capturas/painel/LEIA-ME.md) | Aprovada em 03/12/2026, na variante A (DEC-160); sai do site no PR 16 (o painel em código) |
| **O site novo** | O Início, o simulador e o formulário de contato ([venda.md](../fluxo/venda.md)) | `https://avxautomacao.com.br/prototipo/site/` | [as fotos, em 390 e 820 px, no escuro](capturas/site/LEIA-ME.md) | Aprovada em 03/12/2026, na variante A, com o Início inteiro (DEC-161); sai do site no PR 18 (o site novo em código) |

**O painel (DEC-160):** as seções numa coluna à esquerda, no largo, e "Entregar a casa" separado no fim; no celular,
atrás de "Seções". Os nomes das seções, o código da Central ("AVX-" e 4 algarismos) com a busca no alto das Centrais,
o reset confirmado escrevendo o código e com a cara do perigo, e cada papel vendo só o que é dele. O que o
credenciamento do instalador pede (a Q-178) virou a DEC-165: o painel em código (PR 16) traz os campos.

**O site (DEC-161):** o simulador como ação principal do Início; "Telefone (opcional)"; "Recomeçar o projeto" com
"Recomeçar" e "Agora não"; o aviso antes de pedir com o resumo de mais de 3.000 letras; o aviso de cookies como hoje; e
o Início com a promessa, as frases da marca, a linha AVX, a demonstração do App AVX, as marcas compatíveis, o portfólio
com a valorização, como funciona e a chamada final, nenhuma como ação principal. O portfólio só entra no site
publicado com o primeiro projeto real aprovado.

## A prancheta da entrada

A primeira entrada de um celular na casa, pelo fluxo da DEC-195 e da DEC-198 ([integracao.md](../fluxo/integracao.md),
seção 2), e o aviso da C2 quando a cena de entrega fica sem um aparelho. O que ela mostra:

- **pelo link:** o convite (a moradora convidada) e a entrega (o titular, ao lado do instalador), com a casa e o código
  já preenchidos e o celular para escrever; conferindo; e, no iPhone, o lembrete de pôr o App AVX na Tela de Início;
- **quando não dá:** o código que não confere (a mesma resposta para errado, vencido ou já usado), muitas tentativas, a
  primeira entrada pelo portão sem a mensalidade, a do morador com limites pelo portão e a Central que não responde;
- **sem o link:** a variante A só orienta (abrir o link ou pedir um código novo); a B também deixa escrever o código da
  Central, o código e o celular à mão;
- **C2:** a cena de entrega guardada sem o ar-condicionado, com o estado em palavra e "Salvar de novo".

Os toques são os do fluxograma: o link fica fora da conta, e entrar leva 2 (o celular e entrar). Nenhuma tela muda o
fluxo. A tela de entrada não tem a barra das seções, porque a pessoa ainda não está na casa.

## Questões abertas para o Jean

A escolha da variante e a lista do que muda são a aprovação de cada prancheta, e não uma questão. As lacunas do
fluxograma que as pranchetas acharam viraram decisões: as Q-171 e Q-172, da prancheta de Cenas, as DEC-150 e DEC-151; as
Q-173 e Q-174, da prancheta de Segurança, as DEC-153 e DEC-154; as Q-175 a Q-177, da prancheta de Ajustes e da revisão
de Segurança, as DEC-156 a DEC-158; a Q-178, do painel (o que o credenciamento do instalador pede), a DEC-165; e a
Q-182, da prancheta do mordomo (apagar a própria conversa), a DEC-169. As Q-186 e Q-187, da seção Ajustes em código (os toques de mudar o horário de silêncio e de pôr um
aparelho no lugar; o dia do lembrete do mês), viraram as DEC-174 e DEC-175.
