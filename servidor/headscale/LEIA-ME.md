# O Headscale da AVX: as regras e o nome das Centrais no túnel

Para quem monta o Headscale no projeto `avx` do Dokploy (o Jean, com o passo a passo do orquestrador) e para as
sessões do Claude. O Headscale fica no endereço automático do Dokploy, como o n8n (DEC-163), e nenhuma chave entra neste
repositório.

| Arquivo | O que é |
| --- | --- |
| [`acl.hujson`](acl.hujson) | As regras do ADR 0013 (DEC-141): o servidor só na porta da integração das Centrais, a Central só na porta de entrada do n8n, Central com Central nunca |

## O que entra na configuração do Headscale (DEC-204)

- **A política:** o `acl.hujson` deste repositório, no modo de arquivo.
- **O DNS do túnel ligado**, com o domínio **`tunel.avx.internal`**. O `.internal` é reservado para redes privadas: o
  nome não existe fora do túnel. É por ele que o portão acha cada Central (`avx-1234.tunel.avx.internal`).
- **O nome de cada nó:** a Central entra com o código dela em minúsculas (`avx-1234`, DEC-132 e DEC-137), nunca com o
  nome do cliente; o servidor entra como `servidor`. Se o nó de uma Central aparecer com outro nome, o administrador o
  troca no Headscale.
- **As etiquetas** vêm na chave de registro que o administrador cria, uma por aparelho (`tag:central` ou
  `tag:servidor`), e o nó não expira. O aparelho não pede etiqueta (sem `--advertise-tags`): a lista de donos das
  etiquetas fica vazia.

Os nomes exatos das opções mudam com a versão do Headscale: conferir na versão montada.

## Como conferir depois de montar

1. Do servidor, a Central de teste responde na 8124 (`avx-<código>.tunel.avx.internal`), e em nenhuma outra porta.
2. Da Central, só a 5678 do servidor responde.
3. Uma Central não alcança outra (com duas Centrais, ou uma Central e um aparelho de teste com outra etiqueta).
4. Uma Central não troca o próprio nome no túnel: na Central de teste, `tailscale set --hostname=avx-9999` e conferir
   que o nome no DNS do túnel continua `avx-<código>`. É o nome que diz ao portão qual Central recebe o pedido (o
   certificado é o mesmo em todas); se a versão montada deixar o nó trocar, o administrador fixa o nome pelo
   Headscale e isso vira um passo da montagem de cada Central.
