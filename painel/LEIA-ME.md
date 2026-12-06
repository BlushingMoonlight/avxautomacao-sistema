# O painel técnico da AVX

Para as sessões do Claude e para quem da equipe da AVX mexe no painel. O painel é onde a equipe acompanha a frota sem
ver a vida da casa: o fluxo está no [`frota.md`](../docs/fluxo/frota.md), e o desenho é a prancheta aprovada pelo
Jean, na variante A (DEC-160).

## O que tem

Uma seção por PR, a partir da prancheta (DEC-213), como o App AVX:

- **Início (P):** o que pede ação, um por vez, e a frota em números. Por enquanto, o que pede ação é a Central sem
  sinal há 24 horas (DEC-131); o pedido de entregar a casa e a versão esperando liberar entram com as seções deles.
- **Centrais (P1 e P1a):**
  - cada Central pelo código, com o achar no alto;
  - os sinais técnicos (sem o "há quanto tempo ligada", DEC-160), a história deles e entrar para consertar;
  - só para o administrador, voltar à versão anterior, no fim e com a confirmação.
- **Cada papel só encontra o que é dele:** o suporte, Início e Centrais; o administrador, tudo (DEC-160).

As próximas seções, nesta ordem: Atualizações (P2), Casas vendidas (P4), Instaladores (P5), Equipe (P7), Entregar a
casa (P6) e Clientes (P3, a da venda). Depois, a entrada da equipe (o e-mail da AVX e as duas etapas, DEC-130) e a
frota de verdade, pelo servidor da AVX; aí a prancheta sai do site (linha 11 do
[plano](../docs/planos/projeto-inteiro.md)).

## A frota simulada

Por enquanto, nada aqui fala com servidor: a frota é a de `js/frota-simulada.js`, com 12 Centrais inventadas, sem nome
de morador nem endereço. O endereço escolhe o estado:

| Endereço | O que mostra |
| --- | --- |
| `?papel=suporte` | O que o suporte vê (sem o `?papel`, o administrador) |
| `?frota=tudo-certo` | Todas as Centrais com sinal: nada pede ação |
| `?frota=atencao` | A AVX-0007 com pouco espaço e quente |

## Os arquivos

- `index.html`, `painel.css` (o que é só do painel, da prancheta) e `js/` (o roteador, a frota simulada e as telas);
- `design/`: a cópia fixa dos tokens, dos componentes e da fonte do `avxautomacao` ([`ORIGEM.md`](design/ORIGEM.md));
- `testes/`:
  - `conferir.mjs`: as cópias iguais às do `avxautomacao`, só os tokens, o noindex e nada parecido com segredo;
  - `telas.mjs`: cada tela em 390, 820 e 1280 px, no claro e no escuro, com o que cada papel encontra e os toques.

A Action "Conferir o painel" roda os dois em todo PR que mexe em `painel/`.

## Como testar

```bash
node painel/testes/conferir.mjs
npm install --no-save --no-package-lock playwright && node painel/testes/telas.mjs --capturas=telas-painel
```
