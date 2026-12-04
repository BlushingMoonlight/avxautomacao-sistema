# Material de vendas: o que cada página responde, para quem e a chamada única

Um documento do fluxograma, escrito com a DEC-177 em 03/12/2026. Conta o material de vendas da AVX: três PDFs (para
arquitetos, para quem vai morar na casa e a ficha técnica, DEC-180), cada um com a sua página no site, que a Maria manda pela conversa quando o
manual do negócio diz que cabe. A Maria é a agente de vendas do Jean (ADR 0009 do `saas-standards`); a biblioteca, em
que ela guarda os materiais, e o manual do negócio, que diz quando cada um cabe, são dela e ficam no sistema dela.
Para o Jean aprovar e para as sessões do Claude seguirem.

Não diz **como** nada aparece (regra de [LEIA-ME.md](LEIA-ME.md)): o formato e o visual estão na
[pesquisa do material](../design/material.md). Os papéis são os de [pessoas.md](pessoas.md) (seção 1, quem compra) e o
caminho depois da chamada é o de [venda.md](venda.md).

**Decidido em 03/12/2026** (DEC-177, pelo plano do material de vendas do Jean, das 20h40), com as respostas do Jean
das 23h: a reunião só pelo formulário (DEC-178), nada de comissão nem de reserva técnica (DEC-179) e a ficha técnica
(DEC-180).

## O caminho

```mermaid
flowchart TD
  PR[O PR do material<br/>aprovado e no Merge] --> ACT[A Action gera os PDFs<br/>e publica no site]
  ACT --> END[Os endereços fixos<br/>a página e o PDF]
  END --> J[O Jean manda cada PDF<br/>ao número da Maria, com a legenda]
  J --> BIB[A biblioteca da Maria]
  BIB --> M[A Maria manda o PDF e o link da página<br/>quando o manual do negócio diz que cabe]
  M --> L[Quem recebe lê<br/>a capa já é a promessa]
  L -- repassa --> R[O arquiteto ao cliente<br/>ou o morador ao sócio]
  R --> L
  L -- a chamada única --> F[O formulário do site<br/>DEC-178]
  F --> W10[Workflow 10<br/>e-mail ao sac@ e o cadastro]
  W10 --> REU[A reunião com o Jean]
  M -- quem recebeu da Maria responde --> CONV[A própria conversa<br/>a Maria marca a reunião]
  CONV --> REU
  REU --> V[venda.md]
```

- **A capa é a prévia na conversa:** quem recebe vê a primeira página antes de abrir, então a promessa está nela.
- **Cada página se entende sozinha**, porque o PDF é repassado: toda página traz o nome AVX, o assunto dela e o número
  da página ("3 / 8"); a última traz a assinatura da AVX e o endereço do site.
- **O PDF vai com o link da página:** no celular, o PDF obriga a aproximar para ler a letra menor, e a página no site
  não.
- **Uma chamada só:** a reunião com o Jean, **só pelo formulário do site** (DEC-178). Da última página aberta ao
  formulário, **1 toque** (a chamada); digitar cada campo do formulário conta um toque, como no resto do fluxograma.
  Quem recebeu o PDF da Maria também pode marcar a reunião na própria conversa, mas o material não cita o canal.

## Os três materiais

| Material | Para quem | A chamada única | A página | O PDF |
| --- | --- | --- | --- | --- |
| AVX para arquitetos | Arquitetos e designers de interiores | Uma reunião com o Jean | `avxautomacao.com.br/material/arquiteto/` | `avxautomacao.com.br/material/avx-para-arquitetos.pdf` |
| AVX para a sua casa | Quem vai morar na casa | Uma reunião com o Jean | `avxautomacao.com.br/material/cliente/` | `avxautomacao.com.br/material/avx-para-a-sua-casa.pdf` |
| AVX: ficha técnica | Arquitetos e designers de interiores, junto com o primeiro | Uma reunião com o Jean | `avxautomacao.com.br/material/ficha/` | `avxautomacao.com.br/material/avx-ficha-tecnica.pdf` |

As três páginas ficam fora do sitemap e pedem aos buscadores que não as mostrem: só chega a elas quem recebe o link. O
material da RXSync (para clínicas) segue o mesmo plano no repositório dela, depois do fim da Fase 4 de lá.

## O que cada página responde

A ordem é a do plano: a capa com a promessa, a situação de quem lê, como funciona em 3 passos, a prova (só o que se
pode conferir) e a chamada.

### AVX para arquitetos (8 páginas)

| Página | O que responde | O que diz | De onde vem |
| --- | --- | --- | --- |
| 1 | O que é isto, e para mim? | "A automação que não muda o seu projeto." A tecnologia some na arquitetura | O site (Princípio) |
| 2 | Por que me importa? | As teclas que se multiplicam, a obra que atrasa, o cliente que liga para quem indicou | A situação do arquiteto |
| 3 | Como funciona? | A planta, a proposta, a instalação: "instalação sem obras, em média 7 dias úteis" | DEC-099, DEC-100; o claim |
| 4 | O que fica na parede e o que exige obra? | Na parede, só o que se toca (AVX-Touchpad, AVX-Socket); fora da vista, a Central de Controle; o que cada produto pede da obra está na ficha técnica, com o link da página dela | O catálogo do site; o claim do processamento local; DEC-180 |
| 5 | O que a AVX faz? | As 7 categorias, um sistema | O padrão de marca |
| 6 | E o meu escritório? | A visita técnica ou a planta; o cliente informado como titular; o suporte e a garantia depois da entrega | DEC-025, DEC-099; o claim da garantia |
| 7 | Posso confiar? | ISO 9001 e ISO 27001; as normas e os métodos que a AVX segue; onde ela está | O site (Certificações, Normas) |
| 8 | O que eu faço agora? | Uma reunião com o Jean: leve uma planta, pelo formulário do site | A chamada única, DEC-178 |

### AVX para a sua casa (8 páginas)

| Página | O que responde | O que diz | De onde vem |
| --- | --- | --- | --- |
| 1 | O que é isto, e para mim? | "A casa que age." Iluminação, clima, áudio, segurança e cortinas como um sistema único | A tagline; o site |
| 2 | Por que me importa? | Um app por marca, a tecla que ninguém acerta, a casa que para junto com a internet | A situação de quem mora |
| 3 | Como funciona? | O projeto (o simulador ou a visita), a instalação (o claim), a casa entregue com o App AVX e as cenas prontas | DEC-099; F-070; o claim |
| 4 | Como é o dia a dia? | As cenas, o mordomo em uma frase, o interruptor de sempre | DEC-007, DEC-008 |
| 5 | O que a AVX faz? | As 7 categorias, um sistema | O padrão de marca |
| 6 | E sem internet? | "processamento 100% local — a casa funciona com ou sem internet"; o banco da casa fica na Central, dentro dela; sem internet, param só o mordomo e o acesso de fora | DEC-004, DEC-009, DEC-017 |
| 7 | Posso confiar? | "5 anos de garantia com check-ups anuais inclusos"; ISO 9001 e ISO 27001; as normas; onde a AVX está | O site |
| 8 | O que eu faço agora? | Uma reunião com o Jean: conte como você vive na casa, pelo formulário do site | A chamada única, DEC-178 |

### AVX: ficha técnica (7 páginas)

O que cada produto do dicionário ([dados.md](dados.md)) pede da obra, em uma lista simples por produto, com seis
linhas: ponto elétrico, caixa, profundidade, neutro, rede e alimentação (a Central tem três: o lugar, a rede e a
alimentação). Só o que está nos repositórios; o resto aparece como **"Na proposta"** até o Jean responder as Q-192 a
Q-197, e cada resposta muda a linha dela e a Action gera o PDF de novo.

| Página | O que responde | O que diz | De onde vem |
| --- | --- | --- | --- |
| 1 | O que é isto? | "O que cada produto pede da obra.", junto com o material para arquitetos | DEC-180 |
| 2 | Como eu leio? | "Na proposta" é o que ainda está sendo definido; os aparelhos são escolhidos e testados pela AVX e falam com a Central pela rede Wi-Fi da casa, sem gateway e sem a nuvem; a lista final de pontos sai na proposta | DEC-006, DEC-100, DEC-181 |
| 3 | O que vai na parede? | O AVX-Touchpad e o AVX-Socket | O catálogo do site; Q-192, Q-193 |
| 4 | E os sensores? | O AVX-H&T e o AVX-MMWave | O catálogo do site; Q-194 |
| 5 | E o som e as cortinas? | O AVX-IP e o AVX-Curtain | O catálogo do site; Q-195, Q-196 |
| 6 | E a Central? | O AVX-Pro-Server: o lugar, a rede e a alimentação; o claim do processamento local | DEC-004, DEC-006, DEC-122; Q-197 |
| 7 | O que eu faço agora? | Uma reunião com o Jean: leve a planta; a lista de pontos vem na proposta; pelo formulário do site | A chamada única, DEC-178; DEC-100 |

O que a ficha já diz, e de onde:

| Produto | O que está preenchido | De onde vem | Em aberto |
| --- | --- | --- | --- |
| AVX-Touchpad | Ponto elétrico: o do interruptor; rede: Wi-Fi da casa, sem gateway e sem a nuvem | O site ("Interruptor N Teclas"); DEC-181 | Q-192 |
| AVX-Socket | Ponto elétrico: o da tomada, de 10 A ou de 20 A; rede: Wi-Fi da casa, sem gateway e sem a nuvem | O site ("Tomada inteligente 10A/20A"); DEC-181 | Q-193 |
| AVX-H&T | Rede: Wi-Fi da casa, sem gateway e sem a nuvem | DEC-181 | Q-194 |
| AVX-MMWave | Rede: Wi-Fi da casa, sem gateway e sem a nuvem | DEC-181 | Q-194 |
| AVX-IP | Nada ainda | | Q-195 |
| AVX-Curtain | Rede: Wi-Fi da casa, sem gateway e sem a nuvem | DEC-181 | Q-196 |
| AVX-Pro-Server | O lugar: fora da vista; a alimentação: uma tomada (a fonte oficial), com um nobreak pequeno junto; sem internet, param só o mordomo e o acesso de fora | O material para arquitetos (DEC-177); DEC-004, DEC-006, DEC-009, DEC-122 | Q-197 |

A rede é a "Wi-Fi da casa, sem gateway e sem a nuvem" (DEC-181, que respondeu à Q-198).

## O que o material nunca diz

- **Nada inventado:** nenhum projeto, cliente, número, depoimento ou certificação. Os claims vão com a redação fechada
  do padrão de marca, copiados letra por letra, e o `verificar_site.mjs` do site confere.
- **A valorização fica de fora** enquanto o portfólio não está no site (DEC-161): ela só aparece com o asterisco e a
  fonte, junto do portfólio.
- **Nenhum preço** e nenhuma condição de pagamento: isso vem na proposta (DEC-100).
- **Não fala de comissão nem de "reserva técnica"**, nem para negar (DEC-179). O Código de Ética do CAU proíbe ao
  arquiteto receber vantagem de fornecedor (Resolução CAU/BR 52/2013), e o `verificar_site.mjs` do site bloqueia as
  palavras no material.
- **As fotos do banco de imagens** levam "Imagem ilustrativa"; nenhuma é de casa real.
- **O nome do canal de mensagens** não aparece: o material fica no site, e o site nunca cita o canal (o padrão de
  marca). A chamada é só o formulário do site (DEC-178).
- **Na ficha técnica, nenhum número que não esteja nos repositórios:** o que falta fica "Na proposta" (DEC-180).

## Questões abertas para o Jean

As Q-189 a Q-191 viraram as DEC-178 a DEC-180, e a Q-198 (a rede), a DEC-181. As da ficha técnica, cada uma com o campo que fica "Na proposta" até a
resposta. As respostas propostas, tiradas dos modelos recomendados, estão na seção 4 da
[lista de compras](../planos/lista-de-compras.md), com os modelos da DEC-185; o que falta sai das peças na mão ou das
especificações do fornecedor (DEC-188, Q-205 e Q-206):

**Q-192** (material.md, da ficha técnica). O AVX-Touchpad: a caixa na parede, a profundidade dela e se pede o neutro no ponto. A ficha mostra "Na proposta" nos três.
Sugestão: caixa 4 × 2 comum, com o neutro no ponto e a profundidade que o modelo escolhido na lista de compras (DEC-122) pedir; o interruptor de vidro de mercado costuma pedir o neutro.

**Q-193** (material.md, da ficha técnica). O AVX-Socket: a caixa, a profundidade e o neutro (a corrente, de 10 A ou de 20 A, já está no site).
Sugestão: na de 10 A, a caixa 4 × 2 funda, com o neutro, para o Shelly 1PM Gen4 (37 × 42 × 16 mm, pede o neutro) caber atrás da tomada; a profundidade exata sai da tomada da linha na mão (Q-206); na de 20 A, o que o módulo do Jean pedir (Q-205).

**Q-194** (material.md, da ficha técnica). O AVX-H&T e o AVX-MMWave: a alimentação (pilha ou fio) e, se for por fio, o ponto, a caixa e o neutro.
Sugestão: o AVX-H&T (Shelly H&T Gen3) a pilha, sem ponto na obra; o AVX-MMWave (Shelly Presence Gen4) por USB-C, na parede ou num móvel a cerca de 2 m de altura, com uma tomada perto de onde ele fica em cada ambiente que tiver presença (o fabricante, DEC-185).

**Q-195** (material.md, da ficha técnica). O AVX-IP: o ponto elétrico, a rede (cabo ou sem fio) e onde ele fica.
Sugestão: uma tomada e um ponto de rede por cabo junto do equipamento de som de cada ambiente.

**Q-196** (material.md, da ficha técnica). O AVX-Curtain: o ponto elétrico do motor, perto do trilho, e o que a obra deixa no forro ou na sanca.
Sugestão: um ponto de 220 V com o neutro e o terra junto da ponta do trilho, e lugar para o Shelly 2PM Gen4 (37 × 42 × 16 mm, com o neutro) numa caixa 4 × 2 ali perto ou no forro, com acesso para manutenção (DEC-185).

**Q-197** (material.md, da ficha técnica). O AVX-Pro-Server (a Central): o lugar na casa e o ponto de rede (a alimentação, uma tomada com um nobreak pequeno, já está nas DEC-006 e DEC-122).
Sugestão: um armário técnico ventilado, junto do roteador, com um ponto de rede por cabo ao roteador e a tomada da Central e do nobreak ali mesmo.
