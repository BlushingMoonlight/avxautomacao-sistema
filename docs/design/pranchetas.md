# As pranchetas do App AVX

O índice das pranchetas do App AVX (PR 10 do [plano do projeto inteiro](../planos/projeto-inteiro.md)), para o Jean
aprovar no iPad e para as sessões do Claude construírem depois. É a etapa 3 do método do ADR 0004
([fase-2.md](../planos/fase-2.md)): uma prancheta por seção, com todas as telas e estados lado a lado, feita só com os
tokens e os componentes do `avxautomacao` (`assets/design/`, DEC-142 a DEC-144 e DEC-148) e com dados inventados.

As pranchetas ficam no site, fora do sitemap e com `noindex`, e as capturas (390 e 820 px, escuro e claro) ficam aqui,
em [capturas/app/](capturas/app/). O "antes" é a demonstração atual do site, o `app.html`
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
| **Casa** | I (o início), AV (o aviso que pede ação), H (A casa agiu), A1 (o ambiente), A2 (o aparelho) | `https://avxautomacao.com.br/prototipo/app/casa/` | [A, 390, escuro](capturas/app/casa/casa-a-390-escuro.jpg) · [A, 390, claro](capturas/app/casa/casa-a-390-claro.jpg) · [A, 820, escuro](capturas/app/casa/casa-a-820-escuro.jpg) · [A, 820, claro](capturas/app/casa/casa-a-820-claro.jpg) · [B, 390, escuro](capturas/app/casa/casa-b-390-escuro.jpg) · [B, 390, claro](capturas/app/casa/casa-b-390-claro.jpg) | Primeira rodada, esperando o Jean |
| O gêmeo 3D | G | — | — | Prancheta própria, depois do teste num Android de entrada (DEC-144) |
| Cenas | C, C1, C2, C3 | — | — | A próxima |
| Segurança | S, S1 a S4 | — | — | Depois de Cenas |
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

Cada tela diz de que trecho do fluxograma veio e os toques. Na variante A, nenhuma muda o fluxo: os toques são os da árvore (a cena
favorita a 1, a luz e o clima a 2, trancar pelo aviso a 2).

**As duas variantes do início.** As duas têm as mesmas telas, ações e toques:

- **A (a lista):** os ambientes em lista, com o estado de agora em palavras. É a mais perto do fluxograma.
- **B (o resumo):** um resumo da casa no alto (as portas, as luzes, o alarme), como a pesquisa sugere na seção 2,
  item 3, e os ambientes em blocos de dois. O resumo é **conteúdo novo** no início: a linha I da árvore não o tem.
  Se o Jean escolher a B, uma DEC nova põe o resumo na linha I do [arvore.md](../fluxo/arvore.md), antes do código.

**O que o design decidiu, dentro do fluxo:**

- O mordomo fica no topo de toda tela, a 1 toque (DEC-066), e a barra de baixo tem só as quatro seções: Casa, Cenas,
  Segurança e Ajustes. O morador com limites também tem as quatro: na Segurança, ele encontra só as câmeras dos
  ambientes liberados e o alerta que está acontecendo (DEC-026, DEC-069).
- A página de componentes mostrava "Início" e "Mordomo" na barra. Ela foi corrigida no mesmo PR para as quatro seções.
- As favoritas são a ação principal do início: a cena ligada mostra "Ligada", além da borda. O aviso fica acima delas,
  e a ação dele é um botão comum, para o início ter uma ação principal só.
- O alerta aparece só como fundo de selo e como borda do aviso (DEC-148). O estado vem sempre em palavra.
- Todo alvo de toque tem no mínimo 44 px, inclusive os links soltos (o "voltar", "A casa agiu", "Renomear").

## Questões abertas para o Jean

Nenhuma questão nova. A escolha entre as variantes A e B e a lista do que muda são a aprovação da prancheta, e não uma
questão.
