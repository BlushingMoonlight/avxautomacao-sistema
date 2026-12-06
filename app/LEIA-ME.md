# O App AVX, em código

Para as sessões do Claude e para quem confere os PRs. Esta pasta é o código do **App AVX** (peça 6 e PR 15 do
[plano do projeto inteiro](../docs/planos/projeto-inteiro.md)): um app web instalável (DEC-120), com as telas guardadas
no celular e os dados e os comandos sempre da Central (DEC-137). Ele nasce das **pranchetas aprovadas pelo Jean**
([pranchetas.md](../docs/design/pranchetas.md)) e do fluxo da [árvore](../docs/fluxo/arvore.md), uma seção por PR. As
escolhas técnicas estão na DEC-171.

**Situação:** as seções **Casa** (I, AV, H, A1 e A2, com todos os estados da prancheta e o lembrete do mês da DEC-168)
e **Cenas** (C, C1, C2 e C3: ligar, ligar em parte, a porta e o alarme com o sim, as favoritas, criar, mudar e apagar, e
o sim às cenas do mordomo), **Segurança** (S, S1, S2, S3 e S4: a porta e o alarme com confirmação, a foto de agora
que não fica guardada, os sensores, a sirene da titular e o teste do instalador) e **Ajustes** (J, JC e J1 a J11: as
pessoas e os convites, as regras, os avisos, os consentimentos, o nome do mordomo e o que ele lembra, a mensalidade, a
Central, os ambientes, montar a casa e entregar a casa, cada papel com o que é dele) estão no código, rodando com a
**Central simulada**. Montar uma regra e assinar a mensalidade dizem que ainda não estão no código: chegam com a
integração no Home Assistant e com a cobrança. A **conversa com o mordomo** (M, nos balões da variante B) também está
no código, com o **mordomo simulado** ([`js/mordomo-simulado.js`](js/mordomo-simulado.js)): ele entende poucas frases,
por palavras, e responde como a prancheta (o que fez, com o desfazer; o sim da porta, da cena, da regra, do convite e
do nome novo; o caminho do que não faz; só a casa); a voz vira uma frase fixa. A IA de verdade (a OpenAI pela Central,
DEC-009, DEC-020) entra com a integração. Com ela, as quatro seções e a conversa estão no código. O app ainda não está no ar: o endereço
`app.avxautomacao.com.br` espera o DNS e o servidor da AVX (plano, seção 4, e PR 14), e a Central de verdade espera a
integração da AVX no Home Assistant, que saiu ([`central/integracao/`](../central/integracao/LEIA-ME.md)).

**A Central de verdade** (DEC-201): a `CentralReal` ([`js/central.js`](js/central.js)) fala com a porta da integração
dentro de casa, no nome da Central, e de fora pelo portão, e a **entrada** ([`js/telas/entrada.js`](js/telas/entrada.js),
da prancheta aprovada, DEC-199) leva o celular para dentro da casa pelo link da mensagem: 2 toques depois do link, cada
recusa dizendo o que fazer e, no iPhone, o lembrete da Tela de Início. Na C2, a cena de entrega guardada sem um
aparelho (o clima que não diz o modo) diz qual ficou de fora (DEC-198). O app usa a Central de verdade no endereço
`app.avxautomacao.com.br` (ou com `?central=real`); em qualquer outro endereço, a simulada.

## O que tem

| Arquivo | O que é |
| --- | --- |
| [`index.html`](index.html) | A página única do app: o casco onde as telas são desenhadas |
| [`app.css`](app.css) | O casco (a coluna da tela, a barra presa no pé); só tokens |
| [`design/`](design/ORIGEM.md) | As **cópias** dos tokens, dos componentes e da fonte do `avxautomacao`, a única fonte, num commit fixo |
| [`js/app.js`](js/app.js) | Escolhe a tela pelo endereço, pede o estado à Central e manda os comandos |
| [`js/central.js`](js/central.js) | O **contrato** com a Central: o que o app pede e o que ela devolve, com os nomes do dicionário |
| [`js/central-simulada.js`](js/central-simulada.js) | A casa inventada das pranchetas (a Marina, o Rafael e o Theo), só na memória da página |
| [`js/telas/`](js/telas/casa.js) | As telas: a moldura (o topo, o mordomo a 1 toque e a barra), a Casa, as Cenas, a Segurança, os Ajustes e a conversa com o mordomo |
| [`js/texto.js`](js/texto.js) | As palavras e os números (23,5 °C, 70%, a saudação pela hora de Brasília) |
| [`sw.js`](sw.js) e [`manifest.webmanifest`](manifest.webmanifest) | O que faz dele um app instalável que abre sem internet; nunca guarda dado da casa |
| [`testes/`](testes/telas.mjs) | O conferidor e o teste das telas no Chromium (Action "Conferir o App AVX") |

```mermaid
flowchart LR
  T[js/telas<br/>a Casa, a moldura] --> A[js/app.js<br/>o endereço e os toques]
  A --> C{js/central.js<br/>o contrato}
  C --> S[Central simulada<br/>a casa inventada]
  C --> R[CentralReal<br/>a integração da AVX, dentro de casa ou pelo portão]
```

## Como ver e testar

Na pasta `app/`, sirva os arquivos e abra no navegador (o app usa módulos, que não abrem por `file://`):

```bash
python3 -m http.server 8000
```

O endereço escolhe o que a Central simulada mostra, para ver cada estado da prancheta:

- `?papel=titular` (o padrão), `morador`, `limites` (o Theo) ou `instalador`;
- `?rede=casa` (o padrão), `fora`, `fora-sem-mensalidade`, `sem-internet` ou `central-fora`;
- `?cenario=normal` (o padrão), `vazio`, `seguranca`, `casa-vazia`, `regra`, `lembrete`, `disparo` (o alarme
  disparado) ou `sirene-desligada`;
- `?mensalidade=nao`, dentro de casa sem a mensalidade (a foto das câmeras para);
- `?falha=cortina-suite` faz um aparelho não responder (também `porta-frente`, a fechadura, e `cam-garagem`, a câmera) (com `cortina-living`, a cena Jantar liga em parte).

Por exemplo, `http://localhost:8000/?papel=limites&cenario=seguranca`. Com `?falha=clima-suite`, o instalador vê a
cena de entrega guardada sem o clima da suíte.

Com `?central=real`, o app usa a `CentralReal`: sem uma Central de verdade, só a entrada aparece (`#/entrar/convite/AVX-0142/482917`
abre a entrada pelo link; sem ele, a tela sem o link).

Os testes, da raiz do repositório:

```bash
node app/testes/conferir.mjs
```

```bash
npm install --no-save --no-package-lock playwright && node app/testes/telas.mjs --capturas=telas-app
```

O primeiro confere as cópias do design, os valores fora dos tokens e o service worker. O segundo abre cada tela em
cada estado e papel, em 320, 390 e 820 px, no claro e no escuro, e confere o que a pesquisa de design cobra (nada rola
para o lado, nenhum texto cortado, alvos de 44 px, letra de 12 px, uma ação principal por tela); depois conta os
toques da árvore e testa os comandos. Com `--capturas`, tira as fotos para o PR.

## As regras desta pasta

- **O desenho é o aprovado.** As telas seguem as pranchetas e os componentes; nada de cor, tamanho ou tempo fora dos
  tokens, e o design só muda no `avxautomacao` (trazido de novo pelo [`design/ORIGEM.md`](design/ORIGEM.md)). O que o
  código precisou decidir sem prancheta vira questão para o Jean
  ([questoes-abertas.md](../docs/questoes-abertas.md)).
- **O fluxo manda.** O que cada tela mostra, a ação principal, o que cada papel encontra e os toques são os da
  [árvore](../docs/fluxo/arvore.md); o teste das telas conta os toques.
- **Nada da casa no celular.** O estado vive na memória, enquanto o app está aberto; o service worker guarda só as
  telas. Só dados inventados aqui (DEC-110): a Central simulada nunca tem dado de cliente.
- **O nome do canal de mensagens** aparece pelo nome dele no App AVX (DEC-018); nesta seção, ele ainda não aparece.
- Ao mudar um arquivo das telas, suba a `VERSAO` do [`sw.js`](sw.js).

## Questões abertas para o Jean

Nenhuma em aberto. As Q-186 a Q-188 viraram as DEC-174 a DEC-176: o horário de silêncio a 3 toques e o pôr no lugar a
6, como a árvore (a tela mudou); o lembrete do mês no último dia, nos meses sem o dia da entrega; e o nome da criança
no nome de um ambiente, que vai à OpenAI como "um morador". Os três pontos que a prancheta da Casa não desenhou (os
avisos do silêncio, o "Ajustar" do ambiente e as palavras do lembrete do mês) foram aprovados como estão no código
(DEC-172). O botão do gêmeo (G) fica fora do início
até a peça 12.
