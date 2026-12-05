# n8n

Os workflows do n8n da AVX, um arquivo por workflow (`id`, `name`, `active`, `nodes`, `connections`, `settings`). Para
quem mexe nos workflows (as sessões do Claude e o orquestrador). Regras da DEC-056, da DEC-057 e da DEC-074.

- Nome do workflow: `NN - Área - Nome`, nas faixas da DEC-057 (00 Sistema, 10 Site e venda, 20 Mordomo, 30 Casa e
  frota, 40 Avisos, 50 Assinatura). O arquivo tem o mesmo nome.
- Nós em português, começando pelo que fazem ("Conferir o contato"). Nos textos, cite o workflow pelo número.
- **Em todo workflow:** não guardar execuções que dão certo, que dão erro nem as manuais; o fuso de Brasília; o 01 como
  workflow de erro (menos no próprio 01), escrito `"errorWorkflow": "nome:01 - Sistema - Falhas"`; nunca "Available in
  MCP". Nada de Telegram (DEC-055).
- **Credenciais:** pelo nome e pelo id do n8n, nunca o valor. O id se lê pelo conector `n8n AVX` (só leitura). Sem o id, a
  "Conferir" avisa e a "Publicar no banco e no n8n" para sem publicar
  nada.
- Nenhum token, senha nem dado de cliente nos arquivos. Nó Postgres: a consulta nunca por expressão; os valores vão nos
  "Query Parameters" (DEC-118).

## Como entra no n8n

- **Conferir:** a Action "Conferir" roda o `scripts/conferir_n8n.mjs` em todo PR, junto com o `verificar.mjs` (ADR 0016).
- **Publicar:** no Merge que muda `n8n/` ou `sql/`, a Action "Publicar no banco e no n8n" publica os workflows alterados pela API do n8n
  (segredos `N8N_URL` e `N8N_API_KEY`): primeiro o 00 e o 01, depois os `sql/` novos (pelo 00), depois o resto. Um workflow que falhou só volta com "Re-run jobs"
  naquela execução ou com "Run workflow" marcando "Publicar TODOS". Enquanto uma publicação estiver vermelha, a cópia
  diária para e não grava por cima.
- **Copiar:** a Action "Cópia diária do n8n" grava os workflows do n8n aqui, num commit `[backup]` na `main`, todo dia
  às 6h (Brasília). Antes de editar um workflow, rode-a pelo "Run workflow" e trabalhe em cima da cópia.

## Os workflows

| Workflow | Disparo | O que faz |
| --- | --- | --- |
| 00 - Sistema - Aplicar SQL (GitHub) | Webhook `POST /aplicar-sql`, só da Action na `main` (o token e a prova do GitHub) | Aplica cada arquivo de `sql/` uma vez, inteiro ou nada, no banco `avx` ([sql/LEIA-ME.md](../sql/LEIA-ME.md)) |
| 01 - Sistema - Falhas | Erro em qualquer workflow | Manda ao `sac@`, pelo Resend, só o workflow, o nó e o tipo do erro (e-mails e números mascarados) |
| 02 - Sistema - Limpeza do cadastro | Todo dia às 3h37 | Chama a `avx.limpeza_cadastro`: apaga do cadastro o que passou do prazo (DEC-031, DEC-108, DEC-119) |
| 03 - Sistema - Pedido do titular | Formulário do n8n (`/form/pedido-titular`), só para quem está logado no n8n da AVX | Ver, corrigir ou apagar o cadastro de uma pessoa, pelo e-mail (LGPD, art. 18; DEC-119); a resposta vai sempre ao e-mail do cadastro |
| 10 - Site - Formulário de contato | Webhook `POST /formulario-avx`, só do site da AVX | Confere o contato, limita a 30 por hora, **grava primeiro** o contato no cadastro, com a origem, a campanha e o aceite (`avx.receber_contato`, DEC-192), e depois manda o aviso por e-mail ao `sac@` pelo Resend; o banco põe o aviso à Maria na fila, se ligado |
| 11 - Site - Avisar a Maria | Todo minuto | Manda à Maria (ADR 0014) os avisos da fila `avx.maria_saida` (o `formulario.enviado` e o `pessoa.esquecer`) e grava o resultado, com o reenvio da seção 8.6 do plano dela; recusado ou desistido vai ao 01. **Nasce desligado:** sem os tipos, o endereço e a chave na `avx.maria_config`, nada entra nem sai (sql/003, DEC-192) |
| 12 - Site - Quem saiu da Maria | Webhook `POST /maria/saida`, só da Maria (o cabeçalho `x-ml-chave`) | Recebe o `pessoa.saiu` da Maria (o "pare" ou o "esquecer", seção 3.16 do contrato dela) e passa tudo à `avx.maria_receber_saida`, que confere a chave e o corpo, ignora o repetido e anota que a pessoa saiu: a fila não manda mais o aviso dela, e o cadastro fica. Responde 202, 200 (repetido), 409, 401, 403, 400, 429 ou 503 (o banco fora, ao 01). **Nasce desligado:** sem o SHA-256 da chave na `avx.maria_config`, tudo recebe 401 (sql/004, DEC-202) |

**O que o site manda ao 10** (o JSON do formulário, com o cabeçalho `x-avx-origem`): `name`, `email`, `phone`,
`subject`, `state`, `city`, `message` e o campo escondido `website`; e, desde a DEC-192, `aceite` (só `true` ou `"sim"`
valem; `"true"` e `"on"` viram "não"), `aceite_versao` (no formato `AAAA-MM-vN`; sem ela, o aceite não vale) e
`origem: {pagina, referrer, utm_source, utm_medium, utm_campaign}` (o site manda no `referrer` só o domínio; um endereço
inteiro também vale, e o 10 guarda só o domínio; a página, só o caminho).

## Credenciais

| Nome no n8n | Tipo | Quem usa | Quem cria |
| --- | --- | --- | --- |
| `Postgres (cadastro AVX)` | Postgres: o banco `avx`, o usuário `avx_n8n`, pelo nome interno do serviço, sem SSL | 00, 02, 03, 10 e 11 | O Jean (DEC-106) |
| `Token do deploy (GitHub)` | Header Auth: `X-Deploy-Token`, o mesmo valor do segredo `DEPLOY_TOKEN` | 00 | O Jean (DEC-118) |
| `Resend (envio AVX)` | Header Auth: `Authorization`, valor `Bearer ` + a chave só de envio do domínio | 01 e 10 | O Jean (01/12/2026) |

O endereço da Maria e a chave dos eventos da AVX **não** são credenciais do n8n: ficam na `avx.maria_config` do banco, e
o Jean cola os dois no terminal do Postgres quando ligar o aviso (DEC-192). Assim, o 11 publica sem esperar uma
credencial nova, e nada da chave passa pelo repositório.
