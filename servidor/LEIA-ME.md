# O servidor da AVX: o túnel e o portão do App AVX

Para quem monta o servidor no projeto `avx` do Dokploy (o Jean, com o passo a passo do orquestrador) e para as sessões
do Claude. É a parte do servidor que liga o App AVX à Central de verdade de fora de casa (ADR 0013; DEC-137, DEC-141,
DEC-201 e DEC-204). O n8n, o banco `avx` e a Evolution ficam onde já estão (`n8n/`, `sql/`); o que entra aqui é o que
não é workflow.

| Arquivo | O que é |
| --- | --- |
| [`compose.yaml`](compose.yaml) | O Compose do Dokploy: o cliente do túnel (etiqueta `servidor`) e o portão, que usa a rede dele |
| [`portao/nginx.conf`](portao/nginx.conf) | O portão: as telas do App AVX e o repasse de `/portao/<código>/avx/v1/...` à Central, sem guardar nada |
| [`portao/Dockerfile`](portao/Dockerfile) | A imagem do portão: o nginx, a configuração e a pasta `app/` |
| [`headscale/`](headscale/LEIA-ME.md) | As regras do túnel (ADR 0013) e o nome das Centrais nele |

**Nada disto está no ar** até o Jean montar o Headscale, o DNS e o Compose do servidor, quando quiser, com o passo a
passo do orquestrador (ADR 0013, item 9). Até lá, de fora de casa, o App AVX mostra "A Central da casa não respondeu" (o `SEM_RESPOSTA` do `app/js/central.js`).

## Como o pedido de fora chega à Central

```mermaid
flowchart LR
    C["Celular<br/>(App AVX, fora de casa)"] -->|"HTTPS<br/>app.avxautomacao.com.br/portao/AVX-1234/avx/v1/..."| T["Traefik do Dokploy"]
    T --> P["Portão<br/>(nginx, sem registro)"]
    P -->|"túnel<br/>avx-1234.tunel.avx.internal:8124"| I["Integração da AVX<br/>na Central"]
    I -->|"confere a chave, o papel<br/>e a mensalidade"| I
```

- **O portão não sabe nada da casa.** Ele só aceita os três caminhos do App AVX (`entrar`, `pedido/<pedido>` e
  `ouvir`) para um código de Central válido, repassa a chave da entrada e o corpo, e devolve a resposta. Não guarda
  registro de acesso, não guarda cookie e não manda à Central o endereço de quem pediu. O corpo vai até 64 KB; só o
  pedido ao mordomo (`pedido/pedir`), que leva a voz, vai até 2 MB (DEC-217).
- **Quem confere é a Central** (`central/integracao/`, a `porta.py`): o pedido chega pelo túnel e é tratado como "de
  fora"; sem a mensalidade, ou para o morador com limites, ela recusa com o porquê (DEC-032, DEC-201). A mensalidade
  chega à Central pelo servidor (`/avx/v1/servidor/mensalidade`), que o portão nunca repassa.
- **O certificado e o nome:** o portão só fala com quem mostra o certificado das Centrais (o comum de
  `casa.avxautomacao.com.br`, DEC-137), que prova que é uma Central da AVX. Qual Central responde vem do nome do nó no
  Headscale (`avx-1234`), que só o administrador muda ([`headscale/LEIA-ME.md`](headscale/LEIA-ME.md)).
- **O n8n ainda não está no túnel:** o único nó `servidor` é o cliente do túnel ao lado do portão. A regra da Central
  para a 5678 do servidor fica sem efeito até o n8n entrar no túnel, no PR dos avisos.

## O teste

`node scripts/portao_teste.mjs` roda o nginx com esta configuração contra uma Central e um DNS do túnel falsos, na
máquina (a Action "Conferir o servidor", só no PR que mexe em `servidor/` ou no teste). O que só dá para testar com o
servidor montado está no fim.

## Como montar (com o passo a passo do orquestrador)

1. O Headscale no projeto `avx`, com o [`acl.hujson`](headscale/acl.hujson) e o DNS do túnel
   ([`headscale/LEIA-ME.md`](headscale/LEIA-ME.md)).
2. No Headscale, uma chave de registro com a etiqueta `tag:servidor`, de uso único.
3. No Dokploy, um Compose novo no projeto `avx`, lendo este repositório e o `servidor/compose.yaml`, com as variáveis
   `TS_AUTHKEY` (a chave do passo 2) e `HEADSCALE_URL` (o endereço do Headscale), com a opção de isolar a rede do
   Compose **desligada** (ela põe uma rede em cada serviço e o portão, que usa a rede do `tunel`, não sobe).
4. O domínio `app.avxautomacao.com.br` no serviço `tunel`, na porta 8080, com HTTPS (o DNS do plano do projeto
   inteiro, seção 4, item 11).
5. Conferir: `https://app.avxautomacao.com.br` abre o App AVX; com uma Central no túnel, o App AVX entra de fora pelo
   link de entrada.

## O que só dá para testar com o servidor montado

- O cliente do túnel no contêiner, com a etiqueta e o DNS do túnel, e o nginx usando a rede dele.
- O Traefik do Dokploy entregando `app.avxautomacao.com.br` ao serviço `tunel` na 8080, e o `ouvir` passando pelo
  Traefik sem ser cortado (uma ligação longa).
- A Central de verdade atrás do portão, com o certificado comum.
- O Compose subindo no Dokploy com o portão na rede do `tunel` (a opção de isolar a rede desligada).
- O nó `servidor` registrado só com a etiqueta da chave de registro.
