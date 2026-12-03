# Plano: o projeto da casa e o resumo dos números no banco `avx`

Este plano leva ao banco `avx` do projeto da AVX no Dokploy duas tabelas: o **projeto da casa** (`projetos_casa`) e o
**resumo dos números** (`numeros_resumo`) (DEC-140, ADR 0012 do `saas-standards`). Foi escrito em 03/12/2026, no
formato do [plano do cadastro](cadastro-clientes.md), para o Jean aprovar e para o orquestrador montar o passo a passo.
É o PR 14a do [plano do projeto inteiro](projeto-inteiro.md).

**Situação: espera a aprovação do Jean.** Nenhuma tabela é criada antes disso. O banco `avx`, o usuário `avx_n8n` e o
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
  a casa vendida pelo nó da Central no túnel (`central_no`). Este plano supõe essa coluna em `casas_vendidas`, que entra
  no PR 14 (os workflows do servidor). Se este plano for aplicado antes, a coluna entra no `sql/` dele.
- **O gêmeo e a planta** são arquivos. Ficam num volume do projeto `avx` no Dokploy, como o PDF da proposta (DEC-109),
  com o backup da VPS. O banco guarda só o nome de cada arquivo (DEC-140).
- **A chave do resumo** fica no n8n, como credencial, e em cada Central, só na integração da AVX (DEC-147). Ela nunca
  entra no banco nem no repositório.
- **O dado da vida da casa não entra aqui.** As cenas da família, as regras, o histórico, quem está em casa e as câmeras
  ficam no Postgres local da Central (DEC-004, DEC-017; ADR 0012, item 6).

## 2. As tabelas

O `sql/003_projeto_casa.sql` (o próximo número livre) segue o modelo do `sql/002`:

- começa com o cabeçalho (o que é, quem usa, se roda de novo) e usa `IF NOT EXISTS`;
- tem um comentário por coluna;
- as regras ficam em funções do esquema `avx`, e o workflow só as chama.

### `avx.projetos_casa`: o projeto da casa

Uma linha por casa vendida, sempre com a versão mais recente. A AVX usa o projeto para reinstalar a casa como foi
entregue (DEC-017).

| Coluna | Tipo | O que guarda (o comentário no SQL) |
| --- | --- | --- |
| `casa_vendida_id` | `bigint`, chave, `REFERENCES avx.casas_vendidas (id) ON DELETE CASCADE` | A casa vendida dona do projeto. Quando a casa vendida sai pelo prazo dela, o projeto sai junto (DEC-031, DEC-140). |
| `projeto` | `jsonb`, até 1 MB | O `projeto_casa`: os aparelhos, os ambientes, as cenas de entrega e o lugar de cada aparelho no gêmeo (DEC-017). Leva os nomes que o titular deu aos ambientes e aos aparelhos (DEC-113), nunca nome de pessoa, número, endereço nem nada da vida da casa. |
| `versao` | `integer`, começa em 1 | Sobe a cada envio. A Central manda junto a versão que conhece, e uma versão mais velha não apaga a mais nova. |
| `origem` | `text`, uma destas: `entrega`, `equipe`, `visita`, `renomear`, `planta` | Por que mudou: a entrega (DEC-113), uma mudança da equipe (DEC-048), uma visita (DEC-049), o titular renomeou (DEC-113) ou a equipe montou o gêmeo pela planta antes da instalação (DEC-115). |
| `arquivo_gemeo` | `text`, até 200 letras | O nome do arquivo do gêmeo 3D no volume do projeto `avx` (DEC-140). |
| `arquivo_planta` | `text`, até 200 letras | O nome do arquivo da planta no volume, quando a equipe montou o gêmeo por ela (DEC-115). |
| `recebido_em` | `timestamptz` | Quando o servidor recebeu esta versão. |

### `avx.numeros_resumo`: o resumo dos números

Um resumo (HMAC) por número de titular e morador de cada casa, para as frases prontas pelo WhatsApp quando a casa está
fora do ar (DEC-088, DEC-091). A tabela não guarda o número nem o nome.

| Coluna | Tipo | O que guarda (o comentário no SQL) |
| --- | --- | --- |
| `casa_vendida_id` | `bigint`, `REFERENCES avx.casas_vendidas (id) ON DELETE CASCADE` | A casa de onde veio o resumo. |
| `resumo` | `text`, 64 letras hexadecimais (`^[0-9a-f]{64}$`) | O HMAC-SHA256 do número, só com os algarismos e com o código do país, calculado pela Central com a chave da frota (DEC-091, DEC-147). |
| `chave_versao` | `integer` | Com qual chave o resumo foi calculado. A chave é trocada em todas as Centrais se uma for aberta ou roubada (DEC-147); o resumo de chave velha deixa de valer. |
| `recebido_em` | `timestamptz` | Quando chegou. |

A chave é `(casa_vendida_id, resumo)`, e o índice em `resumo` serve para a consulta do WhatsApp. O mesmo número em duas
casas dá o mesmo resumo, e isso é esperado: a consulta só responde se o número é de alguém de alguma casa da AVX.

### As funções

| Função | Quem chama | O que faz |
| --- | --- | --- |
| `avx.gravar_projeto(casa, versao, origem, projeto, arquivo_gemeo, arquivo_planta)` | O workflow que recebe o projeto pelo túnel | Grava a versão nova e recusa a mais velha. |
| `avx.ler_projeto(casa)` | O painel, em P4a ("reinstalar pelo projeto da casa"), e a preparação de uma Central nova (DEC-110, DEC-132) | Devolve o projeto e os nomes dos arquivos. |
| `avx.trocar_resumos(casa, chave_versao, resumos text[])` | O workflow que recebe os resumos pelo túnel | Troca a lista inteira daquela casa numa transação só. A Central sempre manda a lista toda (DEC-091). |
| `avx.numero_e_de_casa(resumo, chave_versao)` | O workflow das frases prontas (faixa 20) | Diz sim ou não, sem dizer de que casa. |
| `avx.apagar_resumos(casa)` | O "entregar a casa" (P6) | Apaga os resumos daquela casa (seção 4). |

## 3. Quem lê e quem grava

| Quem | Lê | Grava | Base |
| --- | --- | --- | --- |
| A Central, pela integração da AVX | — | O projeto, na entrega e a cada mudança, e a lista de resumos, quando muda uma pessoa. Sempre pelo túnel e pelo n8n, nunca direto no banco | DEC-113, DEC-091, DEC-141 |
| O workflow que recebe pelo túnel (faixa 30, "Casa e frota", DEC-057) | — | `projetos_casa`, `numeros_resumo` e os arquivos no volume | DEC-140 |
| O workflow das frases prontas (faixa 20, "Mordomo") | Só o sim ou não da `avx.numero_e_de_casa` | — | DEC-088, DEC-091 |
| Administrador (o Jean), no painel | O projeto da casa, em P4a | Prepara a Central nova com o projeto (DEC-110, DEC-132) | DEC-029, DEC-034 |
| A equipe que monta o gêmeo pela planta | A planta e o gêmeo da casa que monta | O projeto antes da instalação, `origem = planta` | DEC-115 |
| Suporte | Nada destas tabelas: acha a Central pelo código (DEC-132) e não lê o cadastro | — | DEC-029, DEC-034 |
| Venda, instalador, incorporadora e arquiteto | Nada destas tabelas | — | DEC-025, DEC-029, DEC-034 |

## 4. Por quanto tempo (LGPD)

- **O projeto da casa** fica enquanto existir a casa vendida (DEC-017, DEC-038, DEC-140), ou seja, pelo prazo de quem
  comprou: o contrato e a garantia, mais 5 anos depois do fim da garantia (DEC-031, DEC-108). O "entregar a casa" **não**
  apaga o projeto, que fica para o novo dono (DEC-050). Quando a limpeza diária (o workflow 02) apaga a casa vendida, o
  projeto, os arquivos e os resumos saem junto. Os arquivos saem pelo próprio workflow, porque o banco não apaga arquivo.
- **A planta** é dado da casa e revela a vida de quem mora nela (LGPD). Ela fica pelo mesmo prazo do projeto. A
  sugestão está na seção 8: apagar a planta depois da entrega e guardar só o gêmeo.
- **O resumo dos números** vale enquanto a pessoa for titular ou moradora daquela casa. A Central manda a lista nova a
  cada mudança, e quem saiu sai da lista. O "entregar a casa" apaga todos os resumos daquela casa, porque o dono antigo
  não pode receber as frases prontas da casa nova. Quando a chave muda (DEC-147), cada Central manda a lista de novo, e
  os resumos da chave velha são apagados na mesma hora.
- **A cópia da VPS** guarda o apagado até a cópia girar. A Política diz isso, como no cadastro.

## 5. A Política

As duas tabelas tratam dados do **produto**. Pelo [politica-e-termos.md](../juridico/politica-e-termos.md), o produto
entra na **Política do produto**, antes do primeiro cliente (PR 22 do [plano do projeto inteiro](projeto-inteiro.md)),
e não na Política do site. A linha nova diz:

- **o que é guardado:**
  - o projeto da casa: os aparelhos, os ambientes com os nomes que o titular deu, as cenas de entrega, o gêmeo e, até a
    entrega, a planta;
  - o resumo de cada número de titular e morador. O resumo é um código que não deixa voltar ao número, e a AVX não
    guarda o número nem o nome;
- **onde:** no banco e no servidor da AVX, na Hostinger, no Brasil;
- **para quê:**
  - o projeto, para reinstalar a casa como foi entregue se a Central falhar. A base é a execução do contrato e da
    garantia (art. 7º, V, da LGPD);
  - o resumo, para avisar pelo WhatsApp que o mordomo está parado quando a casa cai. A base é o legítimo interesse
    (art. 7º, IX). A escolha da base é tarefa jurídica do Jean;
- **por quanto tempo:** a seção 4;
- **como pedir para ver, corrigir ou apagar:** pelo `privacidade@`. O projeto da casa de quem comprou fica pelos prazos
  do contrato.

**A ordem:** a gravação só começa depois que a Política do produto com essa linha estiver publicada.

## 6. A ordem, em PRs (depois da aprovação)

```mermaid
flowchart TD
  A[Jean aprova este plano] --> P1[PR 1 · avxautomacao-sistema<br/>sql/003_projeto_casa.sql: as duas tabelas e as funções]
  P1 --> P2[PR 2 · avxautomacao-sistema<br/>os workflows: receber pelo túnel na faixa 30<br/>e conferir o resumo na faixa 20]
  P2 --> P3[PR 3 · avxautomacao<br/>a linha na Política do produto]
  P3 --> T[Teste na casa de teste: a Central manda um projeto<br/>e uma lista de resumos inventados, e o reset apaga os resumos]
```

1. **PR 1:** o `sql/003_projeto_casa.sql`, publicado pelo pipeline de SQL (o workflow 00, DEC-118). Pode entrar logo
   depois da aprovação, porque as tabelas vazias não tratam dado.
2. **PR 2:** os workflows, dentro do PR 14 do plano do projeto inteiro. Dependem do túnel (ADR 0013, o Headscale) e da
   coluna `central_no` (DEC-135). A limpeza diária (o workflow 02) passa a apagar também os arquivos do volume.
3. **PR 3:** a linha na Política do produto, no site, antes de a primeira Central mandar dado (PR 22).
4. **O teste:** na casa de teste, a do Jean, com números inventados. Nunca com dado de cliente.

## 7. Riscos

- **Uma Central aberta entrega a chave do resumo.** Com a chave e um número conhecido, alguém confere se aquele número
  é de alguma casa da AVX. A troca em todas as Centrais (DEC-147) fecha o buraco depois, não antes.
- **O resumo de um número tem pouca entropia.** Um número de celular tem poucas combinações. Sem a chave, o HMAC não se
  desfaz; com a chave, dá para testar todos os números. Por isso a chave nunca vai ao banco.
- **A planta e o gêmeo são o desenho da casa**, na mesma VPS de todos os projetos (ADR 0011). Se a VPS for invadida,
  saem o cadastro e as plantas juntos. Guardar a planta pelo menor tempo possível reduz o risco (seção 8).
- **O projeto guarda os nomes dos ambientes e dos aparelhos**, e um nome pode revelar quem mora ali (por exemplo, "Quarto
  do Theo"). A Central não manda nome de pessoa (DEC-113), mas o titular escolhe os nomes dos ambientes. A Política diz
  isso.
- **O banco é dividido** com o n8n e com o cadastro, como no [plano do cadastro](cadastro-clientes.md) (seção 7). O
  projeto em JSON é pequeno, mas os arquivos ocupam o volume, por isso o tamanho fica de olho.

## 8. O que depende do Jean

- **Aprovar este plano.**
- **A planta depois da entrega.** Sugestão: apagar a planta 30 dias depois do termo de entrega e guardar só o gêmeo, que
  basta para reinstalar.
- **Só a última versão do projeto.** Sugestão: uma linha por casa, sempre a mais recente. Guardar as versões antigas
  dobraria o que fica com a AVX sem ajudar a reinstalar.
- **A base legal do resumo dos números** (legítimo interesse ou execução do contrato): tarefa jurídica do Jean, para a
  linha da Política.
- **O "entregar a casa" apaga os resumos** daquela casa. A lista de hoje está na DEC-134 e no `frota.md`.
