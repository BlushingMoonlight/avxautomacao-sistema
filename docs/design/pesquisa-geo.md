# Pesquisa: GEO no site da AVX (busca e assistentes de IA)

A pesquisa que embasa a DEC-203: como o site da AVX passa a ser lido e citado pela busca e pelos assistentes de IA,
no mesmo padrão do site do RXSync, e os fatos com fonte dos 13 guias. É o passo de pesquisa do ADR 0004 do
`saas-standards`, antes do código. Para o Jean ler no iPad, para o revisor e para as sessões do Claude que escrevem e
revisam os guias. Pesquisada e escrita em 06/12/2026, no horário de Brasília; todas as páginas foram acessadas nessa
data.

O fluxo está na seção 7 do [`venda.md`](../fluxo/venda.md). Como na [pesquisa de design](pesquisa.md), cada achado é
**fato** (o que a fonte diz), **indício** (fonte mais fraca, a conferir) ou **opinião** (a leitura para a AVX).

## Os três avisos

1. **O resultado rico de FAQ do Google acabou.** Em agosto de 2023 ele ficou só para sites de governo e de saúde; em
   07/05/2026 deixou de aparecer para todos, e a documentação saiu em 15/06/2026 ([Google, changelog da documentação
   da Busca, 2026](https://developers.google.com/search/updates)). **Fato.** O `FAQPage` continua sendo um tipo válido
   do [schema.org](https://schema.org/FAQPage), e o guia de IA do Google diz que nenhuma marcação especial é
   necessária para a busca generativa (item 4). **Opinião:** as perguntas frequentes ficam pelo que elas fazem pelo
   visitante e pela IA (respostas curtas, visíveis e com o mesmo texto da Maria), não pelo resultado rico; o
   `FAQPage` fica, porque descreve a página e não custa nada.
2. **O cabeamento estruturado de casa é a ABNT NBR 16264**, que inclui a "automação residencial" como um dos três
   grupos de aplicação; a NBR 14565 é a de edifícios comerciais
   ([Target Normas, 2014](https://www.normas.com.br/visualizar/artigo-tecnico/2181/nbr-16264-cabeamento-estruturado-residencial)). **Fato.**
3. **Duas normas que a AVX segue estão mudando.** A NBR 5410 está em revisão, com o texto final previsto para o fim
   de 2026 e a discussão de exigir o DR em todos os circuitos da casa; a edição de 2004 continua valendo
   ([O Setor Elétrico, 2025](https://www.osetoreletrico.com.br/?p=165324)). A NR-10 tem redação nova (Portaria MTE nº
   737/2026), que vale um ano depois da publicação de 01/06/2026
   ([Normas Legais, 2026](https://www.normaslegais.com.br/legislacao/portaria-mte-737-2026.htm)). **Fato.** Os guias
   que citam as duas dizem isso.

## 1. O que faz uma página ser citada pela IA

O artigo "GEO: Generative Engine Optimization" (Aggarwal e outros, KDD 2024;
[arXiv 2311.09735](https://arxiv.org/abs/2311.09735), Tabela 1 da
[versão 3](https://arxiv.org/html/2311.09735v3)) testou nove jeitos de reescrever uma página e mediu quanto ela
aparece nas respostas de um motor generativo. Contra o texto sem mudança (19,3 nas duas medidas), na medida de
palavras ajustada pela posição e na impressão subjetiva:

| Método | Palavras pela posição | Impressão subjetiva |
| --- | --- | --- |
| Acrescentar citações | +40,9% | +28,0% |
| Acrescentar estatísticas | +30,6% | +22,8% |
| Texto mais fluente | +28,0% | +13,5% |
| Citar as fontes | +27,5% | +13,5% |
| Termos técnicos | +17,6% | +10,9% |
| Tom de autoridade | +10,4% | +18,7% |
| Texto fácil de entender | +14,0% | +6,2% |
| Palavras únicas | +6,2% | +5,7% |
| **Repetir a palavra-chave** | **−8,3%** | +4,7% |

- **Fato:** as porcentagens foram calculadas a partir dos números da tabela; o artigo resume "41% e 28%" para os
  melhores métodos, relata até 37% no Perplexity e +115,1% com "citar as fontes" para o site que estava em quinto
  lugar no Google.
- **Opinião, a regra dos guias:** cada número com a fonte no mesmo trecho, citações curtas de norma ou de lei, uma
  seção "Fontes" no fim, texto fluente e nada de repetir a palavra-chave. O `verificar_site.mjs` do site cobra a seção
  "Fontes" com pelo menos 2 links.

## 2. O que o Google diz sobre a busca com IA

- **Fato:** o guia de IA do Google (publicado em 15/05/2026 e consolidado em 02/12/2026) diz que otimizar para a
  busca generativa é SEO, que não é preciso escrever de um jeito próprio para a IA, que "You don't need to create new
  machine readable files, AI text files, markup, or Markdown", que a página precisa estar indexada e poder aparecer
  com trecho, e que o conteúdo deve ser "non-commodity content"
  ([Google, 2026](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)).
- **Fato:** no conteúdo útil, "trust is most important"; a página diz quem fez, como e por quê, e o que só resume os
  outros sem acrescentar é sinal de alerta
  ([Google, 2026](https://developers.google.com/search/docs/fundamentals/creating-helpful-content)).
- **Fato:** o Google usa o `lastmod` do sitemap quando ele é "consistently and verifiably" correto e ignora
  `priority` e `changefreq` ([Google, 2026](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)).
  **Opinião:** o `lastmod` de cada guia é a data de revisão dele, e o de cada página muda só quando a página muda
  (a regra que o `CLAUDE.md` do site já tinha).
- **Fato:** desde 31/08/2026 o Search Console tem um controle para tirar o site dos AI Overviews e do AI Mode, que não
  muda a posição na busca nem o treino ([Google, 2026](https://support.google.com/webmasters/answer/16908024?hl=en)).
  **Opinião:** a AVX fica dentro (é o objetivo do GEO); nada muda no Search Console.
- **Fato:** o dado estruturado de Organization ajuda o Google a distinguir a empresa e vai na página inicial; nenhuma
  propriedade é obrigatória ([Google, 2026](https://developers.google.com/search/docs/appearance/structured-data/organization)).
  A página inicial já tinha a Organization e o serviço com a oferta, sem preço.

## 3. Os robôs: o que cada um faz

| Robô | Para que serve | Respeita o robots.txt | Fonte |
| --- | --- | --- | --- |
| OAI-SearchBot | A busca do ChatGPT | Sim | [OpenAI](https://developers.openai.com/api/docs/bots) |
| ChatGPT-User | Abre a página quando a pessoa pede | "may not apply" | idem |
| GPTBot | Treino dos modelos da OpenAI | Sim | idem |
| Claude-SearchBot | A busca do Claude | Sim | [Anthropic](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler) |
| Claude-User | Abre a página quando a pessoa pergunta | Sim | idem |
| ClaudeBot | Treino | Sim | idem |
| PerplexityBot | Mostra e linka sites nas respostas | Sim | [Perplexity](https://docs.perplexity.ai/guides/bots) |
| Perplexity-User | Abre a página quando a pessoa pergunta | "Generally ignores" | idem |
| Google-Extended | Sinal (não visita): uso no treino e no grounding da IA do Google; não muda a Busca | É um sinal | [Google](https://developers.google.com/crawling/docs/google-extended) |
| Applebot / Applebot-Extended | A busca da Siri e do Spotlight / sinal do treino da Apple | Sim / é um sinal | [Apple](https://support.apple.com/en-us/119829) |
| Bingbot | A busca do Bing (e a do Copilot) | Sim | indício: [Search Engine Land, 2022](https://searchengineland.com/new-bingbot-user-agent-now-fully-live-392665) |
| CCBot | O arquivo aberto da web, muito usado em treino | Sim | [Common Crawl](https://commoncrawl.org/ccbot) |
| Meta-ExternalAgent | Treino e indexação da Meta | Sim | [Meta](https://developers.facebook.com/docs/sharing/webmasters/web-crawlers) |
| Bytespider | O robô da ByteDance | Contestado | indício: [Fortune, 2024](https://fortune.com/2024/10/03/bytedance-tiktok-bytespider-scraper-bot/) |

- **Fato:** nenhum robots.txt é garantia; um estudo com 130 robôs viu que os de busca por IA "rarely check robots.txt
  at all" ([Kim e outros, 2025](https://arxiv.org/abs/2505.21733)). O robots.txt é o pedido, não a tranca.
- **Opinião (a DEC-203):** o mesmo robots do RXSync. Todos os de busca e de treino nomeados e liberados (citar a AVX
  depende de a IA conhecer a AVX), o Bytespider barrado, e as páginas que não são para a busca fora: a demonstração do
  App AVX, os protótipos e o material de vendas, que também levam noindex.

## 4. O llms.txt

- **Fato:** é uma proposta de 2024 de um arquivo em Markdown com o resumo do site ([llmstxt.org](https://llmstxt.org/)).
  O Google disse em 15/06/2026 que a Busca não usa ([Google, changelog](https://developers.google.com/search/updates));
  nenhum outro grande motor diz que lê; e, num estudo com 137.210 domínios, 97% dos arquivos não receberam nenhuma
  visita no mês ([Ahrefs, 2026](https://ahrefs.com/blog/llmstxt-study/)).
- **Opinião:** a AVX não cria o llms.txt, como o RXSync não criou.

## 5. Os 13 guias

O mesmo número de guias do RXSync. Os temas vêm das perguntas de quem vai morar numa casa automatizada e de quem a
projeta. As perguntas de cada guia foram escritas a partir dos temas; ninguém mediu o volume de busca (**indício**).
O texto de cada guia, com todos os fatos e os links, fica na fonte dele (`guias/_fonte/` do `avxautomacao`); aqui
ficam o tema e as fontes principais.

| # | Guia | Tema | Fontes principais |
| --- | --- | --- | --- |
| 1 | O que é automação residencial | Para a sua casa | NBR 16264 (Target Normas); Matter 1.0 e 1.5 (Connectivity Standards Alliance); IBGE, PNAD TIC 2024 |
| 2 | Automação sem obra em casa pronta | Para a sua casa | Thread Group; Zigbee e Matter (CSA); NR-10; Anatel (homologação) |
| 3 | A automação no projeto de arquitetura | Para arquitetos | NBR 16636-1; NBR 16264; PNNL/DOE (cortinas e dimerização); NBR 5410 (documentação) |
| 4 | A infraestrutura elétrica e de rede | Para arquitetos | NBR 5410 (DR e DPS) e a revisão; NR-10 e a Portaria 737/2026; NBR 16264; Anatel (6 GHz); Abracopel |
| 5 | A casa que funciona sem internet | Tecnologia | AWS (2021 e 2025); Insteon (2022); Matter e Thread; Amazon (2025) |
| 6 | Matter, Thread, Zigbee e Wi-Fi | Tecnologia | CSA; Thread Group; Anatel |
| 7 | Assistentes de voz | Tecnologia | Google, Amazon e Apple (privacidade); Matter nas três plataformas; LGPD |
| 8 | Iluminação: cenas, dimerização e temperatura de cor | Para arquitetos | Inmetro (cartilha do LED); DOE/PNNL (dímer); CIE (luz e sono) |
| 9 | Cortinas e persianas motorizadas | Para a sua casa | PNNL/DOE (economia); CPSC e Inmetro (cordões); Matter 1.5 |
| 10 | Climatização e consumo de energia | Para a sua casa | EPE (NT 030/2018); Inmetro e Procel (etiqueta); PNNL/DOE (termostato); ANEEL (bandeiras e Tarifa Branca) |
| 11 | Câmeras, segurança e privacidade | Para a sua casa | LGPD (arts. 4º, 5º, 11, 18 e 46); Constituição (art. 5º); Código Civil (arts. 20 e 21) |
| 12 | Casa de praia e segunda residência | Para a sua casa | ISO 9223 e NBR 14643 (maresia); UFC (cloretos); EPA (umidade e vazamentos); ANEEL (ressarcimento) |
| 13 | Como escolher uma empresa de automação | Para a sua casa | CDC (arts. 26, 32 e 50); ART (Lei 6.496/1977); TRT (Lei 13.639/2018); NR-10; LGPD |

**O que ficou de fora, por não ter fonte confirmada:** as regras do FAQ do Google (a página saiu), os números do DOE
Energy Saver (as páginas deram 404; ficaram os do PNNL, o laboratório do mesmo departamento), a participação do
ar-condicionado no consumo das casas brasileiras (a PPH do Procel não abriu), a lista oficial das etapas da NBR
16636-2, a faixa do Z-Wave no Brasil, uma regra sobre o neutro na caixa do interruptor, uma norma brasileira sobre
cordões de persiana e um guia da ANPD sobre câmeras em casa. Os guias não afirmam nada disso.

## 6. O padrão de marca nos guias

Os guias seguem o padrão de marca do `CLAUDE.md` do `avxautomacao` inteiro, e o `verificar_site.mjs` de lá confere a
página montada: os claims só com a redação fechada, a valorização só com o asterisco e a fonte, certificação só ISO
9001 e ISO 27001 (NR-10, NBR 5410 e as outras são normas que a AVX segue), marca de terceiro só com a linha de
compatibilidade, nada de WhatsApp nem telefone. O que a AVX faz ("Na AVX") sai só do site e das decisões: a Central
local, o App AVX, os produtos do catálogo, a visita técnica antes da proposta e os parceiros credenciados.

## Questões abertas para o Jean

Nenhuma. A decisão de fazer o GEO no padrão do RXSync é do Jean (DEC-203); o que a pesquisa mudou (o fim do resultado
rico de FAQ, a NBR 16264 e as normas em revisão) entra nos guias sem mudar a decisão.
