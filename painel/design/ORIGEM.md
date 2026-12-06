# De onde vem o design do painel técnico

Para as sessões do Claude e para o conferidor do painel técnico. Os arquivos desta pasta são **cópias** do sistema de
design da AVX, que mora no `avxautomacao` (público, `assets/design/` e `assets/fontes/`; ADR 0004, DEC-142 a DEC-144).
Lá é a **única fonte**: nada se muda aqui. Para trazer uma versão nova, copie os arquivos do commit novo e troque o commit abaixo no
mesmo PR; o `painel/testes/conferir.mjs` confere, a cada PR, que as cópias são iguais às daquele commit.

Commit de origem: `ac8796b`

| Aqui | No `avxautomacao` |
| --- | --- |
| `tokens.css` | `assets/design/tokens.css` |
| `componentes.css` | `assets/design/componentes.css` |
| `fontes/fontes.css` | `assets/fontes/fontes.css` |
| `fontes/inter-variavel.woff2` | `assets/fontes/inter-variavel.woff2` |
| `fontes/OFL-inter.txt` | `assets/fontes/OFL-inter.txt` (a licença da Inter, que vai junto com a fonte) |
