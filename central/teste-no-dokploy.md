# O teste do Jean: o Home Assistant no Dokploy

Para o Jean, que monta pelo iPad, e para o orquestrador e as sessões do Claude. Explica três coisas: como o Home
Assistant do teste, num container no projeto `avx` do Dokploy, fala com as peças da casa do Jean; o passo a passo para
montar; e o que a integração da AVX precisa para rodar igual no teste e numa Central de cliente (DEC-197). Escrito em
05/12/2026 e revisto em 06/12/2026 (o WebSocket de saída, a porta do MQTT e o passo da entrada do broker, seção 4), no horário de Brasília.

**O teste não é etapa do projeto nem código** (DEC-196). Nada daqui vira código, teste automatizado ou workflow do
repositório. Quando uma parte fica pronta, o relatório da sessão diz "pode testar X"; o Jean usa, e o retorno vira PR.
**O produto dos clientes não muda:** a Central fica na casa e funciona sem internet (DEC-004). O teste no Dokploy
depende da internet, e por isso não serve para conferir a casa sem internet.

**Quem monta é o Jean, dentro do projeto `avx` do Dokploy**, com este passo a passo e o do orquestrador. A VPS e o
Dokploy fora do projeto `avx` são recurso compartilhado (ADR 0011): o passo que mexe fora dele está marcado e espera
o ok do orquestrador.

## 1. Como o Home Assistant da VPS fala com a casa

O Home Assistant fica na VPS, e as peças ficam na rede da casa, atrás do roteador. A VPS não alcança a rede da casa, e
**nenhuma porta é aberta no roteador.** Por isso, cada peça **sai** da casa até a VPS, nunca o contrário.

```mermaid
flowchart LR
  subgraph CASA[A casa do Jean]
    S[Os Shelly]
    T[O interruptor com o Tasmota]
    L[O que só fala na rede local<br/>o eWeLink LAN, o WiiM, o infravermelho]
  end
  subgraph AVX[Projeto avx do Dokploy]
    B[O broker MQTT]
    HA[O Home Assistant do teste]
    PG[O Postgres do teste]
  end
  S -- MQTT com TLS, sai da casa --> B
  T -- MQTT com TLS, sai da casa --> B
  B --- HA
  HA --- PG
  L -. só com uma ponte na casa, seção 1.3 .- HA
```

### 1.1 Os Shelly (o 1PM Gen4, o H&T Gen3, o Presence Gen4 e o 2PM Gen4)

- **O caminho é o MQTT:** cada Shelly liga, por conta própria, ao broker MQTT do projeto `avx`, com TLS, usuário e
  senha. No Shelly: Settings › MQTT, com o endereço do broker, o "SSL" com a lista de certificados de fábrica
  (`ca.pem`, que aceita o Let's Encrypt), o usuário e a senha daquele aparelho. As opções "RPC" e "status
  notifications" do MQTT ficam ligadas.
- **No Home Assistant:** a integração MQTT, apontada para o broker pelo nome do serviço, dentro do projeto. **Os Shelly
  das gerações 2 a 4 não se anunciam sozinhos ao Home Assistant pelo MQTT** (a descoberta automática é do Tasmota, não
  do Shelly). As opções, a escolher na montagem:
  - o script da comunidade "ha-shellies-discovery-gen2", que lista o 1PM Gen4 e o 2PM Gen4 entre os aparelhos que
    atende (pede o `python_script` no Home Assistant); o H&T Gen3 e o Presence Gen4 não estão na lista dele;
  - ou cada aparelho acrescentado pela tela da integração MQTT ("adicionar um aparelho MQTT"): o aparelho e as
    entidades dele, pelos tópicos de cada Shelly. É o caminho do H&T e do Presence, e não mexe no
    `configuration.yaml`, que continua igual ao da Central.
- **O relé que acende uma luz entra como luz:** a integração da AVX lê do Home Assistant as luzes, as cortinas e a
  mídia (`light`, `cover` e `media_player`); um relé que fica como interruptor (`switch`) não aparece no App AVX. Na
  tela da integração MQTT, a entidade do relé do 1PM e do 2PM é criada como "luz"; se já existir como interruptor, a
  opção "Mostrar como" da entidade a troca para luz, igual numa Central.
- **O WebSocket de saída do Shelly não serve ao teste** (pesquisa de 06/12/2026): na integração Shelly do Home
  Assistant, só os aparelhos a pilha podem precisar dele, para avisar quando acordam; nos de tomada, a integração fala
  direto com o aparelho, e o Home Assistant chama o
  endereço do aparelho na rede da casa, que a VPS não alcança. A proposta que fazia o Home Assistant mandar no Shelly
  só por essa ligação de saída foi fechada sem entrar no Home Assistant (outubro de 2026). Por isso, no teste, o
  caminho é o MQTT; numa Central, os Shelly ficam na mesma rede e a integração Shelly fala direto com eles.

### 1.2 O interruptor (AVX-Touchpad) e a tomada

- **Com o Tasmota:** o Tasmota liga ao mesmo broker MQTT e se anuncia sozinho ao Home Assistant (a integração Tasmota
  do Home Assistant). O TLS depende do chip do interruptor: os ESP32 têm, e os ESP8266 só numa versão do Tasmota feita
  com TLS. Sem TLS, o interruptor fica fora do teste no Dokploy; nunca MQTT sem TLS pela internet.
- **Com o eWeLink no modo LAN:** ele só fala na rede da casa (o aparelho é achado pela descoberta local), e fica de
  fora, a menos que exista a ponte da seção 1.3.

### 1.3 O que só funciona na rede local

Algumas peças só falam com quem está na mesma rede: o **eWeLink no modo LAN**, o **WiiM Pro** (AVX-IP), uma **TV**, e
tudo o que o Home Assistant acha pela **descoberta local** (o mDNS, o SSDP e o DHCP). O **infravermelho** precisa de um
emissor na casa. O **Zigbee** precisaria de um rádio na casa, mas saiu do produto (DEC-181). Para esses, uma de duas:

- **um emissor que sai da casa pelo MQTT**, como um ESP32 com o ESPHome (o infravermelho do ar e da TV), que liga ao
  broker como os Shelly;
- **uma ponte na casa, pelo túnel da AVX:** um aparelho ligado o tempo todo na rede da casa (um computador, ou um
  roteador ou uma Apple TV que rode o cliente do Tailscale) entra no Headscale do projeto `avx` (ADR 0010) e leva o
  Home Assistant do teste até a rede da casa. Ele também só **sai** da casa, sem porta aberta no roteador. Depende do
  Headscale montado (o item 3 da seção 4 do [plano](../docs/planos/projeto-inteiro.md)) e de uma regra do túnel só para
  ele, que o orquestrador confere (ADR 0013).

Sem uma das duas, essas peças ficam fora do teste no Dokploy. A descoberta local não atravessa nem a ponte: cada peça
entra pelo endereço dela.

## 2. O passo a passo, pelo iPad

Tudo no projeto `avx` do Dokploy, sem tocar nos serviços dos outros projetos. As senhas saem do gerenciador de senhas
e nunca vão para o repositório nem para o chat.

Os passos 1, 2 e 4 são serviços do mesmo Compose isolado (passo 4); estão separados aqui só para explicar cada um.

1. **O Postgres do teste:** um PostgreSQL 16 só para o teste, separado do Postgres do n8n e do banco `avx` do servidor
   (o dado da casa não se mistura com o da AVX, DEC-017). Depois, no terminal dele no Dokploy, rodar o [`postgres/001_casa.sql`](postgres/001_casa.sql), que cria o banco `casa`, os
   usuários do histórico e da integração e o esquema `avx`, e dar uma senha a cada usuário, como numa Central
   ([`postgres/LEIA-ME.md`](postgres/LEIA-ME.md)).
2. **O broker MQTT:** a imagem `eclipse-mosquitto:2`, um usuário e uma senha por aparelho (o arquivo de senhas do
   Mosquitto) e a porta 1883 só dentro do Compose, para o Home Assistant.
3. **A entrada do broker pela internet, com TLS:** os aparelhos chegam ao broker com TLS e um certificado do Let's
   Encrypt do nome do broker, que o Shelly confere com a lista de fábrica (`ca.pem`). Mexe no Traefik ou na VPS, que
   são de todos os projetos: **o passo é do orquestrador, junto com o Headscale, quando o Jean quiser montar** (ADR
   0011). O que ele precisa está na [seção 4](#4-o-que-o-passo-da-entrada-do-broker-precisa-para-o-orquestrador): o
   plano A, pela 443, e o plano B, numa porta só do broker, se o Shelly não mandar o nome do servidor.
4. **O Home Assistant e o túnel, num Compose só:** "Create Service" › "Compose", com "Isolated Deployment" ligado
   (o Compose fica numa rede só dele, fora da rede que o Dokploy divide entre os projetos), e quatro serviços:
   - o Home Assistant, pela imagem estável do modelo "Home Assistant" do Dokploy, com o volume `/config` e o fuso de
     São Paulo, **dividindo a rede com o cliente do túnel** (`network_mode: service:tailscale`);
   - o cliente do Tailscale, apontado para o Headscale do projeto `avx`, com uma chave própria (ADR 0010), **no modo
     do kernel** (`TS_USERSPACE=false`, o `/dev/net/tun` e o `NET_ADMIN`): no outro modo, o padrão da imagem, cada
     pedido do túnel chegaria de dentro do próprio container e pareceria a rede da casa (seção 3); e com
     `--accept-routes`, se houver a ponte da seção 1.3; e um volume para o estado dele (`TS_STATE_DIR`), para não
     entrar de novo no Headscale a cada atualização do Compose;
   - o Postgres do passo 1 e o broker do passo 2, no mesmo Compose, em vez de serviços à parte.

   **Sem "Domains" e sem "Ports" para o Home Assistant nem para o cliente do Tailscale** (a 8123 e a 8124 moram na rede
   do serviço do Tailscale): a tela de administração (a 8123) também só pelo túnel, com o
   aplicativo do Tailscale no iPad do Jean apontado para o Headscale. Assim a tela não passa pelo Traefik, e o
   `configuration.yaml` fica igual ao da Central. Depende do Headscale montado (o item 3 da seção 4 do
   [plano](../docs/planos/projeto-inteiro.md)).
5. **Os arquivos do `/config`,** pelas "File Mounts" do Dokploy (o texto colado no próprio painel): o
   [`configuration.yaml`](homeassistant/configuration.yaml) da Central, igual, e o `secrets.yaml`, a partir do
   [`secrets.exemplo.yaml`](homeassistant/secrets.exemplo.yaml), com o endereço do Postgres do Compose e a chave do
   servidor gerada para o teste (nunca a de outra Central).
6. **Os aparelhos:** no Home Assistant, a integração MQTT apontada para o broker; nos Shelly e no Tasmota, o broker
   pela internet, como na seção 1.
7. **A integração da AVX**, quando o relatório disser "pode testar" (seção 3): a pasta
   [`integracao/custom_components/avx`](integracao/LEIA-ME.md) em `/config/custom_components/avx` e o bloco `avx:` do
   `configuration.yaml` ligado.

## 3. A integração igual nos dois

O que a integração da AVX (o fluxo no [`integracao.md`](../docs/fluxo/integracao.md); o código em
[`integracao/`](integracao/LEIA-ME.md)) precisa para rodar igual no teste e numa Central, **sem caminho especial
para o teste**:

1. **A mesma pasta, o mesmo bloco `avx:` e o mesmo `secrets.yaml`:** a integração não sabe se está num Raspberry ou
   num container. Nada no código pergunta isso.
2. **Um Postgres com o `001_casa.sql`:** o banco `casa`, o usuário `avx_integracao` e o esquema `avx`. As tabelas, a
   integração cria sozinha ao subir (DEC-194).
3. **A porta da integração (a 8124) só pelo túnel.** A porta decide se o pedido é de dentro de casa pelo endereço de
   quem pede, e todo endereço de uma rede de containers é privado, como o da rede da casa. Por isso, no teste:
   - **a 8124 nunca entra em "Domains" nem em "Ports" do Dokploy.** Atrás do Traefik, ou publicada na VPS, todo pedido
     da internet chegaria com um endereço interno, e a internet inteira pareceria a rede da casa;
   - **o Compose fica isolado** (passo 4), fora da rede que o Dokploy divide entre os projetos: senão, qualquer
     container dela (o n8n, o Traefik, os serviços dos outros projetos) seria tratado como "de casa";
   - **o cliente do Tailscale fica no modo do kernel** (passo 4), para o pedido chegar com o endereço do túnel.

   Assim, pelo túnel, todo pedido é "de fora", o mesmo caminho de um morador longe de casa. **O limite, com franqueza:**
   um pedido de outro serviço do mesmo Compose (o broker, o Postgres) ainda conta como "de casa"; ele continua
   precisando de um código ou de uma chave, como qualquer pedido. Se o Dokploy ligar o Traefik à rede isolada (para a
   rota do broker), o Traefik também conta, e por isso nenhuma rota dele pode levar à 8124.
4. **O que só a Central mostra:** "dentro de casa" (o App AVX direto na Central, pela rede da casa) e a casa sem
   internet só se conferem numa Central na casa (a primeira instalação de cliente). No teste, tudo é "de fora".
5. **O App AVX ligado de verdade** espera as partes do servidor: o portão do App AVX e o túnel (PR 14 do plano), o
   certificado do nome da Central (DEC-137); a `CentralReal` do App AVX já saiu (DEC-201). Até lá, no teste dá para conferir que a
   integração sobe, cria as tabelas e lê as áreas, os aparelhos e as cenas do Home Assistant (pelos registros do
   Home Assistant).

## 4. O que o passo da entrada do broker precisa (para o orquestrador)

Para o orquestrador montar o passo a passo quando o Jean quiser montar o Headscale (DEC-207). Nada daqui é feito pela
sessão: a VPS, o Traefik e o firewall são de todos os projetos (ADR 0011). Nenhum endereço da VPS entra aqui.

**O que vale nos dois planos:**

- **Um nome para o broker**, debaixo do domínio da AVX (por exemplo `mqtt.avxautomacao.com.br`), apontado para a VPS,
  com o certificado do Let's Encrypt **desse nome**. O Shelly confere o certificado pela lista de fábrica (`ca.pem`);
  `*` (sem conferir) nunca, porque qualquer um no caminho leria e mandaria nos aparelhos.
- **O broker** (o Mosquitto do Compose do teste, passo 2) com um usuário e uma senha por aparelho e só o que cada um
  precisa nos tópicos dele; sem usuário anônimo.
- **O Traefik nunca leva à 8123 nem à 8124** (seção 3).

**Plano A, pela 443 (o primeiro a tentar):** uma rota TCP do Traefik na 443 que o Dokploy já usa, só para o nome do
broker (`HostSNI` com o nome), com o TLS terminado no Traefik pelo mesmo resolvedor de certificados das outras rotas, e
o broker recebendo sem TLS dentro da rede, na 1883. Não abre porta nova nem cria ponto de entrada. **Depende de o
Shelly mandar o nome do servidor na ligação (o SNI)**, o que a documentação dele não diz. A conferência: o Jean aponta
um Shelly para `mqtt.<domínio>:443`, com o `ca.pem`; se ele liga (Settings › MQTT mostra "Connected"), o plano A fica.
Como o Compose do teste é isolado, o Traefik só chega à 1883 se **o serviço do broker, e só ele**, entrar na rede do
Traefik; o Home Assistant nunca entra nela (é o que mantém a regra acima).

**Plano B, numa porta só do broker (se o Shelly não mandar o SNI):** sem o nome na ligação, uma rota de qualquer nome
no Traefik entrega o **certificado padrão do Traefik**, e não o do broker, e o Shelly recusa (relatos da comunidade do
Traefik). Por isso, no plano B, **quem termina o TLS é o próprio broker:**

- a porta 8883 só para o broker, de preferência num ponto de entrada do Traefik só dela, com a rota de qualquer nome em
  modo de repasse (o Traefik não abre o TLS). Publicar a porta direto no serviço do broker também serve, mas o Docker
  escreve as próprias regras e passa por cima do firewall da VPS: aí o controle é só o que o Compose publica;
- o Mosquitto com o `listener 8883`, o certificado e a chave do nome do broker;
- o certificado renovado sozinho: ou o Traefik obtém o do nome (por uma rota HTTP desse nome) e um extrator copia para o
  broker, ou um cliente do Let's Encrypt próprio do broker, com o desafio pelo DNS (pede uma chave da API do DNS, que
  fica só no servidor); o broker recarrega o certificado novo.

**O que o Jean faz, em qualquer plano:** em cada Shelly, Settings › MQTT, com o nome e a porta do broker, o "SSL" com
o `ca.pem`, o usuário e a senha daquele aparelho (seção 1.1).

## Fontes

Consultadas em 05/12/2026 e, as do WebSocket de saída e do MQTT, de novo em 06/12/2026. Fato é o que a fonte diz; leitura é o que a sessão tira dela.

| O quê | O que diz | Tipo | Fonte |
| --- | --- | --- | --- |
| A integração Shelly do Home Assistant | Os Gen2 e mais novos falam pelo RPC com o aparelho; o WebSocket de saída é configurado no aparelho, com o endereço do Home Assistant | Fato | [home-assistant.io/integrations/shelly](https://www.home-assistant.io/integrations/shelly/) |
| O WebSocket de saída fora da rede da casa | Um usuário relata que, com o aparelho fora da rede, a integração continua chamando o endereço antigo dele | Relato | [Fórum do Home Assistant](https://community.home-assistant.io/t/shelly-outbound-websocket-connection/808446) |
| A integração Shelly, consultada de novo em 06/12/2026 | "Only battery-operated devices" podem precisar do WebSocket de saída; o Host é "the Hostname or IP address of your Shelly device" | Fato | [home-assistant.io/integrations/shelly](https://www.home-assistant.io/integrations/shelly/) |
| O Shelly comandado só pela ligação de saída | A proposta "Add remote WebSocket pairing to Shelly" (endereço público com HTTPS e uma credencial de pareamento) foi fechada sem entrar no Home Assistant, em outubro de 2026 | Fato | [home-assistant/core#183944](https://github.com/home-assistant/core/pull/183944) |
| O MQTT do Shelly com TLS | `ssl_ca`: `ca.pem` (os certificados de fábrica), `user_ca.pem` ou `*`; "default port for secure connection is 8883"; nada sobre o SNI | Fato | [API do Shelly, MQTT](https://shelly-api-docs.shelly.cloud/gen2/ComponentsAndServices/Mqtt) |
| O MQTT com TLS no Traefik sem o SNI | Sem o nome do servidor na ligação, a rota TCP precisa de `HostSNI(*)` num ponto de entrada só dela | Relato da comunidade | [Fórum do Traefik](https://community.traefik.io/t/mosquitto-mqtt-and-tls-without-client-hostsni/21912) |
| O certificado sem o SNI | Sem o nome na ligação, o Traefik entrega o certificado padrão dele, mesmo com o resolvedor de certificados na rota | Relato da comunidade | [Fórum do Traefik](https://community.traefik.io/t/traefik-serves-default-cert-for-hostsni-tls-over-tcp/19480), [outro](https://community.traefik.io/t/letsencrypt-with-tcp-router-and-non-sni-traffic/8107) |
| O TLS na rota TCP | O resolvedor obtém o certificado dos nomes do `HostSNI` ou do `tls.domains` | Fato | [Documentação do Traefik](https://doc.traefik.io/traefik/reference/routing-configuration/tcp/tls/) |
| O interruptor que vira luz | A opção "Mostrar como" de uma entidade de interruptor a mostra como luz, cortina e outros | Fato | [home-assistant.io/integrations/switch_as_x](https://www.home-assistant.io/integrations/switch_as_x/) |
| Aparelho MQTT pela tela | A integração MQTT do Home Assistant acrescenta um aparelho e as entidades dele pela tela (subentrada) | Fato | [home-assistant.io/integrations/mqtt](https://www.home-assistant.io/integrations/mqtt/) |
| O TLS de saída dos Shelly Gen2 e mais novos | Os certificados de fábrica (`ca.pem`), ou uma lista própria enviada ao aparelho | Fato | [Documentação da API do Shelly](https://shelly-api-docs.shelly.cloud/gen2/General/SSLsupportForOutboundConnections) |
| A descoberta dos Shelly pelo MQTT | Um script da comunidade anuncia os Gen2 a Gen4 ao Home Assistant pelo MQTT; a lista dele tem o 1PM Gen4 e o 2PM Gen4, e não o H&T Gen3 nem o Presence Gen4 | Fato (o projeto diz) | [ha-shellies-discovery-gen2](https://github.com/bieniu/ha-shellies-discovery-gen2) |
| O Home Assistant no Dokploy | O Dokploy tem um modelo pronto do Home Assistant, um Compose com a imagem estável | Fato | [Dokploy, modelo do Home Assistant](https://docs.dokploy.com/docs/templates/homeassistant) |
| Um broker MQTT no Dokploy | O modelo do EMQX pede um ponto de entrada a mais no Traefik para o MQTT com TLS na 8883 | Fato | [Dokploy, modelo do EMQX](https://docs.dokploy.com/docs/templates/emqx) |

## Questões abertas para o Jean

Nenhuma nova. A entrada do broker pela internet (seção 2, passo 3) não é questão: é um pedido ao orquestrador, porque
mexe no Traefik ou na VPS, de todos os projetos.
