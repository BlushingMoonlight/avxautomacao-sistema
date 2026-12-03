# Plano: a Fase 2 da AVX (o design, pelo ADR 0004)

O plano da Fase 2 do produto AVX, para o Jean, o orquestrador e as sessões do Claude. Escrito em 01/12/2026 e
atualizado em 02/12/2026, com o ADR 0004 do `saas-standards` reescrito (o design em HTML, DEC-079). **Desde a DEC-107,
o design anda junto com o resto do projeto**, pelo [plano do projeto inteiro](projeto-inteiro.md) (peça 3): cada
prancheta começa quando o trecho do fluxograma que ela desenha estiver fechado. Este arquivo continua sendo o passo a
passo do design.

## O que nasce na Fase 2

Tudo passa pelo padrão, sem exceção, inclusive o que já existe:

| O quê | Onde fica o código | De onde vem o fluxo |
| --- | --- | --- |
| **O site novo** | `avxautomacao` (público) | `docs/fluxo/venda.md` |
| **O App AVX** | a definir na própria Fase 2 | `docs/fluxo/arvore.md`, `casa.md`, `mordomo.md`, `jornadas.md` |
| **O painel técnico** | a definir na própria Fase 2 | `docs/fluxo/frota.md`, `instalacao.md` |

## A ordem, para cada um

```mermaid
flowchart LR
  F[1. Fluxograma<br/>docs/fluxo/, Fase 1] --> P[2. Pesquisa de design profunda<br/>com fontes e datas]
  P --> H[3. Protótipo em HTML<br/>com capturas para o iPad]
  H --> C[4. Código]
```

1. **O fluxograma** (`docs/fluxo/`): as telas, as ações, a ordem e os toques. É a Fase 1; o design decide **como**
   mostrar, nunca **o quê**. Se o design precisar mudar o fluxo, a mudança entra primeiro em `docs/fluxo/`, com DEC
   nova.
2. **A pesquisa de design profunda**: referências, concorrentes, tendências, acessibilidade, o que é o melhor desenho
   para a AVX. Escrita neste repositório (em `docs/design/`), com a **fonte e a data de cada uma**, separando fato de
   opinião. A pesquisa das três superfícies está em [`docs/design/pesquisa.md`](../design/pesquisa.md) (03/12/2026).
3. **O protótipo em HTML** (ADR 0004):
   - **primeiro o sistema**: os tokens (o padrão de marca do `avxautomacao`, no `CLAUDE.md` de lá: paleta,
     tipografia, escala, layout) e um arquivo de componentes; as telas só montam componentes, e o protótipo nunca
     inventa cor, fonte ou tamanho;
   - **uma prancheta por seção**: uma página com todas as telas e estados da seção lado a lado, para o Jean aprovar a
     seção inteira de uma vez;
   - o site atual entra como "antes", em capturas, para comparar;
   - cada tela aponta para o trecho do fluxograma de onde veio;
   - as idas e vindas acontecem aqui, antes do código: o Jean manda a lista numerada do que mudar e a sessão faz tudo
     numa rodada; durante as rodadas, capturas só das telas que mudaram (390 px, claro); o jogo completo (390 e
     820 px, claro e escuro, todos os estados) só na rodada final, antes do PR.
4. **O código**, só depois do protótipo aprovado pelo Jean.

Pelo próprio ADR 0004, só um conserto pequeno, sem mudança de layout, vai direto ao código.

## Questões abertas para o Jean

Nenhuma por enquanto. As da Fase 2 nascem quando ela começar.
