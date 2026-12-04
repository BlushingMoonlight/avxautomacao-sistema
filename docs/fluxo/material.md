# Material de vendas: o que cada página responde, para quem e a chamada única

Um documento do fluxograma, escrito com a DEC-177 em 03/12/2026. Conta o material de vendas da AVX: dois PDFs (para
arquitetos e para quem vai morar na casa), cada um com a sua página no site, que a Maria manda pela conversa quando o
manual do negócio diz que cabe. A Maria é a agente de vendas do Jean (ADR 0009 do `saas-standards`); a biblioteca, em
que ela guarda os materiais, e o manual do negócio, que diz quando cada um cabe, são dela e ficam no sistema dela.
Para o Jean aprovar e para as sessões do Claude seguirem.

Não diz **como** nada aparece (regra de [LEIA-ME.md](LEIA-ME.md)): o formato e o visual estão na
[pesquisa do material](../design/material.md). Os papéis são os de [pessoas.md](pessoas.md) (seção 1, quem compra) e o
caminho depois da chamada é o de [venda.md](venda.md).

**Decidido em 03/12/2026** (DEC-177, pelo plano do material de vendas do Jean, das 20h40).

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
  L -- a chamada única --> F[O formulário do site<br/>ou o sac@, Q-189]
  F --> W10[Workflow 10<br/>e-mail ao sac@ e o cadastro]
  W10 --> REU[A reunião com o Jean]
  REU --> V[venda.md]
```

- **A capa é a prévia na conversa:** quem recebe vê a primeira página antes de abrir, então a promessa está nela.
- **Cada página se entende sozinha**, porque o PDF é repassado: toda página traz o nome AVX, o assunto dela e o número
  da página ("3 / 8"); a última traz a assinatura da AVX e o endereço do site.
- **O PDF vai com o link da página:** no celular, o PDF obriga a aproximar para ler a letra menor, e a página no site
  não.
- **Uma chamada só:** a reunião com o Jean. Da última página aberta ao formulário do site, **1 toque** (a chamada);
  digitar cada campo do formulário conta um toque, como no resto do fluxograma.

## Os dois materiais

| Material | Para quem | A chamada única | A página | O PDF |
| --- | --- | --- | --- | --- |
| AVX para arquitetos | Arquitetos e designers de interiores | Uma reunião com o Jean | `avxautomacao.com.br/material/arquiteto/` | `avxautomacao.com.br/material/avx-para-arquitetos.pdf` |
| AVX para a sua casa | Quem vai morar na casa | Uma reunião com o Jean | `avxautomacao.com.br/material/cliente/` | `avxautomacao.com.br/material/avx-para-a-sua-casa.pdf` |

As duas páginas ficam fora do sitemap e pedem aos buscadores que não as mostrem: só chega a elas quem recebe o link. O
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
| 4 | O que fica na parede e o que exige obra? | Na parede, só o que se toca (AVX-Touchpad, AVX-Socket); fora da vista, a Central de Controle; o que cada ponto pede da instalação elétrica vem na proposta | O catálogo do site; o claim do processamento local; Q-190 |
| 5 | O que a AVX faz? | As 7 categorias, um sistema | O padrão de marca |
| 6 | E o meu escritório? | A visita técnica ou a planta; o cliente informado como titular; o suporte e a garantia depois da entrega; sem comissão nem reserva técnica | DEC-025, DEC-099; o claim da garantia; Q-191 |
| 7 | Posso confiar? | ISO 9001 e ISO 27001; as normas e os métodos que a AVX segue; onde ela está | O site (Certificações, Normas) |
| 8 | O que eu faço agora? | Uma reunião com o Jean: leve uma planta | A chamada única, Q-189 |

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
| 8 | O que eu faço agora? | Uma reunião com o Jean: conte como você vive na casa | A chamada única, Q-189 |

## O que o material nunca diz

- **Nada inventado:** nenhum projeto, cliente, número, depoimento ou certificação. Os claims vão com a redação fechada
  do padrão de marca, copiados letra por letra, e o `verificar_site.mjs` do site confere.
- **A valorização fica de fora** enquanto o portfólio não está no site (DEC-161): ela só aparece com o asterisco e a
  fonte, junto do portfólio.
- **Nenhum preço** e nenhuma condição de pagamento: isso vem na proposta (DEC-100).
- **Nunca comissão nem "reserva técnica" ao arquiteto**, que o Código de Ética do CAU proíbe (Resolução CAU/BR
  52/2013). O material só diz que não há; esse ponto passa pela revisão jurídica do Jean.
- **As fotos do banco de imagens** levam "Imagem ilustrativa"; nenhuma é de casa real.
- **O nome do canal de mensagens** não aparece: o material fica no site, e o site nunca cita o canal (o padrão de
  marca).

## Questões abertas para o Jean

**Q-189** (material.md). A chamada única é a reunião com o Jean, e o material está no site, que nunca cita o canal de
mensagens. Por onde quem recebe marca a reunião? Sugestão: pelo formulário do site (que vai ao workflow 10 e ao
cadastro) ou pelo `sac@`, como está nas páginas; quem recebeu da Maria também pode responder na própria conversa.

**Q-190** (material.md). A página 4 do material para arquitetos diz o que fica na parede e o que fica fora da vista,
mas não o que cada ponto pede da instalação elétrica (o neutro, a caixa, o ponto de rede da Central), porque isso não
está decidido.
Sugestão: o material diz que isso vem na proposta, a partir da planta, até o Jean fechar uma ficha técnica padrão da
AVX para o projeto.

**Q-191** (material.md). O material para arquitetos diz "Sem comissão nem reserva técnica: a sua indicação continua
técnica." Fica assim? Sugestão: fica, depois da revisão jurídica do Jean (o Código de Ética do CAU).
