# Pesquisa de design: o App AVX, o painel técnico e o site novo

A pesquisa de design da AVX (peça 3 do [plano do projeto inteiro](../planos/projeto-inteiro.md), PR 8; o passo 2 do
[plano do design](../planos/fase-2.md), pelo ADR 0004 do `saas-standards`). É para o Jean ler no iPad e para as sessões
do Claude usarem nos tokens, nos componentes e nas pranchetas (os PRs 9 a 12). Pesquisada e escrita em 03/12/2026, no
horário de Brasília.

O fluxograma já decidiu **o quê** (as telas, as ações, a ordem e os toques, em [`docs/fluxo/`](../fluxo/LEIA-ME.md)).
Esta pesquisa ajuda a decidir **como** mostrar. Se alguma coisa daqui pedir uma tela, uma ação ou um toque diferente,
isso volta primeiro ao fluxograma, com DEC nova.

**Como ler.** Cada achado traz a fonte e a data dela. Os achados estão separados em três tipos:

- **Fato:** o que a fonte diz (uma norma, um anúncio, um estudo).
- **Indício:** o que vem de fonte mais fraca (fórum, blog, depoimento de usuário, material de venda) e precisa ser
  conferido na prancheta.
- **Opinião:** a leitura desta pesquisa para a AVX. É proposta, não decisão; o que precisa do Jean está nas questões,
  no fim.

## 1. O que vai ser desenhado

| Superfície | Quem usa | Onde roda | O fluxo |
| --- | --- | --- | --- |
| **O App AVX** | O titular, o morador, o morador com limites | Celular e tablet, como app web instalável servido pela Central (DEC-120) | [arvore.md](../fluxo/arvore.md), [casa.md](../fluxo/casa.md), [mordomo.md](../fluxo/mordomo.md), [jornadas.md](../fluxo/jornadas.md) |
| **O painel técnico** | O suporte, o administrador e a venda da AVX | No servidor da AVX, pelo navegador | [frota.md](../fluxo/frota.md), [instalacao.md](../fluxo/instalacao.md), [venda.md](../fluxo/venda.md) |
| **O site novo** | Quem visita | O GitHub Pages do `avxautomacao` | [venda.md](../fluxo/venda.md) |

O padrão de marca (a paleta escura com o Vermelho AVX como acento único, a Inter servida pelo próprio site, a escala
fechada de espaçamento entre letras e o layout) mora no `CLAUDE.md` do `avxautomacao` e manda nos valores. Esta
pesquisa não muda nenhum valor da marca.

## 2. O que o mercado faz

### Os sistemas de alto padrão

| Sistema | O que a fonte diz | Tipo | Fonte e data |
| --- | --- | --- | --- |
| **Control4 X4** (Snap One, hoje parte da ADI) | Interface refeita, mais enxuta, com navegação nova. As abas são Control, Rooms, Routines, Sessions e Settings, e o dono da casa cria e muda as próprias rotinas sem o integrador. Substitui o app do OS 3. | Fato (anúncio) | [CE Pro](https://www.cepro.com/control/interfaces-devices/snap-one-announces-control4-x4-interface-at-cedia-expo-2024/) e [Residential Systems](https://www.residentialsystems.com/technology/automation/snap-one-debuts-redesigned-control4-x4-user-interface), CEDIA Expo, setembro de 2024 |
| **Crestron Home** | Ambientes organizados por andar ou área, cada um com nome e imagem própria. Os favoritos ficam no alto, e o botão de voltar ao início aparece em todas as páginas. | Fato (guia do fabricante) | [Guia rápido do app](https://1home.io/docs/assets/crestron-home/mg_crestron_home_app_quick_start_guide.pdf), janeiro de 2024 |
| **Crestron Home** | Usuários reclamam de espaço vazio demais, de toques demais até o botão e de uma tela em branco quando não há favorito. | Indício (avaliações na loja) | [App Store](https://apps.apple.com/us/app/crestron-home/id1466827669), lida em 03/12/2026 |
| **Savant** | O app virou "Savant App". As versões 11.1 e 11.2 trouxeram cenas de energia, com gatilhos de queda de rede, carga da bateria, hora e estação. Não houve redesenho visual anunciado. | Fato (notas da loja) | [App Store](https://apps.apple.com/us/app/savant/id1095325838) e [Savant](https://savant.com/savant-pro-app), lidas em 03/12/2026 |
| **Lutron** (Connect, Caséta) | Ambientes e cenas no início. Usuários reclamam de ambientes só em ordem alfabética, de texto pequeno e de não dar para ver o estado das luzes. | Indício (avaliações e fórum) | [App Store](https://apps.apple.com/app/id1046093347) e [fórum da Lutron](https://forums.lutron.com/showthread.php/3751-Lutron-Connect-App), lidos em 03/12/2026 |
| **Josh.ai** | Voz, toque e texto em linguagem natural, para casas de luxo. Cenas criadas por frase, digitada ou falada. A IA generativa entrou em 2023, e o processamento foi ficando mais local. | Fato (material da empresa) e indício (uma avaliação diz que ele não entende ordens simples e não lembra nada) | [Voicebot.ai](https://voicebot.ai/2023/06/28/josh-ai-infuses-generative-ai-into-smart-home-voice-assistant/), junho de 2023; [Josh.ai](https://josh.ai/stories/voice-intelligence-and-the-home-eleven-years-in), lido em 03/12/2026 |

### Os sistemas de massa

| Sistema | O que a fonte diz | Tipo | Fonte e data |
| --- | --- | --- | --- |
| **Apple Home** (iOS 16) | Todos os ambientes numa página só, com resumos por categoria no alto (luzes acesas, portas destrancadas, clima). Tocar num ambiente abre a tela dele, e a aba "Rooms" saiu. A mudança foi quase toda de organização da informação. | Fato | [MacRumors](https://www.macrumors.com/2022/06/07/ios-16-entirely-overhauled-home-app/), junho de 2022; [análise de arquitetura da informação](https://jarango.com/2022/06/07/apple-home-app-redesign/), junho de 2022 |
| **Google Home** | Favoritos como primeira tela, aparelhos por categoria e rotinas numa aba própria. Antes de sair para todos, foi testado em prévia aberta, com mais de 500 mil pessoas. | Fato (anúncio) | [Google](https://blog.google/products/google-nest/google-home-app/), outubro de 2022; [9to5Google](https://9to5google.com/2023/05/10/google-home-app-redesign-public/), maio de 2023 |
| **Home Assistant** (o que roda na Central, DEC-121) | Painel por seções, com arrastar e soltar (março de 2024), e o redesenho dos cartões (julho de 2024). Segundo terceiros, as seções viraram o padrão das visões novas em 2024.11, e em 2025.4 veio um painel automático por ambiente, ainda experimental. | Fato (blog oficial) e indício (o padrão em 2024.11 e o painel por ambiente vêm de terceiros) | [Home Assistant](https://home-assistant.io/blog/2024/03/04/dashboard-chapter-1), março de 2024; [capítulo 2](https://www.home-assistant.io/blog/2024/07/26/dashboard-chapter-2/), julho de 2024; [Neil Turner](https://neilturner.me.uk/2025/04/10/), abril de 2025 |

**Opinião, para a AVX:**

1. **O início que já está no fluxograma** (os avisos, as favoritas e os ambientes, árvore "Casa (início)") é o mesmo
   caminho que a Apple, o Google e a Crestron tomaram: o que importa agora no alto e os ambientes logo abaixo. A
   pesquisa confirma o fluxo e não pede mudança nele.
2. **O que dá errado nos concorrentes** é o que a AVX precisa evitar no visual:
   - a tela em branco quando não há favorito (Crestron), que pede um estado vazio desenhado;
   - o texto pequeno e o estado do aparelho que não se vê (Lutron), que pedem que todo aparelho mostre o estado sem
     abrir;
   - toques demais (Crestron), coisa que o fluxograma já segura com a meta da DEC-013.
3. **O resumo por categoria** (as luzes acesas, as portas abertas) é a forma de mostrar o estado da casa num relance,
   sem tela nova. Cabe no início como ele já está.
4. **O Home Assistant fica por baixo.** O App AVX não é um painel do Home Assistant com a marca trocada (DEC-120). O
   painel por seções dele serve só de referência técnica.
5. **Testar com quem vai usar**, como o Google fez antes de soltar o app novo, mesmo que seja só com o Jean e a família
   na casa de teste (peça 11 do plano).

## 3. O visual das plataformas, em 2025 e 2026

| O quê | O que a fonte diz | Tipo | Fonte e data |
| --- | --- | --- | --- |
| **Liquid Glass** (Apple) | Uma linguagem só para todos os sistemas da Apple, com um material translúcido que reage ao movimento. Os sistemas passaram a ter o número do ano (iOS 26). | Fato (anúncio) | [MacRumors](https://www.macrumors.com/2025/06/09/apple-announces-liquid-glass/) e [Engadget](https://www.engadget.com/wwdc-2025-ios-26-new-liquid-glass-design-and-everything-else-apple-announced-171718769.html), 9 de junho de 2025 |
| **Material 3 Expressive** (Google) | Animações de mola, mais profundidade, cores dinâmicas e tipografia com mais ênfase. O Google fala em mais de 18 mil participantes nos estudos. Não é um "Material 4". | Fato (anúncio) | [9to5Google](https://9to5google.com/2025/05/13/android-16-material-3-expressive-redesign/), 13 de maio de 2025; [Dezeen](https://www.dezeen.com/2025/05/28/google-ushers-in-age-of-expressive-interfaces-with-material-design-update/amp/), 28 de maio de 2025 |

**Opinião, para a AVX:** nenhum dos dois serve de modelo. O App AVX roda no navegador do iPhone e do Android, e a marca
AVX tem regras próprias: paleta escura, um acento só, Inter e espaçamento fechado. Copiar o vidro da Apple ou as cores
dinâmicas do Google deixaria o app com cara de cópia de um sistema e atrasado na próxima mudança dele. O que vale
pegar é o que não muda com a moda:

- respeitar as bordas seguras do celular (o entalhe e a barra de gestos);
- seguir o claro ou o escuro do aparelho;
- reduzir as animações quando o celular pede.

Isso vira a **Q-165**.

## 4. O App AVX como app web instalável

| O quê | O que a fonte diz | Tipo | Fonte e data |
| --- | --- | --- | --- |
| **O push no iPhone** | Desde o iOS 16.4, o app web recebe notificações **só depois de instalado na tela de início**, e o pedido de permissão tem de vir de um toque da pessoa. O envio não exige conta de desenvolvedor da Apple. | Fato (WebKit, Apple) | [WebKit](https://webkit.org/blog/13878/), fevereiro de 2023; [Apple Developer](https://developer.apple.com/documentation/usernotifications/sending-web-push-notifications-in-web-apps-and-browsers) |
| **O "não permitir"** | Se a pessoa toca em "Não permitir", o iPhone não mostra o pedido de novo para aquele app. | Indício (documentação de um fornecedor de push) | [OneSignal](https://documentation.onesignal.com/docs/web-push-for-ios), lida em 03/12/2026 |
| **O que precisa** | HTTPS, um service worker no mesmo endereço e o manifesto do app. Do iOS 16.4 ao 18, o app só abre como app se o manifesto pedir; no iOS 26, todo site posto na tela de início abre como app. | Indício (fornecedor), que confere com o WebKit | [OneSignal](https://documentation.onesignal.com/docs/web-push-for-ios), lida em 03/12/2026 |

**Opinião, para a AVX:**

1. **O pedido de avisos precisa de um momento certo**, depois de um toque da pessoa e com a explicação antes, porque um
   "não" no iPhone é para sempre. O lugar natural já existe: Ajustes › Avisos (J3, F-010). O design desenha a
   explicação antes do pedido do sistema, e a primeira conta (no [instalacao.md](../fluxo/instalacao.md)) ensina a pôr
   o app na tela de início.
2. **Um endereço só, com HTTPS, dentro e fora de casa** é condição técnica para o push e para o app instalável. Isso
   confirma o que a DEC-137 decidiu (`app.avxautomacao.com.br` e o nome de cada Central).
3. **Os estados "sem internet" e "fora de casa"** da árvore viram estados desenhados em cada prancheta, e não só uma
   mensagem de erro.

## 5. Acessibilidade

| O quê | O que a fonte diz | Tipo | Fonte e data |
| --- | --- | --- | --- |
| **WCAG 2.2** | Recomendação do W3C desde 5 de outubro de 2023. O critério 2.5.8 (nível AA) pede alvo de toque de no mínimo 24 × 24 px, com exceções. O 2.5.5 (nível AAA) pede 44 × 44 px. | Fato (norma) | [W3C, 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum); [W3C, o que há de novo](https://w3.org/WAI/standards-guidelines/wcag/new-in-22/) |
| **Apple** | Controles com no mínimo 44 × 44 pontos (no navegador, mais ou menos 44 px). | Fato (guia da Apple) | [Apple Design Tips](https://developer.apple.com/design/tips), lida em 03/12/2026 |
| **ABNT NBR 17225** | A primeira norma brasileira de acessibilidade web, de 11 de março de 2025, com 146 diretrizes entre requisitos e recomendações, alinhada à WCAG 2.2. Não se achou prazo de obrigatoriedade. | Fato (imprensa) | [Teletime](https://teletime.com.br/11/03/2025/abnt-lanca-norma-para-aprimorar-a-acessibilidade-de-sites/), 11 de março de 2025; [Ceweb.br](https://ceweb.br/en/webaccessibility/) (a base na WCAG 2.2), lido em 03/12/2026; [Agência Gov](https://agenciagov.ebc.com.br/noticias/202503/com-apoio-do-governo-federal-nova-norma-tecnica-da-abnt-e-instituida-para-impulsionar-acessibilidade-digital-no-brasil), março de 2025 |
| **Lei Brasileira de Inclusão** | O art. 63 da Lei 13.146/2015 pede acessibilidade nos sites de empresas com sede ou representação no Brasil. | Fato (lei) | [Planalto, Lei 13.146/2015](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2015/lei/l13146.htm), conferida em 03/12/2026 |
| **O contraste na WCAG 3** | Ainda sem o cálculo definido. O APCA saiu do rascunho em julho de 2023. A regra que vale continua sendo a da WCAG 2.x. | Fato (rascunho do W3C) e opinião de especialista | [Adrian Roselli](https://adrianroselli.com/2026/04/wcag3-contrast-as-of-april-2026.html), abril de 2026; [W3C, histórico](https://www.w3.org/standards/history/wcag-3.0) |
| **Menos movimento** | A técnica C39 do W3C: a consulta `prefers-reduced-motion` desliga a animação que não é essencial. Há quem sinta enjoo com movimento. | Fato (norma) | [W3C, C39](https://www.w3.org/WAI/WCAG22/Techniques/css/C39.html); [MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/Media_Queries/Using_media_queries_for_accessibility) |

**Opinião, para a AVX:**

1. **O piso da AVX deve ser a WCAG 2.2 AA e a NBR 17225**, com o alvo de toque de **44 px** (o nível AAA e o da Apple),
   e não de 24 px. Quem comanda a casa às vezes está no escuro, com a mão ocupada ou com pressa. A mesma regra de 44 px
   já vale no Toada.
2. **O contraste segue a WCAG 2.2:**
   - 4,5:1 para texto;
   - 3:1 para texto grande e para as bordas dos controles.

   A paleta da marca precisa ser conferida par por par, sobretudo o `--ash` e o `--bone-dim` sobre o `--ink`, e o
   Vermelho AVX como texto. Isso entra no conferidor dos tokens (PR 9).
3. **O estado nunca só pela cor.** Uma luz acesa e uma porta aberta mostram o estado também em palavra, porque o
   vermelho já é o acento da marca e não pode ser o único sinal de alerta.
4. **O movimento é pouco e desliga** quando o celular pede menos movimento. O gêmeo 3D (seção 8) também respeita isso.

## 6. Claro e escuro

| O quê | O que a fonte diz | Tipo | Fonte e data |
| --- | --- | --- | --- |
| **Leitura** | Texto escuro sobre fundo claro é lido melhor, e a vantagem cresce quanto menor a letra. As pessoas, porém, não sentem diferença de leitura entre os dois modos. | Fato (estudo citado pelo NN/g) | [NN/g, dark mode](https://www.nngroup.com/articles/dark-mode/), lida em 03/12/2026 |
| **Astigmatismo** | É comum ler que quem tem astigmatismo lê pior texto claro sobre fundo escuro. Não se achou estudo controlado em tela de celular. | Indício | [NN/g](https://www.nngroup.com/articles/dark-mode/) e reportagens, lidas em 03/12/2026 |
| **Luxo** | Num estudo com 81 páginas iniciais de marcas de luxo e um experimento, as páginas de luxo tinham fundo mais escuro, conteúdo ocupando a tela e muito menos elementos, e isso mudava a percepção de ostentação e de unicidade. | Fato (estudo revisado por pares) | [Emerald, IJRDM](https://www.emerald.com/insight/content/doi/10.1108/IJRDM-01-2013-0013/full/html), 2013 |

**Opinião, para a AVX:**

- **O site novo** fica no escuro da marca: o estudo de luxo apoia, e o site atual já é assim.
- **O App AVX** precisa dos dois modos, seguindo o celular. É usado de noite, no quarto, onde o escuro incomoda menos,
  e de dia, na rua, onde o claro se lê melhor. Os dois saem dos mesmos tokens. O claro usa o `--paper` e o `--bone` da
  própria paleta, sem cor nova.
- **O painel técnico** é ferramenta de trabalho, com muito texto pequeno; o claro lê melhor.

Os três viram a **Q-166**.

## 7. O mordomo

| O quê | O que a fonte diz | Tipo | Fonte e data |
| --- | --- | --- | --- |
| **Dizer o que sabe fazer** | As pessoas não adivinham o que um assistente sabe ou o que ele está vendo. A primeira mensagem diz os assuntos, e frases sugeridas ajudam quem não sabe por onde começar. | Fato (guia do NN/g) e indício (resumo de terceiros) | [NN/g, chatbots](https://nngroup.com/articles/ai-chatbots-design-guidelines); [Smashing Magazine](https://www.smashingmagazine.com/2024/07/how-design-effective-conversational-ai-experiences-guide/), julho de 2024 |
| **Confiança** | Ser transparente, deixar passar para uma pessoa, saber a hora de agir sozinho e saber explicar o que fez pesam na confiança. | Fato (temas listados pelo NN/g) | [NN/g, interfaces de conversa](https://www.nngroup.com/topic/conversational-interfaces/), lida em 03/12/2026 |
| **Automação e confiança** | Em casas com automação, mostrar o que está ligado, pedir o consentimento por partes e deixar a pessoa ajustar quanto a casa faz sozinha ajudam na confiança, sobretudo para os mais velhos. Não se achou estudo direto sobre o "desfazer". | Indício (artigo de opinião e revisão) | [Frontiers](https://www.frontiersin.org/articles/10.3389/fdgth.2025.1555569/full), 2025; [arXiv 2006.05709](https://arxiv.org/pdf/2006.05709), 2020 |

**Opinião, para a AVX:** o fluxograma já tem o que a pesquisa pede:

- o mordomo a 1 toque de qualquer tela (DEC-066);
- "a casa agiu" com o desfazer em 1 toque (DEC-008, DEC-044; tela H, F-007);
- o sim antes de trancar ou armar;
- o "O que o mordomo lembra" (J10);
- os consentimentos por pessoa.

O design só precisa mostrar isso sem esconder. A primeira conversa diz o que o mordomo faz e traz frases prontas. Cada
coisa que a casa fez sozinha diz **por quê** e oferece o desfazer ali mesmo. Nada disso muda o fluxo.

## 8. O gêmeo 3D

| O quê | O que a fonte diz | Tipo | Fonte e data |
| --- | --- | --- | --- |
| **Desempenho no celular** | Celular esquenta e perde velocidade, e o navegador do celular tem menos memória. Sombras e luzes pontuais custam caro; geometria simples, modelos comprimidos (`.glb` com Draco) e menos resolução ajudam. | Indício (fórum do three.js e blogs) | [Fórum do three.js](https://discourse.threejs.org/t/problems-with-performance-on-mobile-devices/23734), lido em 03/12/2026 |

**Opinião, para a AVX:** o gêmeo 3D é a vitrine do App AVX, mas não pode ser o único caminho para um ambiente. A árvore
já garante isso: o ambiente se abre também pela lista do início (A1). Para o design:

- uma casa simples, sem sombra e sem luz realista;
- o estado dos aparelhos marcado sobre a planta;
- uma volta para a planta vista de cima quando o celular é fraco ou pede menos movimento.

O desempenho só se confirma num celular de verdade. Isso vira a **Q-167**.

## 9. O painel técnico

| O quê | O que a fonte diz | Tipo | Fonte e data |
| --- | --- | --- | --- |
| **O que se vê sem esforço** | Posição, comprimento e cor são percebidos antes de a pessoa prestar atenção. A cor serve para destacar o diferente (um ponto vermelho entre azuis). O painel de operação existe para decisões rápidas, como acompanhar se um servidor está no ar. | Fato (NN/g) | [NN/g, painéis](https://www.nngroup.com/articles/dashboards-preattentive/), lida em 03/12/2026 |
| **Poucos alertas** | No máximo uns dois alertas por painel, para não afogar o que importa; o mais importante, maior e no lugar de mais destaque. | Indício (Stephen Few citado pela documentação do ArcGIS) | [ArcGIS](https://www.fairfaxcounty.gov/euclid/help/en/dashboards/10.9.1/reference/author-effective-dashboards.htm), lida em 03/12/2026 |

**Opinião, para a AVX:** o início do painel (P, no [frota.md](../fluxo/frota.md)) mostra só o que pede ação: a Central
sem sinal (F-096), o pedido de entregar a casa e a versão esperando liberar. Tudo o mais fica neutro. O Vermelho AVX,
que é o acento da marca, não serve como alerta no painel. O alerta precisa de um sinal próprio, em palavra e posição, e
a cor de interface separada da cor da marca, como já acontece nas categorias do catálogo.

## 10. O site novo

| O quê | O que a fonte diz | Tipo | Fonte e data |
| --- | --- | --- | --- |
| **Páginas de luxo** | Fundo mais escuro, conteúdo grande e muito menos elementos (o estudo da seção 6). | Fato | [Emerald, IJRDM](https://www.emerald.com/insight/content/doi/10.1108/IJRDM-01-2013-0013/full/html), 2013 |
| **Formalidade** | Um desenho mais formal aumenta a sensação de luxo, mas o efeito depende de a pessoa já conhecer a marca. | Fato (pesquisa com 201 pessoas, citada por terceiros) | [CXL](https://cxl.com/blog/optimize-luxury-brand/), lida em 03/12/2026 |
| **Espaço em branco** | Circula a afirmação de que o espaço em branco aumenta a compreensão em até 20%, sempre atribuída ao NN/g. Não se achou a fonte original. | Não confirmado; não usar | — |

**Opinião, para a AVX:** o site atual já segue o que a pesquisa mostra: escuro, poucos elementos, tipografia contida.
O site novo mantém o padrão de marca e se concentra no caminho da [venda](../fluxo/venda.md): o simulador, o resumo e o
contato só residencial. As frases fechadas da marca (as promessas com redação fixa) entram literalmente.

## 11. A tipografia

| O quê | O que a fonte diz | Tipo | Fonte e data |
| --- | --- | --- | --- |
| **Inter 4** | A versão 4 trouxe os números de largura igual (bons para horários, temperaturas e tabelas) e o eixo de tamanho óptico, que junta a antiga Inter Display à fonte variável. O itálico virou um arquivo à parte. | Fato (notas da versão) | [GitHub, rsms/inter](https://github.com/rsms/inter/releases), lida em 03/12/2026 |

**Conferido no site, em 03/12/2026:** o arquivo `assets/fontes/inter-variavel.woff2` é a Inter **4.001**, da
Fontsource 5.2, com a licença OFL junto. Tem os números de largura igual (`tnum`) e o eixo de peso, mas **não tem o
eixo de tamanho óptico**.

**Opinião, para a AVX:** os tokens usam a Inter que o site já serve, com os **números de largura igual** onde há número
que muda (a hora, a temperatura, os sinais técnicos do painel), para o número não "pular". O tamanho óptico não faz
falta: a marca já tem o espaçamento fechado para os títulos grandes (-.025em). Por isso, nada de arquivo novo.

## 12. O que isso vira nos tokens e nos componentes (o PR 9)

Proposta para o próximo PR, que depende das respostas às Q-165 a Q-167:

1. **O piso de acessibilidade:**
   - a WCAG 2.2 AA e a NBR 17225;
   - alvo de toque de 44 px;
   - contraste de 4,5:1 para texto e de 3:1 para texto grande e controles, conferido por um script, par por par.
2. **Os modos claro e escuro**, conforme a Q-166, com os mesmos nomes de token e só os valores trocando.
3. **O movimento:** um token de tempo curto, com o easing da marca, que vai a zero quando o celular pede menos
   movimento.
4. **O estado sempre em palavra**, além da cor. O alerta de interface separado do acento da marca.
5. **As bordas seguras do celular** em todas as telas do App AVX.
6. **Os números de largura igual** onde o número muda.
7. **Os estados de cada tela**, como no Toada:
   - o normal;
   - o vazio (nunca uma tela em branco);
   - o erro;
   - sem internet;
   - fora de casa;
   - o do morador com limites, onde ele existir.
8. **A explicação antes do pedido de avisos**, no lugar de J3.
9. **O "antes":** as capturas do `app.html` atual (a demonstração do site), para comparar com as pranchetas.

## Questões abertas para o Jean

Também em [questoes-abertas.md](../questoes-abertas.md).

- **Q-165** O App AVX segue o visual do sistema do celular (o vidro da Apple, as cores dinâmicas do Google) ou tem
  visual próprio?
  *Sugestão:* visual próprio, pelo padrão de marca da AVX. Do celular, só o que não muda com a moda: as bordas seguras,
  o claro ou o escuro do aparelho e o pedido de menos movimento. Assim o app não fica com cara de cópia nem atrasado a
  cada mudança da Apple ou do Google.
- **Q-166** Claro e escuro: o que cada superfície tem?
  *Sugestão:*
  - o site novo, só o escuro da marca, como hoje;
  - o App AVX, os dois, seguindo o celular, com o claro feito do `--paper` e do `--bone` da paleta, sem cor nova;
  - o painel técnico, os dois, começando no claro, que lê melhor o texto pequeno.
- **Q-167** O gêmeo 3D num celular fraco.
  *Sugestão:* uma casa simples, sem sombra, com o estado dos aparelhos marcado. Quando o celular for fraco ou pedir
  menos movimento, o gêmeo abre como a planta vista de cima, com os mesmos toques. O teste fica num celular Android de
  entrada, antes da prancheta do gêmeo ser aprovada.
