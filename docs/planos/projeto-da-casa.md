# Plano: o projeto da casa e o resumo dos números no banco `avx`

Este plano leva ao banco `avx` do projeto da AVX no Dokploy duas tabelas: o **projeto da casa** (`projetos_casa`) e o
**resumo dos números** (`numeros_resumo`) (DEC-140, ADR 0012 do `saas-standards`). Foi escrito em 03/12/2026, no
formato do [plano do cadastro](cadastro-clientes.md), para o Jean aprovar e para o orquestrador montar o passo a passo.
É o PR 14a do [plano do projeto inteiro](projeto-inteiro.md).

**Situação: aprovado pelo Jean em 03/12/2026, com todas as sugestões (DEC-162).** Nenhuma tabela existe ainda: a ordem
é a da seção 6. O banco `avx`, o usuário `avx_n8n` e o
pipeline de SQL já existem (DEC-106, DEC-118): este plano só acrescenta um `sql/` novo. Os caminhos estão no
[arquitetura.md](../fluxo/arquitetura.md) ("Os caminhos": o projeto da casa e o resumo dos números). Os nomes vêm do
[dados.md](../fluxo/dados.md): o `projeto_casa`, na seção 3, e a lista do que sai da casa, na seção 9.

## 1. Onde fica

```mermaid
flowchart LR
  C[Central<br/>integração da AVX] -- o projeto da casa, na entrega e a cada mudança --> T[Túnel<br/>Headscale]
  C -- o resumo de cada número, quando muda a lista de pessoas --> T
  T --> N[n8n da AVX<br/>workflows da faixa 30]
  N -- grava --> DB[(Banco avx<br/>esquema avx<br/>dono: avx_n8n)]
  N -- o gêmeo e a planta --> V[Volume do projeto avx<br/>no Dokploy]
  W[Mensagem no WhatsApp<br/>com a casa fora do ar] --> E[Evolution] --> N
  N -- confere o resumo --> DB
  P[Painel da AVX<br/>P4a, a casa vendida] -. pelo n8n .-> DB
```

- **O Postgres, o banco e o usuário** são os do cadastro (seção 1 do [plano do cadastro](cadastro-clientes.md)). Não
  entra Postgres novo, banco novo nem usuário novo. Também não entram porta pública nem Adminer (ADR 0012, item 3).
- **As duas tabelas ficam ligadas à casa vendida** (`avx.casas_vendidas`, do `sql/002`). Pela DEC-135, o servidor acha
  a casa vendida pelo nó da Central no túnel (`central_no`). Essa coluna entra no `sql/` deste plano:
  `ADD COLUMN IF NOT EXISTS central_no text UNIQUE`, para que um nó leve a uma casa só. No "entregar a casa", a Central
  volta ao túnel com uma chave nova (DEC-050), e o `central_no` daquela casa vendida é trocado.
- **O gêmeo e a planta** são arquivos. Ficam num volume do projeto `avx` no Dokploy, como o PDF da proposta (DEC-109),
  com o backup da VPS. O banco guarda só o nome de cada arquivo (DEC-140).
- **A chave do resumo** fica no n8n, como credencial, e em cada Central, só na integração da AVX (DEC-147). Ela nunca
  entra no banco nem no repositório.
- **O dado da vida da casa não entra aqui.** As cenas da família, as regras, o histórico, quem está em casa e as câmeras
  ficam no Postgres local da Central (DEC-004, DEC-017; ADR 0012, item 6).

## 2. As tabelas

O `sql/005_projeto_casa.sql` (o próximo número livre: o `sql/003` e o `sql/004` são os da Maria, DEC-192 e DEC-202) segue o modelo do `sql/002`:

- começa com o cabeçalho (o que é, quem usa, se roda de novo) e usa `IF NOT EXISTS`;
- tem um comentário por coluna;
- as regras ficam em funções do esquema `avx`, e o workflow só as chama.

### `avx.projetos_casa`: o projeto da casa

Uma linha por casa vendida, sempre com a versão mais recente. A AVX usa o projeto para reinstalar a casa como foi
entregue (DEC-017).

| Coluna | Tipo | O que guarda (o comentário no SQL) |
| --- | --- | --- |
| `casa_vendida_id` | `bigint`, chave, `REFERENCES avx.casas_vendidas (id) ON DELETE CASCADE` | A casa vendida dona do projeto. Quando a casa vendida sai pelo prazo dela, o projeto sai junto (DEC-031, DEC-140). |
| `projeto` | `jsonb NOT NULL`, até 1 MB (`CHECK (octet_length(projeto::text) <= 1048576)`) | O `projeto_casa`: os aparelhos, os ambientes, as cenas de entrega e o lugar de cada aparelho no gêmeo (DEC-017). Não leva os dados das pessoas da casa ([dados.md](../fluxo/dados.md), seção 3), número, endereço nem nada da vida da casa. Os nomes dos ambientes e dos aparelhos são os que o titular deu (DEC-113) e podem citar alguém (seção 7). |
| `versao` | `integer NOT NULL CHECK (versao >= 1)` | Sobe a cada envio. A Central manda junto a versão que conhece, e uma versão mais velha não apaga a mais nova. |
| `origem` | `text NOT NULL`, uma destas: `entrega`, `equipe`, `visita`, `renomear`, `planta` | Por que mudou: a entrega (DEC-113), uma mudança da equipe (DEC-048), uma visita (DEC-049), o titular renomeou (DEC-113) ou a equipe montou o gêmeo pela planta antes da instalação (DEC-115). |
| `arquivo_gemeo` | `text CHECK (arquivo_gemeo ~ '^[A-Za-z0-9._-]{1,120}$')` | O nome do arquivo do gêmeo 3D no volume do projeto `avx` (DEC-140). É o mesmo padrão dos arquivos do `sql/002`: sem barra nem "..", para que apagar o arquivo nunca alcance outra pasta. |
| `arquivo_planta` | `text CHECK (arquivo_planta ~ '^[A-Za-z0-9._-]{1,120}$')` | O nome do arquivo da planta no volume, quando a equipe montou o gêmeo por ela (DEC-115). |
| `recebido_em` | `timestamptz NOT NULL DEFAULT now()` | Quando o servidor recebeu esta versão. |

### `avx.numeros_resumo`: o resumo dos números

Um resumo (HMAC) por número de titular e morador de cada casa, para as frases prontas pelo WhatsApp quando a casa está
fora do ar (DEC-088, DEC-091). A tabela não guarda o número nem o nome.

| Coluna | Tipo | O que guarda (o comentário no SQL) |
| --- | --- | --- |
| `casa_vendida_id` | `bigint NOT NULL`, `REFERENCES avx.casas_vendidas (id) ON DELETE CASCADE` | A casa de onde veio o resumo. |
| `resumo` | `text NOT NULL`, 64 letras hexadecimais (`CHECK (resumo ~ '^[0-9a-f]{64}$')`) | O HMAC-SHA256 do número, só com os algarismos e com o código do país, calculado pela Central com a chave da frota (DEC-091, DEC-147). |
| `chave_versao` | `integer NOT NULL CHECK (chave_versao >= 1)` | Com qual chave o resumo foi calculado. A chave é trocada em todas as Centrais se uma for aberta ou roubada (DEC-147), e o resumo de chave velha deixa de valer. A versão atual fica no n8n, junto da credencial da chave, e nunca no banco. |
| `recebido_em` | `timestamptz NOT NULL DEFAULT now()` | Quando chegou. |

A chave primária `(casa_vendida_id, resumo)` serve para a troca da lista de cada casa. O índice em
`(resumo, chave_versao)` serve para a consulta do WhatsApp. O mesmo número em duas casas dá o mesmo resumo, e isso é
esperado: a consulta devolve as Centrais de todas as casas onde ele aparece.

### `avx.arquivos_a_apagar`: os arquivos que saem do volume

Quando uma linha de `projetos_casa` sai, por cascata da limpeza (a `avx.limpeza_cadastro` do `sql/002`) ou de outro
jeito, um gatilho (`AFTER DELETE`) anota aqui os nomes do gêmeo e da planta. O mesmo tipo de gatilho fica em
`avx.propostas` e `avx.vendas` (do `sql/002`) e anota o PDF da proposta (`arquivo`) e o do contrato
(`contrato_arquivo`) quando a linha sai ou o arquivo é trocado (DEC-162). O mesmo gatilho roda quando uma versão nova troca o `arquivo_gemeo` ou o `arquivo_planta` (`AFTER UPDATE OF arquivo_gemeo, arquivo_planta`) e anota o nome antigo, se ele mudou; a anotação usa `ON CONFLICT DO NOTHING`. Sem isso, os nomes se perderiam no
`DELETE` e os arquivos ficariam no volume. A limpeza diária (o workflow 02) lê esta lista depois de chamar a
`avx.limpeza_cadastro`, apaga cada arquivo do volume e tira o nome da lista. O `sql/002` já foi aplicado e não é
editado: a função de limpeza continua a mesma, e o gatilho fica no `sql/005`.

| Coluna | Tipo | O que guarda (o comentário no SQL) |
| --- | --- | --- |
| `arquivo` | `text NOT NULL`, chave, com o mesmo padrão dos nomes | O nome do arquivo a apagar do volume. |
| `anotado_em` | `timestamptz NOT NULL DEFAULT now()` | Quando o gatilho anotou. |

### As funções

| Função | Quem chama | O que faz |
| --- | --- | --- |
| `avx.gravar_projeto(casa, versao, origem, projeto, arquivo_gemeo, arquivo_planta)` | O workflow que recebe o projeto pelo túnel | Grava a versão nova e recusa a mais velha. |
| `avx.ler_projeto(casa)` | O painel, em P4a ("reinstalar pelo projeto da casa"), e a preparação de uma Central nova (DEC-110, DEC-132) | Devolve o projeto e os nomes dos arquivos. |
| `avx.trocar_resumos(casa, chave_versao, resumos text[])` | O workflow que recebe os resumos pelo túnel | Troca a lista inteira daquela casa numa transação só. A Central sempre manda a lista toda (DEC-091). |
| `avx.centrais_do_numero(resumo, chave_versao)` | O workflow das frases prontas (faixa 20) | Devolve o `central_no` de cada casa onde o resumo aparece, e nada mais: nem o número da casa vendida nem nome. Com ele, o n8n pergunta ao Headscale se aquela Central está ligada (DEC-139) e escolhe a frase. O "sem saber de que casa" da DEC-147 vale para o cálculo do resumo, que é o mesmo em toda a frota. |
| `avx.arquivos_pendentes()` e `avx.arquivo_apagado(arquivo)` | A limpeza diária (o workflow 02) | Lê a lista dos arquivos a apagar do volume e tira cada nome depois de apagar o arquivo. |
| `avx.apagar_resumos(casa)` | O "entregar a casa" (P6) | Apaga os resumos daquela casa (seção 4). |
| `avx.passar_projeto(casa_antiga, casa_nova)` | O "entregar a casa" (P6), quando há a casa vendida do novo dono | Passa o projeto à casa vendida do novo dono, sem os dados do anterior (DEC-162). |
| `avx.limpar_plantas()` e `avx.limpar_resumos_velhos(chave_versao)` | A limpeza diária (o workflow 02) | Tira o nome da planta 30 dias depois do termo de entrega, para o arquivo sair do volume, e apaga os resumos de chave velha 30 dias depois da troca (DEC-162). |

## 3. Quem lê e quem grava

| Quem | Lê | Grava | Base |
| --- | --- | --- | --- |
| A Central, pela integração da AVX (o instalador, na instalação; a equipe e as visitas, depois) | — | O projeto, na entrega e a cada mudança, e a lista de resumos, quando muda uma pessoa. Sempre pelo túnel e pelo n8n, nunca direto no banco | DEC-113, DEC-091, DEC-141; `projeto_casa` gravado por I e A no [dados.md](../fluxo/dados.md) |
| O workflow que recebe pelo túnel (faixa 30, "Casa e frota", DEC-057) | — | `projetos_casa`, `numeros_resumo` e os arquivos no volume | DEC-140 |
| O workflow das frases prontas (faixa 20, "Mordomo") | Só os `central_no` da `avx.centrais_do_numero` | — | DEC-088, DEC-091, DEC-139 |
| Administrador (o Jean), no painel | O projeto da casa, em P4a, com a planta e o gêmeo | Monta o gêmeo pela planta antes da instalação (`origem = planta`, DEC-115) e prepara a Central nova com o projeto (DEC-110, DEC-132) | DEC-029, DEC-034; `projeto_casa` lido e gravado por A |
| Suporte | O projeto da casa da Central que atende (para consertar sem mudar a planta, DEC-048); nunca os resumos nem o cadastro | — | `projeto_casa` lido por S no [dados.md](../fluxo/dados.md); DEC-132 |
| Venda, instalador, incorporadora e arquiteto | Nada destas tabelas | — | DEC-025, DEC-029, DEC-034 |

## 4. Por quanto tempo (LGPD)

- **O projeto da casa** fica enquanto existir a casa vendida (DEC-017, DEC-038, DEC-140), ou seja, pelo prazo de quem
  comprou: o contrato e a garantia, mais 5 anos depois do fim da garantia (DEC-031, DEC-108). O "entregar a casa" **não**
  apaga o projeto, que fica para o novo dono (DEC-050). Quando a limpeza diária (o workflow 02) apaga a casa vendida, o
  projeto, os arquivos e os resumos saem junto. Os arquivos saem pelo próprio workflow, porque o banco não apaga arquivo.
- **A planta** é dado da casa e revela a vida de quem mora nela (LGPD). Ela **sai 30 dias depois do termo de entrega**;
  fica só o gêmeo, que basta para reinstalar (DEC-162).
- **O resumo dos números** vale enquanto a pessoa for titular ou moradora daquela casa. A Central manda a lista nova a
  cada mudança, e quem saiu sai da lista.
- **O "entregar a casa"** apaga todos os resumos daquela casa, porque o dono antigo não pode receber as frases prontas
  da casa nova. O item entrou no que o reset apaga (DEC-134, DEC-162), no `frota.md` e no `dados.md`, seção 10. Se já
  houver a casa vendida do novo dono, o projeto passa a ela (DEC-162).
- **Quando a chave muda** (DEC-147), cada Central manda a lista de novo, e os resumos da chave velha daquela casa saem
  quando a lista nova chega. Uma casa fora do ar nessa hora fica com os resumos velhos, que já não batem com nada: os
  de todas as casas saem **30 dias depois da troca** (DEC-162).
- **A cópia da VPS** guarda o apagado até a cópia girar. A Política diz isso, como no cadastro.

## 5. A Política

As duas tabelas tratam dados do **produto**. Pelo [politica-e-termos.md](../juridico/politica-e-termos.md), o produto
entra na **Política do produto**, antes do primeiro cliente (PR 22 do [plano do projeto inteiro](projeto-inteiro.md)),
e não na Política do site. A linha nova diz:

- **o que é guardado:**
  - o projeto da casa: os aparelhos, os ambientes com os nomes que o titular deu, as cenas de entrega, o gêmeo e, até a
    entrega, a planta;
  - o resumo de cada número de titular e morador: um código feito do número com uma chave secreta da AVX. A AVX não
    guarda o número nem o nome, mas o código continua sendo dado pessoal (LGPD, art. 12 e art. 13, § 4º);
- **onde:** no banco e no servidor da AVX, na Hostinger, no Brasil;
- **para quê:**
  - o projeto, para reinstalar a casa como foi entregue se a Central falhar;
  - o resumo, para avisar pelo WhatsApp que o mordomo está parado quando a casa cai;
  - a base legal de cada um (a sugestão: a execução do contrato e da garantia para o projeto, art. 7º, V; o legítimo
    interesse para o resumo, art. 7º, IX) é tarefa jurídica do Jean (DEC-162), e a linha já está no
    [rascunho da Política do produto](../juridico/politica-de-privacidade-produto.md) (DEC-164);
- **por quanto tempo:** a seção 4;
- **como pedir para ver, corrigir ou apagar:** pelo `privacidade@`. O projeto da casa de quem comprou fica pelos prazos
  do contrato.

**A ordem:** a gravação só começa depois que a Política do produto com essa linha estiver publicada.

## 6. A ordem, em PRs (depois da aprovação)

```mermaid
flowchart TD
  A[Jean aprova este plano] --> P1[PR 1 · avxautomacao-sistema<br/>sql/005_projeto_casa.sql: as três tabelas, o gatilho,<br/>a coluna central_no e as funções]
  P1 --> P2[PR 2 · avxautomacao-sistema<br/>os workflows: receber pelo túnel na faixa 30<br/>e conferir o resumo na faixa 20]
  P2 --> T[O Jean testa quando quiser, só com dados inventados: a Central manda um projeto<br/>e uma lista de resumos de mentira; o reset apaga os resumos]
  T --> P3[PR 3 · avxautomacao<br/>a linha na Política do produto]
  P3 --> R[A gravação de verdade começa]
```

1. **PR 1:** o `sql/005_projeto_casa.sql`, publicado pelo pipeline de SQL (o workflow 00, DEC-118). Pode entrar logo
   depois da aprovação, porque as tabelas vazias não tratam dado.
2. **PR 2:** os workflows, dentro do PR 14 do plano do projeto inteiro. Dependem do túnel (ADR 0013, o Headscale) e da
   coluna `central_no` (DEC-135). A limpeza diária (o workflow 02) passa a apagar também os arquivos do volume.
3. **O teste:** o do Jean, quando ele quiser (DEC-196), só com um projeto e números inventados. Nada da casa de verdade é gravado
   antes da Política.
4. **PR 3:** a linha na Política do produto, no site (PR 22). Só depois dela uma Central manda dado de verdade, também a
   da casa do Jean.

## 7. Riscos

- **Uma Central aberta entrega a chave do resumo.** Com a chave e um número conhecido, alguém confere se aquele número
  é de alguma casa da AVX. A troca em todas as Centrais (DEC-147) fecha o buraco depois, não antes.
- **O resumo de um número tem pouca entropia.** Um número de celular tem poucas combinações. Sem a chave, o HMAC não se
  desfaz; com a chave, dá para testar todos os números. Por isso a chave nunca vai ao banco.
- **A planta e o gêmeo são o desenho da casa**, na mesma VPS de todos os projetos (ADR 0011). Se a VPS for invadida,
  saem o cadastro e as plantas juntos. Por isso a planta sai 30 dias depois da entrega (DEC-162).
- **O projeto guarda os nomes dos ambientes e dos aparelhos**, e um nome pode revelar quem mora ali (por exemplo, "Quarto
  do Theo"). A Central não manda os dados das pessoas (DEC-113), mas o titular escolhe os nomes dos ambientes. A Política diz
  isso.
- **O projeto fica preso à casa vendida do primeiro comprador.** A limpeza apaga a casa vendida pelo prazo de quem comprou
  (DEC-031, DEC-108), e o projeto sai junto, mesmo que outra família more na casa desde o "entregar a casa" (DEC-050).
  Por isso, no "entregar a casa", o projeto passa à casa vendida do novo dono, quando houver uma (DEC-162).
- **O banco é dividido** com o n8n e com o cadastro, como no [plano do cadastro](cadastro-clientes.md) (seção 7). O
  projeto em JSON é pequeno, mas os arquivos ocupam o volume, por isso o tamanho fica de olho.

## 8. O que o Jean decidiu, e o que falta

Aprovado em 03/12/2026, com todas as sugestões (DEC-162):

- **a planta** sai 30 dias depois do termo de entrega, e fica só o gêmeo;
- **só a última versão do projeto**, uma linha por casa;
- **o "entregar a casa" apaga os resumos** daquela casa (no `frota.md` e no `dados.md`, seção 10);
- **os resumos da chave velha** saem 30 dias depois da troca, em todas as casas;
- **a casa revendida:** no "entregar a casa", o projeto passa à casa vendida do novo dono, quando houver uma;
- **a leitura da DEC-147:** o "sem saber de que casa" vale para o cálculo do resumo, e o n8n recebe do banco só o
  `central_no` das casas onde o resumo aparece (DEC-139);
- **o gatilho do `sql/005`** também anota os PDFs da proposta e do contrato.

Falta, do Jean (o detalhe; a lista é a Issue "Tarefas do Jean", saas-standards#2, ADR 0015):

- **as bases legais** do projeto da casa e do resumo dos números: tarefa jurídica dele, na revisão da Política do
  produto (DEC-164);
- **o volume no n8n:** o n8n precisa do volume do projeto `avx` montado no contêiner dele, para gravar o gêmeo, a planta
  e os PDFs (DEC-109). É uma mudança no Compose, feita à mão pelo Jean, com o passo a passo do orquestrador, antes do
  PR 2 da seção 6.
