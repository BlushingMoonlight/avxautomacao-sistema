## Resumo

<!-- Em português simples: o que este PR faz e por quê, em 3 a 6 linhas. -->

## O que conferir

<!-- O que o revisor e o orquestrador conferem antes do Merge (CI verde, DEC-002), e o que o Jean faz no iPad depois dele. -->
1.

## Fluxo e design

<!-- Quando o PR muda tela, ação, comando de voz ou texto que a pessoa lê (ou o desenho deles em docs/fluxo/).
     Se não muda, escreva "Não muda tela". -->
- [ ] O fluxo em 3 a 6 linhas: quem, o quê, em que ordem, onde é o lugar natural.
- [ ] A árvore antes e depois (só as linhas que mudam), conferida com `docs/fluxo/arvore.md`.
- [ ] Os toques (ou frases) do início até a função nova ou mudada: N (todo dia: 1; toda semana: até 2; o resto: até 3).
- [ ] Uma ação principal por tela; o perigoso no fim e separado (porta, fechadura e alarme pedem confirmação).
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
- [ ] Não mexe em recurso compartilhado (o formulário do site e o workflow 41 do RXSync, a VPS), ou a ordem do Merge e o ok do orquestrador estão aqui.
- [ ] Se mexe também no `avxautomacao` (público): a ordem do Merge está escrita aqui.
