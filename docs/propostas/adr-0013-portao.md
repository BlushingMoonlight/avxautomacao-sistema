# Proposta de mudança do ADR 0013: o portão repassa, e a Central confere

> **Aplicada no item 4 do ADR 0013 do `saas-standards`** em 06/12/2026, pelo orquestrador
> ([saas-standards#42](https://github.com/BlushingMoonlight/saas-standards/pull/42)), antes do Merge do PR do portão
> (DEC-204). Os documentos citam o ADR 0013; este arquivo fica como o registro da proposta.

Para o orquestrador (a sessão do `saas-standards`), que muda o ADR, e para as sessões do Claude. Escrita em 06/12/2026,
junto com a DEC-204 (o portão em código).

- **Status:** aplicada, no item 4 do ADR 0013 (saas-standards#42)
- **Data:** 2026-12-06

## O que muda

O item 4 do ADR 0013 diz hoje:

> O portão do App AVX (`app.avxautomacao.com.br`) fica no servidor: o login diz qual é a casa; fora de casa, o portão
> confere a mensalidade e o papel e repassa pelo túnel à Central daquela casa, sem guardar nada. O celular não entra
> no túnel.

Passa a dizer:

> O portão do App AVX (`app.avxautomacao.com.br`) fica no servidor: o login diz qual é a casa; fora de casa, o portão
> repassa pelo túnel à Central daquela casa só os caminhos do App AVX, sem guardar nada, e **a Central confere** a
> mensalidade e o papel daquela chave e recusa com o porquê. O celular não entra no túnel.

## Por quê

- **O resultado para a casa é o mesmo que o Jean decidiu** (DEC-137, DEC-032, DEC-201): de fora, só o titular e os
  moradores adultos, e só com a mensalidade ativa; o morador com limites não entra de fora.
- **A regra fica num lugar só.** A Central já sabe quem é cada chave e se a mensalidade está ativa (o servidor manda
  pelo túnel), e já recusa o pedido de fora sem ela, na entrada, em cada pedido e a cada linha do "ouvir". Se o portão
  também conferisse, a mesma regra ficaria em dois lugares, e o portão teria de saber de que casa é cada celular, o
  que ele hoje não guarda.
- **O portão fica sem dado nenhum:** sem registro de acesso, sem cookie, sem o endereço de quem pediu, sem saber quem
  paga. Menos para proteger e nada para entrar na Política além do repasse.
- **"De fora" não depende de cabeçalho:** a Central trata como de fora todo pedido que chega pelo túnel.

## O que não muda

Os itens 1, 2, 3, 5 a 9 do ADR 0013. O certificado comum (item 5) continua: ele prova que quem responde é uma Central
da AVX; qual Central responde vem do nome do nó no Headscale, que só o administrador muda
([`servidor/headscale/LEIA-ME.md`](../../servidor/headscale/LEIA-ME.md)).
