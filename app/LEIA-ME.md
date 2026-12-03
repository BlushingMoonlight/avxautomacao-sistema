# O App AVX, em código

Para as sessões do Claude e para quem confere os PRs. Esta pasta é o código do **App AVX** (peça 6 e PR 15 do
[plano do projeto inteiro](../docs/planos/projeto-inteiro.md)): um app web instalável (DEC-120), com as telas guardadas
no celular e os dados e os comandos sempre da Central (DEC-137). Ele nasce das **pranchetas aprovadas pelo Jean**
([pranchetas.md](../docs/design/pranchetas.md)) e do fluxo da [árvore](../docs/fluxo/arvore.md), uma seção por PR. As
escolhas técnicas estão na DEC-171.

**Situação:** a seção **Casa** está no código (I, AV, H, A1 e A2, com todos os estados da prancheta e o lembrete do mês
da DEC-168), rodando com a **Central simulada**. Cenas, Segurança, Ajustes e a conversa com o mordomo vêm nos próximos
PRs; até lá, a tela delas diz que ainda não está no código. O app ainda não está no ar: o endereço
`app.avxautomacao.com.br` espera o DNS e o servidor da AVX (plano, seção 4, e PR 14), e a Central de verdade espera a
integração da AVX no Home Assistant (um PR próprio) e as compras.

## O que tem

| Arquivo | O que é |
| --- | --- |
| [`index.html`](index.html) | A página única do app: o casco onde as telas são desenhadas |
| [`app.css`](app.css) | O casco (a coluna da tela, a barra presa no pé); só tokens |
| [`design/`](design/ORIGEM.md) | As **cópias** dos tokens, dos componentes e da fonte do `avxautomacao`, a única fonte, num commit fixo |
| [`js/app.js`](js/app.js) | Escolhe a tela pelo endereço, pede o estado à Central e manda os comandos |
| [`js/central.js`](js/central.js) | O **contrato** com a Central: o que o app pede e o que ela devolve, com os nomes do dicionário |
| [`js/central-simulada.js`](js/central-simulada.js) | A casa inventada das pranchetas (a Marina, o Rafael e o Theo), só na memória da página |
| [`js/telas/`](js/telas/casa.js) | As telas: a moldura (o topo, o mordomo a 1 toque e a barra), a Casa e as partes que ainda não estão no código |
| [`js/texto.js`](js/texto.js) | As palavras e os números (23,5 °C, 70%, a saudação pela hora de Brasília) |
| [`sw.js`](sw.js) e [`manifest.webmanifest`](manifest.webmanifest) | O que faz dele um app instalável que abre sem internet; nunca guarda dado da casa |
| [`testes/`](testes/telas.mjs) | O conferidor e o teste das telas no Chromium (Action "Conferir o App AVX") |

```mermaid
flowchart LR
  T[js/telas<br/>a Casa, a moldura] --> A[js/app.js<br/>o endereço e os toques]
  A --> C{js/central.js<br/>o contrato}
  C --> S[Central simulada<br/>a casa inventada]
  C -.-> R[A Central de verdade<br/>a integração da AVX, num PR próprio]
```

## Como ver e testar

Na pasta `app/`, sirva os arquivos e abra no navegador (o app usa módulos, que não abrem por `file://`):

```bash
python3 -m http.server 8000
```

O endereço escolhe o que a Central simulada mostra, para ver cada estado da prancheta:

- `?papel=titular` (o padrão), `morador`, `limites` (o Theo) ou `instalador`;
- `?rede=casa` (o padrão), `fora`, `fora-sem-mensalidade`, `sem-internet` ou `central-fora`;
- `?cenario=normal` (o padrão), `vazio`, `seguranca`, `casa-vazia`, `regra` ou `lembrete`;
- `?falha=cortina-suite` faz um aparelho não responder.

Por exemplo, `http://localhost:8000/?papel=limites&cenario=seguranca`.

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

Três pontos que a prancheta da Casa não desenhou e o código precisou resolver; o app segue a sugestão até o Jean
responder, e só aquela parte muda se a resposta for outra: a **Q-183** (onde abrem os avisos que chegaram no horário
de silêncio), a **Q-184** (como abrir uma luz e renomear um aparelho a partir do ambiente) e a **Q-185** (as palavras
do lembrete do mês, da DEC-168, que não teve prancheta). O botão do gêmeo (G) fica fora do início até a peça 12.
