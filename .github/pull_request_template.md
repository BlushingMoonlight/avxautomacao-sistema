## Resumo

<!-- Em português simples: o que este PR faz e por quê, em 3 a 6 linhas. -->

## O que conferir

<!-- O que o revisor e o orquestrador conferem antes do Merge (CI verde, DEC-002), e "O que o Jean faz à mão": só o obrigatório, passo a passo; o orquestrador põe na saas-standards#2 (ADR 0015). -->
1.

## Fluxo e design

<!-- Quando o PR muda tela, ação, comando de voz ou texto que a pessoa lê (ou o desenho deles em docs/fluxo/).
     Se não muda, escreva "Não muda tela". -->
- [ ] O fluxo em 3 a 6 linhas: quem, o quê, em que ordem, onde é o lugar natural.
- [ ] A árvore antes e depois (só as linhas que mudam), conferida com `docs/fluxo/arvore.md`.
- [ ] Os toques (ou frases) do início até a função nova ou mudada: N, dentro da meta de `docs/fluxo/LEIA-ME.md`.
- [ ] Uma ação principal por tela; o perigoso no fim e separado.
- [ ] Nomes iguais aos do dicionário (`docs/fluxo/dados.md`); nome novo entra lá no mesmo PR.
- [ ] Na Fase 1: nenhum visual nos documentos de fluxo (cor, fonte, tamanho, ícone, nome de componente).

## Fontes

<!-- Links consultados, com a data. Separe o que é fato do que é opinião. Se não houver, escreva "Sem fontes externas". -->

## Questões abertas

<!-- O que o Jean precisa decidir. As mesmas do fim do documento. Se não houver, escreva "Nenhuma". -->

---

- [ ] `node scripts/verificar.mjs` passou.
- [ ] Nenhum token, senha, dado de cliente, planta ou endereço de casa real no PR.
- [ ] Decisões novas em `docs/decisoes.md` (DEC-NNN), ou não houve decisão nova.
- [ ] Não mexe em recurso compartilhado (a VPS da Hostinger e o Dokploy fora do projeto da AVX), ou a ordem do Merge e o ok do orquestrador estão aqui.
- [ ] Se mexe também no `avxautomacao` (público): a ordem do Merge está escrita aqui.
