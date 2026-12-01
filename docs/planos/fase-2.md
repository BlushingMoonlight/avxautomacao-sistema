# Plano: a Fase 2 da AVX (o design, pelo ADR 0004)

O plano da Fase 2 do produto AVX, para o Jean, o orquestrador e as sessões do Claude. Escrito em 01/12/2026, com o
ADR 0004 do `saas-standards` atualizado nesse dia (DEC-078). **A Fase 2 só começa quando o fluxograma da Fase 1
fechar e o Jean aprovar** (etapa 4 do índice, #1); até lá, a Fase 1 segue pelo índice.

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
  P --> FG[3. Figma<br/>o arquivo da AVX]
  FG --> C[4. Código]
```

1. **O fluxograma** (`docs/fluxo/`): as telas, as ações, a ordem e os toques. É a Fase 1; o design decide **como**
   mostrar, nunca **o quê**. Se o design precisar mudar o fluxo, a mudança entra primeiro em `docs/fluxo/`, com DEC
   nova.
2. **A pesquisa de design profunda**: referências, concorrentes, tendências, acessibilidade, o que é o melhor desenho
   para a AVX. Escrita neste repositório (em `docs/design/`), com a **fonte e a data de cada uma**, separando fato de
   opinião.
3. **O Figma**, no **arquivo da AVX**:
   - o **site atual importado como "antes"**, para comparar;
   - o **padrão de marca do `avxautomacao`** (o `CLAUDE.md` de lá: paleta, tipografia, escala, layout, claims) **manda
     nos valores**: o Figma desenha o layout, nunca inventa cor, fonte ou tamanho;
   - cada tela no Figma aponta para o trecho do fluxograma de onde veio;
   - as idas e vindas acontecem aqui, antes do código.
4. **O código**, só depois do Figma aprovado pelo Jean.

Pelo próprio ADR 0004, só um conserto pequeno, sem mudança de layout, vai direto ao código.

## Questões abertas para o Jean

Nenhuma por enquanto. As da Fase 2 nascem quando ela começar.
