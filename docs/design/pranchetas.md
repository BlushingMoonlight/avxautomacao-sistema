# As pranchetas do App AVX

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
| **Segurança** | S (a Segurança), S1 (a porta), S2 (o alarme), S3 (as câmeras), S4 (os sensores de segurança) | `https://avxautomacao.com.br/prototipo/app/seguranca/` | [A, 390, escuro](capturas/app/seguranca/seguranca-a-390-escuro.jpg) · [A, 390, claro](capturas/app/seguranca/seguranca-a-390-claro.jpg) · [A, 820, escuro](capturas/app/seguranca/seguranca-a-820-escuro.jpg) · [A, 820, claro](capturas/app/seguranca/seguranca-a-820-claro.jpg) · [B, 390, escuro](capturas/app/seguranca/seguranca-b-390-escuro.jpg) · [B, 390, claro](capturas/app/seguranca/seguranca-b-390-claro.jpg) | Primeira rodada, esperando o Jean (e as Q-173 e Q-174) |
| O mordomo | M | — | — | Depois de Segurança |
| Ajustes | J, JC, J1 a J11 | — | — | Por último |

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
  desligar a sirene, com o risco escrito antes do sim (DEC-062); e o morador adulto, que vê sem desligar.

Os toques são os da árvore: a porta a 3 (abrir ou fechar; na sugestão da Q-173, destrancar ou trancar) e o alarme a 3,
ali mesmo na Segurança; a foto a 3; ver
o que disparou a 1, pelo aviso do início.

**As duas variantes das portas e do alarme (S):**

- **A (a lista):** cada porta e o alarme numa linha, com o estado embaixo do nome e a ação à direita, como a lista
  aprovada em Cenas;
- **B (os blocos):** cada porta e o alarme num bloco, com o estado em cima e a ação na largura toda.

**O que depende de resposta:** as palavras da porta e do alarme (Q-173) e o que é desligar a sirene (Q-174). As telas
mostram a sugestão das duas, marcadas "A confirmar"; se a resposta for outra, só essa parte muda.

## Questões abertas para o Jean

A escolha da variante e a lista do que muda são a aprovação de cada prancheta, e não uma questão. As lacunas do
fluxograma que as pranchetas acharam viraram decisões: as Q-171 e Q-172, da prancheta de Cenas, as DEC-150 e DEC-151. Da prancheta de Segurança, duas lacunas da
[árvore](../fluxo/arvore.md), também em [questoes-abertas.md](../questoes-abertas.md): a Q-173 (as palavras da porta e
do alarme) e a Q-174 (o que é desligar a sirene).
