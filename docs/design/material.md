# Material de vendas: a pesquisa de design, o formato e a técnica do PDF

A pesquisa de design do material de vendas da AVX (DEC-177; a ficha técnica, DEC-180), o passo 2 do método (fluxo, pesquisa, protótipo em HTML,
código; ADR 0004 do `saas-standards`). O fluxo, com o que cada página responde, está em
[`docs/fluxo/material.md`](../fluxo/material.md). Pesquisada e escrita em 03/12/2026, no horário de Brasília, a partir
do plano do Jean das 20h40 (que já trazia a pesquisa de conteúdo e de técnica) e de uma conferência das fontes abaixo.

## 1. O formato

| O quê | A escolha | Por quê |
| --- | --- | --- |
| A página | Celular em pé, 9:16, 1080 × 1920 px por página | Quem recebe lê no celular, na conversa; uma página por tela, sem aproximar |
| Quantas | 8 em cada material (o plano pede de 6 a 10) | Uma ideia por página: a capa, a situação, os 3 passos, o detalhe, as categorias, o apoio ou a internet, a prova, a chamada |
| A letra | O corpo a 32 px no PDF (24 pt, o topo da faixa de 16 a 24 pt do plano); nada abaixo de 26 px | No PDF aberto no celular, a página de 1080 px fica com cerca de um terço do tamanho: o corpo vira cerca de 12 px, e o rótulo, cerca de 9 px. Por isso o link da página vai junto: no site, a letra nunca fica abaixo de 12 px, e a página cresce em vez de cortar |
| A capa | Foto grande, a promessa e o assunto ("Para arquitetos") | É a prévia que aparece na conversa antes de abrir (seção 3) |
| Cada página | O nome AVX, o assunto, o número ("3 / 8") e a assinatura curta no rodapé | O PDF é repassado; cada página se entende sozinha |
| O modo | Só o escuro da marca, como o site (DEC-143) | O luxo da marca: o ink, o bone e o Vermelho AVX como acento único |
| As fotos | As do banco de imagens que o site já usa, com "Imagem ilustrativa" | Nada de casa real nem de projeto inventado (o padrão de marca) |
| A chamada | Uma só, a reunião com o Jean, na última página, como a ação principal | Uma ação principal por tela (o sistema de design) |

**Luxo é decidir o que não mostrar** (o plano): foto grande, pouco texto por página e o claim com a redação fechada
como a frase de destaque. Os tokens do material estão no `tokens.css` do site (DEC-177): os tamanhos andam com a
largura da página, para a mesma página caber na tela do celular e no PDF.

## 1.1 A ficha técnica (DEC-180)

| O quê | A escolha | Por quê |
| --- | --- | --- |
| A página | O mesmo formato dos outros dois: 9:16, 1080 × 1920 px, só o escuro, a mesma Action | O Jean pediu o mesmo formato; o arquiteto recebe os dois juntos |
| Quantas | 7: a capa, como ler, a parede, os sensores, o som e as cortinas, a Central e a chamada | Dois produtos por página, para a tabela caber na letra do material sem aproximar |
| A tabela | Uma por família, de duas colunas e quatro linhas (o que faz, o que a obra costuma pedir, a rede, o modelo e as medidas); o nome da família e o que ela é em cima (DEC-193) | A tabela simples que o Jean pediu; no celular, duas colunas cabem em 320 px sem rolar para o lado |
| "No projeto, conforme o orçamento" | O modelo e as medidas, em letra mais apagada que a resposta, sempre em palavra (antes, o "Na proposta" campo por campo, que saiu pela DEC-193) | O arquiteto vê de relance que o modelo muda de projeto para projeto; o estado em palavra, além da cor (o sistema de design) |
| As fotos | Só na capa | A ficha é para consultar; a foto fica para os outros dois materiais |

**A pesquisa da ficha** foi nos repositórios, e não fora, porque o Jean pediu nada inventado: o catálogo do site (o
nome técnico de cada produto, como "Interruptor N Teclas" e "Tomada inteligente 10A/20A"), o dicionário
([`dados.md`](../fluxo/dados.md)) e as DEC-004, DEC-006 e DEC-122 (a Central e o nobreak). A rede, antes "de preferência Zigbee e Matter",
passou a ser a Wi-Fi da casa, sem gateway e sem a nuvem (DEC-181). Desde a DEC-193, cada nome AVX é uma família: a ficha diz o que a obra costuma pedir em termos gerais, e o modelo e
as medidas são definidos em cada projeto, conforme o orçamento do cliente.

## 2. A técnica do PDF

- **A página no site é a fonte:** `material/arquiteto/` e `material/cliente/` no `avxautomacao`, com `noindex` e fora
  do sitemap, mostrando as páginas em pilha. O PDF sai dela.
- **O Chromium, pelo Playwright:** `page.pdf` com `preferCSSPageSize` (o `@page` de 1080 × 1920 px manda),
  `printBackground`, `tagged` (as marcas de acessibilidade) e `outline` (o sumário). As duas últimas opções existem
  desde a versão 1.42 do Playwright e vêm desligadas por padrão (a referência da API do Playwright, conferida em
  03/12/2026). Depois, o `pdf-lib` grava o título, o autor (AVX), o assunto e a língua (`pt-BR`).
- **A Inter do próprio site** vai dentro do PDF; o logo é um SVG com o texto "AVX." (o ponto em Vermelho AVX).
- **A foto nunca vira uma faixa:** ela fica com o espaço que o texto deixa, com um mínimo (302 px no PDF), e a legenda
  "Imagem ilustrativa" vai sobre uma faixa do fundo, para se ler sobre qualquer foto. O `material_pdf.mjs` confere
  também a página no celular, a 320, 360 e 390 px.
- **As fotos comprimidas:** 1080 px de largura, JPEG a 72%, de 80 a 330 KB cada. O `@page` não precisa de imagem de
  fundo: cada página ocupa a folha inteira, sem margem.
- **O tamanho do arquivo, medido:** cerca de 0,8 MB cada um, abaixo do alvo de 2 a 5 MB do plano, que era inferência.
  Menor é melhor para mandar pelo celular; o `scripts/material_pdf.mjs` avisa acima de 5 MB e bloqueia acima de 10 MB.
- **A Action "Material de vendas"** do site: em todo PR que mexe no material, gera os PDFs e as fotos das páginas no
  artefato do PR, para conferir; no Merge, gera os PDFs e publica o site inteiro no GitHub Pages, com os PDFs nos
  endereços fixos. O PDF nunca entra no repositório. Para isso, o Pages publica pela Action, e não mais pela branch
  `main` (o passo do Jean no PR do site).

## 3. O que se sabe, e o que é inferência

| Achado | Fonte e data | Tipo |
| --- | --- | --- |
| O Código de Ética e Disciplina do CAU (Resolução CAU/BR 52/2013, de 06/09/2013) proíbe ao arquiteto receber vantagem de fornecedor por especificar produto, a "reserva técnica" | [Engenharia 360, "Reserva técnica: entenda a polêmica"](https://engenharia360.com/reserva-tecnica-entenda-polemica-sobre-o-recebimento-de-comissoes/), lido em 03/12/2026; a Lei 12.378/2010, art. 18 | Norma (o item exato vai na revisão jurídica do Jean) |
| As opções `tagged` e `outline` do `page.pdf` existem desde o Playwright 1.42 | A referência da API do Playwright; o teste `test_pdf.py` do pacote do Debian (1.55), conferidos em 03/12/2026 | Documentação |
| O `preferCSSPageSize` faz o `@page` do CSS mandar no tamanho | [A referência Java do Playwright](https://javadoc.io/static/com.microsoft.playwright/playwright/1.26.0/com/microsoft/playwright/Page.PdfOptions.html), 03/12/2026 | Documentação |
| A conversa mostra a primeira página do PDF como prévia, mas nem sempre (arquivo grande ou pesado em imagem pode ficar sem prévia) | [Relatos na comunidade da Adobe](https://community.adobe.com/t5/acrobat-reader-mobile-discussions/pdf-preview-disappeared-in-whatsapp/m-p/12792239) e [a ajuda da WPS](https://www.wps.com/office-quick-solution/pdf-troubleshooting/how-to-fix-whatsapp-pdf-preview-thumbnail-not-showing/), 03/12/2026 | Relato, sem documento oficial |
| O que o arquiteto brasileiro espera de um fornecedor de automação | Não há dado brasileiro | Inferência: a estrutura se ajusta com o que a Maria ouvir |
| De 6 a 10 páginas e de 2 a 5 MB | O plano | Inferência: medido no arquivo real (8 páginas, cerca de 0,8 MB) |

## 4. As capturas

As 23 páginas, tiradas do próprio PDF pelo `node scripts/material_pdf.mjs --capturas=...` do site em 04/12/2026, em
1080 × 1920 px, e os três PDFs para abrir no iPad, em [capturas/material/](capturas/material/LEIA-ME.md).

## Questões abertas para o Jean

Nenhuma. As Q-189 a Q-191 viraram as DEC-178 a DEC-180; a Q-198, a DEC-181; e as Q-192 a Q-197, da ficha técnica, a
DEC-193 (cada nome AVX é uma família).
