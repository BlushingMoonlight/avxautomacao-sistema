# A Central: a configuração do Home Assistant, do Postgres local e do túnel

Para quem prepara a Central na base (DEC-110) e para as sessões do Claude. Esta pasta guarda a configuração da Central
da AVX (o AVX-Pro-Server): o Raspberry Pi 5 de 8 GB com SSD, nobreak pequeno e rádio Zigbee dedicado (DEC-006), com o
**Home Assistant OS**, o **Postgres local** e o **cliente do túnel** apontado para o Headscale da AVX (DEC-121,
ADR 0010, ADR 0013). Ela tem o mesmo cuidado do `n8n/`: **nenhum segredo** em arquivo.

**Situação: arquivos prontos, nada montado.** O Headscale, o DNS e as compras ainda não existem (plano do projeto
inteiro, seção 4). Nenhum arquivo daqui foi testado num Raspberry; o que só dá para testar com ele na mão está na última
seção.

## O que tem

| Arquivo | O que é |
| --- | --- |
| [`homeassistant/configuration.yaml`](homeassistant/configuration.yaml) | A configuração do Home Assistant: a casa pelo código, as integrações usadas (sem o Nabu Casa), o histórico no Postgres local e o certificado do nome da Central |
| [`homeassistant/secrets.exemplo.yaml`](homeassistant/secrets.exemplo.yaml) | O modelo do `secrets.yaml` de cada Central, com valores de exemplo |
| [`postgres/001_casa.sql`](postgres/001_casa.sql) | O banco `casa`, os usuários do histórico e da integração da AVX, e o esquema `avx` |
| [`postgres/LEIA-ME.md`](postgres/LEIA-ME.md) | Como montar o Postgres local e o que nunca fazer |
| [`tunel/tailscale.yaml`](tunel/tailscale.yaml) | As opções do cliente do túnel: o Headscale da AVX, a etiqueta `central` e nada oferecido à rede do túnel |

A **integração da AVX** (a peça do Home Assistant que atende o App AVX e fala com o servidor pelo túnel, DEC-121) não
está aqui. Ela entra com o App AVX (PR 15) e com o mordomo (PR 17), na pasta própria do App AVX (DEC-120).

```mermaid
flowchart LR
  subgraph Central[Central: Home Assistant OS]
    HA[Home Assistant<br/>configuration.yaml]
    PG[(Postgres local<br/>banco casa)]
    TS[Cliente do túnel<br/>etiqueta central]
    HA -- histórico --> PG
  end
  TS -- só disca para fora --> HS[Headscale da AVX]
```

## Como preparar uma Central na base (quando existirem as peças)

Quem faz é o administrador (DEC-110), com o passo a passo do orquestrador. Este é o roteiro, e não uma ordem dada:

1. Gravar o Home Assistant OS no SSD e ligar o Raspberry na rede da base.
2. Na primeira tela do Home Assistant: o idioma português, a casa com o código da Central (nunca o nome do cliente) e a
   análise de uso desligada. Apagar as integrações que a primeira tela cria sozinha (por exemplo, a de rádios na
   internet e a de fala por um serviço de fora), e deixar só o serviço do tempo da DEC-089.
3. Montar o Postgres local pelo [`postgres/LEIA-ME.md`](postgres/LEIA-ME.md).
4. Copiar o [`configuration.yaml`](homeassistant/configuration.yaml) para `/config`, criar vazios o
   `automations.yaml`, o `scripts.yaml` e o `scenes.yaml` (se ainda não existirem), fazer o `secrets.yaml` pelo modelo
   e reiniciar.
5. Instalar o complemento do Tailscale, colar as opções do [`tailscale.yaml`](tunel/tailscale.yaml) e registrar a
   Central no Headscale, só dela. Ainda não se sabe se o complemento aceita uma chave de registro nas opções; se não
   aceitar, o registro é pelo link da tela do complemento e o `headscale nodes register` no servidor. Ela aparece com
   a etiqueta `central`, e o nó não pode expirar no Headscale.
6. Quando o certificado chegar em `/ssl` pelo servidor (DEC-137), ligar o HTTPS: tirar o `#` do bloco `http:` do
   `configuration.yaml` e reiniciar.
7. Conferir que a Central aparece no painel da AVX (DEC-110), quando o painel existir (PR 16).

## O que nunca fazer

- Pôr senha, chave ou o `secrets.yaml` de verdade no repositório.
- Ligar o Nabu Casa (o `cloud` do Home Assistant) ou qualquer acesso de fora que não seja o túnel (ADR 0010).
- Abrir porta no roteador do cliente (ADR 0010, item 2).
- Usar o nome do cliente no nome da Central, no Home Assistant ou no túnel (DEC-137).
- Copiar o banco da casa para fora dela (DEC-017).

## O que só dá para testar com o Raspberry na mão

Nada disto foi testado: depende do Raspberry, do SSD e do rádio Zigbee comprados (DEC-122) e do Headscale montado.

1. **O Home Assistant OS no Raspberry Pi 5, ligando pelo SSD.**
2. **Qual complemento do Postgres** roda no Home Assistant OS do Pi 5 e como o Home Assistant chega a ele (o endereço
   que entra no `recorder_db_url`).
3. **O `001_casa.sql` no `psql` do complemento:** os usuários, o banco e as permissões, e o `recorder` criando as
   tabelas dele no esquema `public`.
4. **O Home Assistant sem o `default_config`:** se a lista de integrações basta para a casa, se as automações, os
   scripts e as cenas feitos pela tela continuam depois de reiniciar, se nada busca a internet sem precisar (também as
   integrações que a primeira tela cria sozinha) e o que falta sem `conversation`, `assist_pipeline`, `bluetooth`,
   `mobile_app` e os outros que saíram.
5. **O certificado em `/ssl`**, o HTTPS ligado depois dele e o nome da Central dentro de casa (DEC-137, DEC-145).
   Dependem do DNS e do servidor. Também a porta: o Home Assistant atende na 8123, e o endereço de exemplo não tem
   porta.
6. **As opções do complemento do Tailscale** (os nomes podem mudar com a versão), o `login_server` apontado para o
   Headscale, a etiqueta `central`, o registro (com chave nas opções ou pelo link), o nó que não expira, o
   `userspace_networking` desligado (a Central alcança o servidor pelo túnel) e nenhuma rota da casa anunciada.
7. **As regras do túnel (ADR 0013):** o servidor alcança a Central só na porta da integração, e uma Central não alcança
   outra. Isso se testa com duas Centrais, ou uma Central e um aparelho de teste com outra etiqueta.
8. **A casa sem internet** (DEC-015): o Home Assistant, o histórico e os aparelhos seguem funcionando com o cabo da
   internet tirado.
9. **O rádio Zigbee:** qual integração usar com ele fica para quando ele estiver na mão.
10. **O histórico até o disco encher** (DEC-047): o `recorder` só apaga por dias, então a limpeza pelo disco cheio se
    testa com a integração da AVX (PR 15 e PR 17).
11. **O backup só no SSD** (DEC-017): nenhum lugar de guarda fora da Central configurado.
