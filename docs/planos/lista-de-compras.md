# Plano: a lista de compras da casa de teste, um modelo por família

A pesquisa dos modelos **da casa de teste** (DEC-122). Para cada família do dicionário ([`dados.md`](../fluxo/dados.md)),
traz de 2 a 3 modelos, o preço no Brasil com o link e uma recomendação. Foi escrito em 04/12/2026, no horário de
Brasília, para o Jean escolher.

**Isto é a casa de teste, não a ficha do produto** (DEC-193): cada nome AVX é uma família, e o modelo e o fornecedor
de cada peça são escolhidos em cada projeto, conforme o orçamento do cliente. Os modelos daqui são os que o Jean vai
comprar para a casa de teste; a ficha técnica do [`material.md`](../fluxo/material.md) diz só o que cada família faz
e o que a obra costuma pedir, em termos gerais.

**Situação: o Jean escolheu os modelos da casa de teste em 04/12/2026 (DEC-182, DEC-185 a DEC-187). A lista é um
registro, não uma etapa do projeto (DEC-196):** o Jean compra quando quiser testar em casa, e o teste dele não é código
nem etapa. A Central da seção 3.1 (o Raspberry) não entra no teste dele, que roda o Home Assistant num container no
projeto `avx` do Dokploy (DEC-197).

- **A regra nova (DEC-181):** os aparelhos falam com a Central pela rede Wi-Fi da casa, direto no Home Assistant e
  sem a nuvem (Tasmota, ESPHome ou eWeLink no modo LAN), **sem rádio e sem gateway**. Saem o rádio Zigbee e o
  "de preferência Zigbee e Matter" da DEC-006. Por isso, **as recomendações Zigbee da seção 3 ficaram sem efeito:** o
  rádio, o Topázio, a tomada da Nova Digital, o SNZB-02D, o Ekaza e o trilho Zemismart. Elas ficam abaixo como
  registro da pesquisa.
- **Escolhido (DEC-182):**
  - o nobreak **Intelbras SNB 600VA**;
  - o AVX-Touchpad: **o interruptor que o Jean já compra da China**, de 1 a 4 teclas, branco ou preto, com o eWeLink
    no modo LAN ou o Tasmota;
  - a peça de 1 ou 2 teclas mais a tomada, da mesma linha, como a tomada comum. Ela não mede a energia, e o
    AVX-Socket mede (DEC-184): a medição vem de um módulo Wi-Fi local atrás dela.
- **Respondido pelo Jean em 04/12/2026:** "ignora pets" fica no site, pelo teste dele (DEC-183); o nome e a promessa
  do site ficam, e a lista escolhe um modelo que meça (DEC-184).
- **Escolhido em 04/12/2026 (DEC-185 a DEC-188):** os quatro Shelly da seção 2: o **1PM Gen4** (AVX-Socket, atrás
  da tomada comum de 10 A), o **H&T Gen3** (AVX-H&T), o **Presence Gen4** (AVX-MMWave) e o **2PM Gen4** com um motor de
  trilho (AVX-Curtain). Na tomada de 20 A, o módulo que o Jean já tem (DEC-186). O rádio desligado no chip dos Gen4
  cabe na regra (DEC-187). A linha de interruptores e de tomadas vem direto do fornecedor na China, sem anúncio
  (DEC-188). O WiiM Pro, do AVX-IP, já cumpre a regra.
- **Respondido pelo Jean em 05/12/2026 (DEC-193):** as Q-192 a Q-197, a Q-205 e a Q-206 saem, porque a ficha não traz
  modelo nem medida: o módulo de 20 A do Jean e as medidas da linha são da casa de teste, conferidos na bancada.
- **Ainda em aberto:**
  - o motor de trilho: a sessão confirma com o fabricante (a Ambiente G3, a Udinese ou outro) um modelo de 220 V de
    dois sentidos, com fim de curso, antes da compra (seção 2.4).

A ficha técnica do site é por família desde a DEC-193 (o que faz e o que a obra costuma pedir; o modelo e as medidas
são definidos no projeto).

## 1. O que cada modelo precisa cumprir

| Regra | De onde vem |
| --- | --- |
| Funciona sem internet: o comando sai da Central, na casa, sem passar pela nuvem do fabricante | DEC-004 |
| Wi-Fi local, sem rádio e sem gateway (antes: Zigbee ou Matter, de preferência) | DEC-181 (antes, DEC-006) |
| Entra no Home Assistant da Central sem a nuvem: pelo Tasmota, pelo eWeLink no modo LAN ou por outra integração local (antes: uma página no Zigbee2MQTT) | DEC-121, DEC-181 |
| Vendido no Brasil, de preferência com nota fiscal e homologação da Anatel | A casa de teste é no Brasil |
| Segue o que o site diz de cada produto (o "Interruptor N Teclas" em vidro de cristal, a "Tomada inteligente 10A/20A com monitoramento", o radar que "ignora pets") | O catálogo do site |

**A Anatel:** só o Ekaza (na loja) e o anúncio da Orix para a placa dizem a homologação. O WiiM Pro aparece como compra internacional, e os outros não dizem: a casa de teste confere o selo na caixa de cada peça antes de ela entrar no catálogo.

**Os preços** foram vistos em 04/12/2026, nas páginas linkadas, e mudam todo dia: são para comparar, não para fechar.
**Os dados técnicos** vêm da página do fabricante quando ela abriu. Quando só a loja ou a página do Zigbee2MQTT diz,
a tabela avisa. Nenhum dado de loja vai para a ficha técnica sem a conferência na peça comprada (seção 5).

## 2. Os modelos por Wi-Fi local (DEC-181), produto por produto

A pesquisa nova, de 04/12/2026, depois da DEC-181. O nobreak e o AVX-Touchpad já foram escolhidos (DEC-182), e o
WiiM Pro, do AVX-IP, já cumpre a regra (seção 3.6). **Fato** tem fonte; **leitura** é a interpretação da sessão.

**O que vale para todos.**

- **Shelly.** A integração Shelly do Home Assistant é "Local Push": "Integration is communicating directly with the
  device; cloud connection is not needed" ([Home Assistant](https://www.home-assistant.io/integrations/shelly/)). Os
  modelos de terceira e quarta geração têm página própria e um ponto de acesso (no Gen4, segurar o botão por 5 s)
  ([1PM Gen4](https://kb.shelly.cloud/knowledge-base/shelly-1pm-gen4)). Leitura: por isso a primeira configuração pode
  ser feita sem app e sem a nuvem; o guia passo a passo não foi aberto, e a casa de teste confere na bancada, em cada
  peça.
- **O Gen4 tem Zigbee e Bluetooth no mesmo chip do Wi-Fi.** O Zigbee só liga se o botão for apertado 5 vezes, e o
  Bluetooth serve para a configuração (fabricante). Cabe na regra "sem rádio" (DEC-187).
- **Onde comprar:** a 4Tronics se diz "distribuidora oficial" da Shelly no Brasil e dá 12 meses de garantia
  ([4Tronics](https://loja.4tronics.com.br/produtos/shelly-ht-gen3/)). A IDMSHOP também vende, com nota e garantia
  nacional, a preços bem mais altos ([IDMSHOP](https://www.idmshop.com.br/marca/shelly.html)).
- **A Anatel:** nenhuma página de loja e nenhuma busca mostraram o número de homologação da Shelly. Não está
  confirmado: o Jean pede o número à loja antes da compra (DEC-185, seção 5).
- **Sonoff com o firmware de fábrica sai da regra:** o modo LAN precisa da conta eWeLink pelo menos uma vez, para
  pegar a chave do aparelho ("local mode can't work without ewelink credentials", [SonoffLAN](https://github.com/AlexxIT/SonoffLAN)).
  Só entra com o Tasmota gravado, abrindo a peça. Isso não vale para a linha do AVX-Touchpad, que o Jean já usa no
  modo LAN ou com o Tasmota (DEC-182).
- **Tuya sai da regra:** os aparelhos vão pela nuvem do app, e a integração local da comunidade precisa da chave tirada
  da nuvem. É o caso da Intelbras (Mibo e Izy), da Nova Digital Wi-Fi e da maioria dos motores de cortina Wi-Fi.

### 2.1 O AVX-Socket (a tomada que mede a energia, DEC-184)

**Fato:** nenhuma tomada de embutir 4 × 2 com Wi-Fi que meça a energia e funcione 100% local foi achada no Brasil.
As que existem vão pelo app: a [Intelbras ETS 2001](https://loja.intelbras.com.br/tomada-interruptor-inteligente-wifi-ets-2001-branco-intelbras/p)
e a [Nova Digital Wi-Fi 20 A](https://www.casasbahia.com.br/tomada-smart-de-embutir-wi-fi-20a-com-medidor-de-consumo-branco/p/1571500562).
Por isso, o AVX-Socket vira **a tomada comum da linha (DEC-182) mais um módulo Wi-Fi local que mede, atrás dela, na
caixa**.

| Modelo | Preço no Brasil (04/12/2026) | O que a fonte diz |
| --- | --- | --- |
| **Shelly 1PM Gen4, recomendado** | R$ 170,00 (R$ 161,50 no Pix), em estoque, na [4Tronics](https://loja.4tronics.com.br/produtos/shelly-1pm-gen4/) | Liga, desliga e mede até 16 A a 240 V; 37 × 42 × 16 mm; pede o neutro ("Neutral not needed: No") ([fabricante](https://kb.shelly.cloud/knowledge-base/shelly-1pm-gen4)) |
| Shelly PM Mini Gen3 | R$ 474,90 na [IDMSHOP](https://www.idmshop.com.br/marca/shelly.html) | **Só mede, sem relé** (a tomada fica sempre ligada), até 16 A; 29 × 34 × 16 mm; borne do neutro ([fabricante](https://kb.shelly.cloud/knowledge-base/shelly-pm-mini-gen3)) |
| Shelly 1PM Mini Gen4 | Não achado à venda no Brasil | Liga, desliga e mede até 8 A; 29 × 34 × 16 mm ([fabricante](https://kb.shelly.cloud/knowledge-base/shelly-1pm-mini-gen4)) |

**Por que o 1PM Gen4:** cobre a tomada de 10 A com folga, é vendido no Brasil pela distribuidora e usa a mesma
integração local dos outros três. Leitura: cabe atrás da tomada numa caixa 4 × 2 funda, mas apertado; a casa de teste
mede. **A tomada de 20 A não tem módulo** que corte 20 A dentro da caixa (o relé do 1PM é de 16 A): na de 20 A, vai o módulo que o Jean já tem (DEC-186, DEC-193).

### 2.2 O AVX-H&T (temperatura e umidade)

| Modelo | Preço no Brasil (04/12/2026) | O que a fonte diz |
| --- | --- | --- |
| **Shelly H&T Gen3, recomendado** | R$ 290,00 (R$ 275,50 no Pix) na [4Tronics](https://loja.4tronics.com.br/produtos/shelly-ht-gen3/); R$ 999,90 na IDMSHOP | 4 pilhas AA ("about 1 year") ou USB-C; na pilha, manda quando muda 0,5 °C ou 5 %, ou a cada 2 h; na USB, a cada 5 min ([fabricante](https://kb.shelly.cloud/knowledge-base/shelly-h-t-gen3)). Tem também página no [ESPHome](https://devices.esphome.io/devices/shelly-ht-gen3/) |
| Apollo TEMP-1 | US$ 24,99 mais o frete; só compra internacional, sem Anatel | ESPHome de fábrica; USB-C ou pilha recarregável, "up to 6 months" ([fabricante](https://apolloautomation.com/products/temp-1)) |
| Shelly Plus H&T (a geração anterior) | R$ 908,00 na IDMSHOP | Integração Shelly; a ficha não foi conferida |

**Por que o H&T Gen3:** vendido no Brasil, a pilha (sem ponto na obra) e na mesma integração. Fora da regra: o
Shelly BLU H&T (Bluetooth) e o Sonoff TH (precisa da nuvem para atualizar o sensor, segundo a SonoffLAN).

### 2.3 O AVX-MMWave (o radar de presença)

| Modelo | Preço no Brasil (04/12/2026) | O que a fonte diz |
| --- | --- | --- |
| **Shelly Presence Gen4, recomendado** | R$ 540,00 (R$ 513,00 no Pix), em estoque, na [4Tronics](https://loja.4tronics.com.br/produtos/shelly-presence-gen4/) | USB-C de 5 V e 1 A; na parede, no canto ou numa prateleira, a 2 m de altura (a página não fala de teto); 60 a 64 GHz, até 10 zonas. Sobre os animais: ajustar a sensibilidade "to avoid detecting small objects such as pets or robot vacuum cleaners" ([fabricante](https://kb.shelly.cloud/knowledge-base/shelly-presence-gen4)) |
| Apollo MSR-2 | US$ 57,99; só compra internacional | ESPHome de fábrica; USB-C; 24 GHz, um alvo; a FAQ não fala de animais ([fabricante](https://wiki.apolloautomation.com/products/msr2/faq/)) |
| Everything Presence Lite | £ 28,00 mais o frete; só compra internacional | ESPHome de fábrica; USB-C; 24 GHz, até 3 pessoas ([loja](https://shop.everythingsmart.io/products/everything-presence-lite)). A documentação, vista só pelo resultado da busca, diz que ele detecta os animais e sugere uma zona acima do chão |

**Por que o Presence Gen4:** o único dos três vendido no Brasil, na mesma integração. **Os animais (DEC-183):** o
site diz "ignora pets" pelo teste do Jean, e o fabricante fala em ajustar a sensibilidade. A casa de teste ajusta e
confere com um animal antes de o modelo ir a um cliente. **A obra muda:** os três são de parede ou de móvel, por
USB-C, e não de teto; o ponto do AVX-MMWave passa a ser uma tomada perto de onde ele fica (a sugestão da Q-194, de um
ponto no teto, mudou com a escolha da DEC-185).

### 2.4 O AVX-Curtain (o motor de cortina no trilho)

**Fato:** nenhum motor de trilho Wi-Fi vendido no Brasil que funcione local, sem a nuvem, foi achado. Os Wi-Fi comuns
são Tuya, e os Zemismart novos não aceitam mais o Tasmota ([blakadder](https://templates.blakadder.com/zemismart_ZM79E-DT.html)).
Por isso, o AVX-Curtain vira **um motor de trilho com fio mais um módulo Wi-Fi local de cortina**.

| Módulo | Preço no Brasil (04/12/2026) | O que a fonte diz |
| --- | --- | --- |
| **Shelly 2PM Gen4, recomendado** | R$ 230,00 (R$ 218,50 no Pix), em estoque, na [4Tronics](https://loja.4tronics.com.br/produtos/shelly-2pm-gen4/) | Modo cortina, com calibração e detecção de obstáculo; 10 A por canal; 37 × 42 × 16 mm; borne do neutro. "It is recommended to use only motors with electronic or mechanical limit switches" ([fabricante](https://kb.shelly.cloud/knowledge-base/shelly-2pm-gen4)) |
| Shelly 2PM Gen3 | Cerca de R$ 480 no Mercado Livre, só pelo resultado da busca (a página não abriu); R$ 874,00 na IDMSHOP | O mesmo, da geração anterior ([fabricante](https://kb.shelly.cloud/knowledge-base/shelly-2pm-gen3)) |
| Sonoff DUALR3 | Cerca de R$ 157 na Pichau, só pelo resultado da busca (a página não abriu) | "Modo Motor" para cortina; o firmware de fábrica pede a conta eWeLink, e o Tasmota se grava abrindo a peça ([blakadder](https://templates.blakadder.com/sonoff_DUALR3.html)) |

**Os motores vendidos no Brasil, sem preço nas páginas:** o da [Ambiente G3](https://www.aecweb.com.br/produto/cortina-motorizada-com-trilho-reto-ou-curvo/41555)
(bivolt, fim de curso eletrônico, entrada de "contato seco") e o [Udinese UDM06R](https://www.udinese.com.br/pt/todos-produtos-2/motor-de-cortina)
(bivolt, memoriza o fim de curso; a ligação não aparece na página).

**Por que o 2PM Gen4:** manda 220 V para abrir ou para fechar, então serve para um motor de **220 V de dois sentidos,
com fim de curso próprio**. Um motor de contato seco, como o da G3, pede outro módulo. Antes da compra, a sessão
confirma com o fabricante um modelo com os fios de abrir e de fechar em 220 V. **A obra deixa:** um ponto de 220 V
com o neutro e o terra perto da ponta do trilho, e lugar para o módulo numa caixa 4 × 2 ali perto ou no forro, com
acesso para manutenção.

### 2.5 O resumo

| Produto | Recomendado | Preço no Brasil (04/12/2026) |
| --- | --- | --- |
| AVX-Socket | Shelly 1PM Gen4, atrás da tomada comum de 10 A da linha do Jean | R$ 170,00 (4Tronics) |
| AVX-H&T | Shelly H&T Gen3, a pilha | R$ 290,00 (4Tronics) |
| AVX-MMWave | Shelly Presence Gen4 | R$ 540,00 (4Tronics) |
| AVX-Curtain | Shelly 2PM Gen4 mais um motor de trilho de 220 V de dois sentidos, com fim de curso | R$ 230,00 o módulo (4Tronics); o motor, a confirmar |

Os nomes do cliente e do arquiteto continuam os do dicionário (DEC-184): o modelo por trás pode mudar, o nome e a
promessa do site, não.

## 3. A primeira pesquisa, por Zigbee (sem efeito pela DEC-181, fica como registro)

### 3.1 A Central (AVX-Pro-Server)

A placa já está decidida (Raspberry Pi 5 de 8 GB, SSD, fonte oficial e nobreak pequeno, DEC-006 e DEC-122). Aqui
entravam o rádio Zigbee, que saiu pela DEC-181, e o nobreak, escolhido pela DEC-182 (o Intelbras SNB 600VA). A tabela
fica como registro da pesquisa.

| Peça | Modelo | Preço no Brasil (04/12/2026) | O que a fonte diz |
| --- | --- | --- | --- |
| Placa | Raspberry Pi 5 de 8 GB | R$ 2.632,90 na [RoboCore](https://www.robocore.net/raspberry-pi), que se diz distribuidora oficial; R$ 2.159,90 na [Orix](https://www.orix.tec.br/raspberry-pi-5-model-b-8gb-anatel) | Decidida (DEC-006) |
| Fonte | Raspberry Pi 27W USB-C | Sem preço achado no Brasil | Entrada de 100 a 240 V; saída de 5,1 V e 5 A ([fabricante](https://www.raspberrypi.com/products/27w-power-supply/)) |
| SSD | Raspberry Pi SSD Kit 256 GB (o M.2 HAT+ com o SSD) | Sem preço achado no Brasil | 256 GB ou 512 GB; segue o padrão HAT+; de 0 a 50 °C ([fabricante](https://www.raspberrypi.com/products/ssd-kit/)) |
| **Rádio Zigbee, recomendado** | **SMLIGHT SLZB-06M** | R$ 568,95 na [Amazon](https://www.amazon.com.br/SMLIGHT-SLZB-06M-Coordenador-Universal-Zigbee2MQTT/dp/B0D6KG93F1); US$ 49,99 no [fabricante](https://smartlight.me/smart-home-devices/zigbee-devices/slzb-06m-zigbee-adapter) | Coordenador Zigbee por rede (Ethernet com PoE) ou USB-C; funciona com o Zigbee2MQTT e o ZHA (fabricante) |
| Rádio Zigbee | SMLIGHT SLZB-06 | R$ 491,17 no [Mercado Livre](https://produto.mercadolivre.com.br/MLB-5764430014-smlight-slzb-06-zigbee-30-sem-poe-ethernet-usb-e-wi-fi-_JM) | A versão anterior, com outro chip |
| Rádio Zigbee | SONOFF ZBDongle-P | Sem preço atual achado no Brasil | Pendurado no USB da Central |
| **Nobreak, recomendado** | **Ragtech Easy Pro 600VA** | R$ 607,25, o menor no [Buscapé](https://www.buscape.com.br/no-break/no-break-easy-pro-600va-trivolt-ragtech) | Trivolt, onda senoidal pura (Buscapé) |
| Nobreak | Intelbras SNB 600VA | R$ 749,90 na [Pichau](https://www.pichau.com.br/nobreak-senoidal-intelbras-snb-600-600va-300w-bivolt-snb-600va-bi) | Bivolt, senoidal (loja) |
| Nobreak | SMS Lite 600VA | R$ 549,00 no [Magalu](https://www.magazineluiza.com.br/busca/nobreak+senoidal) | A forma de onda não aparece |

**Por que o SLZB-06M:** pela rede, o rádio pode ficar longe da Central, no melhor lugar da casa para o sinal Zigbee.
Ele funciona com o Zigbee2MQTT e com o ZHA, segundo o fabricante, que diz que o suporte do chip dele (EFR32MG21) no Zigbee2MQTT é "experimental": a casa de teste confere.

**A caixa com ventilação** da DEC-006 ainda não tem modelo: o SSD Kit não traz caixa (o fabricante lista o HAT+, o SSD, o espaçador e os parafusos), e a placa vem sem ela. Fica para a próxima parte da lista, com os sensores de fumaça e de abertura.

### 3.2 O AVX-Touchpad (o interruptor de vidro, de 1 a 4 zonas)

| Modelo | Preço no Brasil (04/12/2026) | O que a fonte diz |
| --- | --- | --- |
| **Nova Digital Topázio Zigbee, 4 botões (TPZ-4), recomendado** | R$ 136,49 no [Mercado Livre](https://www.mercadolivre.com.br/interruptor-inteligente-zigbee-novadigital-4-teclas-botoes-full-switch-topazio-tuya-smart-life-alexa-google-110v-220v-bivolt-branco/p/MLB52873621); R$ 160,55 na [Amazon](https://www.amazon.com.br/Interruptor-Inteligente-NovaDigital-Top%C3%A1zio-Compat%C3%ADvel/dp/B0FJHKMFCB) | Tem página no [Zigbee2MQTT](https://www.zigbee2mqtt.io/devices/TPZ-4.html) ("Topazio smart switch 4 gangs"). As lojas dizem que pede o neutro e o hub Zigbee: no Home Assistant, o hub é o rádio da Central |
| Nova Digital ZTS touch, 4 botões | Sem preço na página da [BRB Eletrônicos](https://www.brbeletronicos.com.br/linha-zigbee/interruptor-novadigital-zigbee-touch-2-botoes-443) | A loja diz: "REQUER FIO NEUTRO", "72x118x38,75mm (padrão 4x2)", 100 a 240 V, 10 A, Zigbee 3.0. Não achei a página dele no Zigbee2MQTT |
| MOES ZS-US, de vidro, com neutro | US$ 22,99 no [fabricante](https://moeshouse.com/products/zigbee-smart-light-switch-touch-glass-panel-neutral-wire-required-us-standard); sem venda achada no Brasil | "requires a neutral wire"; 100 a 240 V; 10 A; Zigbee 3.0; o padrão americano, que não diz a caixa |

**Por que o Topázio:** é o único dos três que é vendido no Brasil e tem página no Zigbee2MQTT. A página é a prova de
que ele funciona pela Central, sem a nuvem. Falta a medida da profundidade, que a loja não dá, e falta confirmar que
a frente é de vidro, como o site promete ("vidro de cristal"): os anúncios dizem "full touch".

### 3.3 O AVX-Socket (a tomada que mede a energia, de 10 A ou de 20 A)

| Modelo | Preço no Brasil (04/12/2026) | O que a fonte diz |
| --- | --- | --- |
| **Nova Digital tomada Zigbee 20A com medidor de consumo, recomendado** | Cerca de R$ 138, segundo a [busca na Amazon](https://www.amazon.com.br/tomada-inteligente-20a-novadigital/s?k=tomada+inteligente+20a+novadigital) | A busca diz que é de embutir, 4 × 2, com medidor de consumo. O código do modelo e a página no Zigbee2MQTT não foram confirmados: a página da loja não abriu |
| Nova Digital NTS2-W, dupla de 10 A e de 20 A | Na [Amazon](https://www.amazon.com.br/Tomada-Inteligente-Zigbee-Nts2-w-Novadigital/dp/B0DX2HBW2P), sem preço lido (a página não abriu) | Zigbee 3.0, segundo a busca; não diz se mede a energia |
| Neo Avant tomada Zigbee 20A | R$ 139,90 no [fabricante](https://neoavant.com.br/products/tomada-inteligente-smart-zigbee-20a-110v-220v-bivolt-branco-cod-291990888-avant-neo) | 4 × 2, 122 × 72 × 42 mm, 100 a 240 V, 20 A. **Não mede a energia** ("não possuem função de medição"), então não serve como AVX-Socket |

**A recomendação é fraca:** nenhuma folha de dados de tomada Zigbee com medição abriu nesta pesquisa. Ela fica de
pé só se o modelo exato tiver a página no Zigbee2MQTT, e isso se confere antes da compra.

### 3.4 O AVX-H&T (temperatura e umidade)

| Modelo | Preço no Brasil (04/12/2026) | O que a fonte diz |
| --- | --- | --- |
| **SONOFF SNZB-02D, recomendado** | De R$ 116,85 a R$ 199,90 no [Mercado Livre](https://produto.mercadolivre.com.br/MLB-3367777126-sonoff-snzb-02d-zigbee-lcd-sensor-de-umidade-de-temperatura-_JM); US$ 15,90 no [fabricante](https://sonoff.tech/pt-br/products/sonoff-snzb-02d-zigbee-lcd-smart-temperature-humidity-sensor) | "Uses a CR2450 battery" e funciona no [Zigbee2MQTT](https://www.zigbee2mqtt.io/devices/SNZB-02D.html); tem tela |
| Aqara Temperature and Humidity Sensor | Sem preço achado no Brasil | A pilha CR2032 e a pressão do ar, segundo [análises](https://smart-wired.com/zigbee/best-zigbee-temperature-sensor/) |

### 3.5 O AVX-MMWave (o radar de presença)

| Modelo | Preço no Brasil (04/12/2026) | O que a fonte diz |
| --- | --- | --- |
| **Ekaza EKAC-T3018, de teto, recomendado** | R$ 179,00 na [Loja Geek Smart](https://www.lojageeksmart.com.br/sensor-de-movimento-e-presenca-humana-radar-mmwave-de-teto-zigbee-tuya-ekaza) | "Tensão de Entrada: AC100-240V"; "Modelo de Embutir", no teto; "D65-H35mm"; "Abertura para Instalação: (53-63mm)"; 24 GHz; Zigbee 3.0; "Homologado ANATEL". A página no Zigbee2MQTT não foi confirmada |
| Tuya ZY-M100, de teto (ZY-M100-L) | De R$ 150 a R$ 280 no [Mercado Livre](https://lista.mercadolivre.com.br/sensor-mmwave-zigbee) | Na [análise da SmartHomeScene](https://smarthomescene.com/reviews/tuya-zigbee-human-presence-sensor-zy-m100-review/): teto, "80-240VAC", "Ø61×39 mm", furo de 53 a 58 mm. Inteiro no Zigbee2MQTT e em parte no ZHA. Tem página no [Zigbee2MQTT](https://www.zigbee2mqtt.io/devices/ZY-M100-24GV2.html) |
| SONOFF SNZB-06P24 | US$ 24,90 no [fabricante](https://sonoff.tech/pt-br/products/sonoff-senseguard-presence-core-24ghz-zigbee-human-presence-sensor-snzb-06p24) | Tem página no [Zigbee2MQTT](https://www.zigbee2mqtt.io/devices/SNZB-06P24.html); a alimentação não apareceu |

**Por que o Ekaza:** é vendido no Brasil com a homologação da Anatel e fica embutido no teto, ligado na rede de 100 a
240 V. Tem o mesmo formato do ZY-M100, mas isso não prova que seja o mesmo aparelho. Se ele não aparecer no
Zigbee2MQTT, a escolha passa para o ZY-M100.

**Nenhum dos três diz que ignora os animais,** como o site promete ("ignora pets"): a frase fica pelo teste do Jean (DEC-183).

### 3.6 O AVX-IP (o áudio)

| Modelo | Preço no Brasil (04/12/2026) | O que a fonte diz |
| --- | --- | --- |
| **WiiM Pro, recomendado** | R$ 1.422,75 no [Magalu](https://www.magazineluiza.com.br/busca/wiim/), compra internacional | "Wi-Fi + Ethernet"; "a streamer, not an amplifier"; ligado ao adaptador de tomada ([fabricante](https://www.wiimhome.com/wiimpro/specs)). O Home Assistant o controla pela rede local, pela [integração LinkPlay](https://www.home-assistant.io/integrations/linkplay/) |
| WiiM Amp Pro | De R$ 2.869,99 na [Heinrich Audio](https://www.heinrichaudio.com.br/audio/smart-audio/amplificador-integrado-wiim-amp-pro-com-streaming-dac-integrado-e-hdmi-arc-space-gray) a R$ 4.200 | O mesmo, com amplificador para caixas passivas |
| WiiM Mini | Cerca de R$ 843 no [Magalu](https://www.magazineluiza.com.br/busca/WiiM%20Mini) | O menor; a fonte não diz se tem Ethernet |

**O AVX-IP não é Zigbee nem Matter:** o áudio anda pela rede da casa, e a DEC-006 fala "de preferência". O controle
continua local.

### 3.7 O AVX-Curtain (o motor de cortina no trilho)

| Modelo | Preço no Brasil (04/12/2026) | O que a fonte diz |
| --- | --- | --- |
| **Zemismart, trilho motorizado Zigbee, recomendado** | De R$ 1.999,99 a R$ 2.199,99 o trilho com o motor, conforme o tamanho, na [Amazon](https://www.amazon.com.br/Zemismart-Trilho-Cortina-Inteligente-El%C3%A9trico/dp/B0FH27GM91) (o código do anúncio é ZM87E-DT-TY-ZIGBEE, segundo a busca) | Um motor de trilho de código parecido, o [ZM79E-DT, tem página no Zigbee2MQTT](https://www.zigbee2mqtt.io/devices/ZM79E-DT.html), mas com o fabricante Tervix: **a relação com o anúncio não foi confirmada**. A alimentação também não foi confirmada numa folha de dados |
| Aqara Curtain Driver E1, versão trilho | Sem preço achado no Brasil; cerca de 90 € na Europa | "6000 mAh rechargeable battery" e USB-C opcional; trilho em U (fundo até 8 mm) ou em I (de 10 mm); até 12 kg; Zigbee 3.0; Home Assistant ([fabricante](https://www.aqara.com/en/product/curtain-driver-e1/)). Vai num trilho que já existe, "No tools are needed" |

**Por que o Zemismart:** o site fala em "trilhos motorizados", e a obra nova recebe o trilho já com o motor. A recomendação é fraca, como a da tomada: fica de pé só se o modelo exato tiver a página no Zigbee2MQTT, conferida antes da compra; se não tiver, a escolha passa para o Aqara, que diz o Home Assistant na página do fabricante. O Aqara
fica para a casa pronta com cortina num trilho que já existe, sem ponto na obra.

## 4. As respostas propostas às Q-192 a Q-197 (sem efeito pela DEC-193, fica como registro)

As Q-192 a Q-197 foram respondidas pela DEC-193: a ficha não traz modelo nem medida. As tabelas abaixo ficam como
registro do que os modelos da casa de teste pedem da obra, para a bancada conferir.

### 4.1 Com os modelos escolhidos (DEC-185 a DEC-188)

O registro do que os modelos escolhidos para a casa de teste pedem da obra, para a bancada conferir. As questões
foram respondidas pela DEC-193 (a ficha é por família, sem modelo nem medida); a coluna "Continua 'Na proposta'" é de
antes dela.

| Questão | Produto | A resposta proposta | A fonte | Continua "Na proposta" |
| --- | --- | --- | --- | --- |
| Q-192 | AVX-Touchpad (a linha do fornecedor, DEC-182) | Nada ainda | | A caixa, a profundidade, o neutro e a frente de vidro, até a Q-206 |
| Q-193 | AVX-Socket de 10 A (a tomada da linha mais o Shelly 1PM Gen4) | Caixa 4 × 2 funda, com o neutro: o 1PM Gen4 tem 37 × 42 × 16 mm e pede o neutro | O fabricante do módulo | A profundidade exata, até medir com a tomada da linha (Q-206) |
| Q-193 | AVX-Socket de 20 A (o módulo do Jean, DEC-186) | Nada ainda | | Tudo, até a Q-205 |
| Q-194 | AVX-H&T (Shelly H&T Gen3) | 4 pilhas AA ou USB-C: nenhum ponto na obra | O fabricante | Nada |
| Q-194 | AVX-MMWave (Shelly Presence Gen4) | USB-C de 5 V e 1 A, na parede ou num móvel a cerca de 2 m: uma tomada perto de onde ele fica | O fabricante | Onde fica em cada ambiente, que sai do projeto |
| Q-195 | AVX-IP (WiiM Pro) | Uma tomada para o adaptador e a rede por Wi-Fi ou por cabo | O fabricante | Onde fica, que depende do som de cada ambiente |
| Q-196 | AVX-Curtain (Shelly 2PM Gen4 mais o motor) | Um ponto de 220 V com o neutro e o terra junto da ponta do trilho; o 2PM Gen4 (37 × 42 × 16 mm, com o neutro) numa caixa 4 × 2 perto ou no forro, com acesso | O fabricante do módulo | O que o motor pede, até a sessão confirmar o modelo (seção 2.4) |
| Q-197 | A Central | A placa na tomada, pela fonte de 100 a 240 V, com o nobreak; sem rádio (DEC-181) | Os fabricantes | O lugar na casa e o ponto de rede |

### 4.2 O registro, antes da DEC-181

Esta tabela valia para os modelos Zigbee da seção 3, que saíram pela DEC-181. Fica como registro.

Tiradas dos modelos recomendados. **Nada aqui é decidido.** O que nenhuma fonte diz continua "Na proposta".

| Questão | Produto | A resposta proposta | A fonte | Continua "Na proposta" |
| --- | --- | --- | --- | --- |
| Q-192 | AVX-Touchpad (Topázio) | Caixa 4 × 2; o neutro no ponto | As lojas, não o fabricante | A profundidade, até medir a peça |
| Q-193 | AVX-Socket (Nova Digital 20A com medição) | Caixa 4 × 2 | A busca, não o fabricante | A profundidade e o neutro, até a folha de dados do modelo exato |
| Q-194 | AVX-H&T (SNZB-02D) | A pilha CR2450: nenhum ponto na obra | A página do Zigbee2MQTT (a do fabricante não abriu) | Nada |
| Q-194 | AVX-MMWave (Ekaza) | Embutido no forro, num furo de 53 a 63 mm, com 35 mm de altura, ligado em 100 a 240 V | A loja (a ficha técnica dela) | O neutro, que a página não diz |
| Q-195 | AVX-IP (WiiM Pro) | Uma tomada para o adaptador e a rede por Wi-Fi ou por cabo | O fabricante (que não dá os dados do adaptador) | Onde fica, que depende do som de cada ambiente |
| Q-196 | AVX-Curtain (Zemismart) | O trilho chega com o motor | A Amazon (loja) | O ponto elétrico, até a folha de dados do modelo exato |
| Q-197 | A Central | O rádio Zigbee por cabo de rede ou por USB-C; a placa na tomada, pela fonte de 100 a 240 V, com o nobreak | Os fabricantes | O lugar na casa |
| Q-198 | A rede | Zigbee 3.0 no MMWave (a loja); Zigbee no Touchpad e no Curtain (o Zigbee2MQTT e a loja) e no H&T (o Zigbee2MQTT); Wi-Fi ou cabo no AVX-IP (o fabricante); nenhum Matter na casa de teste | Como entre parênteses | O AVX-Socket, até o modelo exato ser confirmado |

**Quase tudo o que falta se resolve com a peça na mão:** a casa de teste compra uma de cada, a sessão do Claude
fotografa a etiqueta e mede a peça, e o Jean confere. As medidas ficam nas notas da casa de teste, nunca na ficha do
produto (DEC-193), e nenhuma nota recebe um número de anúncio de loja sem essa conferência.

## 5. Quando o Jean quiser comprar

A escolha saiu em 04/12/2026 (DEC-185 a DEC-188). Nada daqui é etapa do projeto (DEC-196); quando o Jean quiser:

1. **Antes de comprar:** pedir à 4Tronics o número de homologação da Anatel de cada um dos quatro
   Shelly (o 1PM Gen4, o H&T Gen3, o Presence Gen4 e o 2PM Gen4) e conferir no site da Anatel (DEC-185).
2. **A compra:** o Jean compra os quatro Shelly, o motor de trilho confirmado pela sessão e as peças da linha do
   fornecedor. A sessão do Claude não compra nem cria conta em loja.
3. **No uso:** o que o Jean notar (um aparelho que pede a nuvem na primeira configuração, DEC-181; o AVX-MMWave com um
   animal, DEC-183) vira PR. As medidas de cada peça, se ele mandar, ficam nas notas dele, não na ficha do produto
   (DEC-193).

A DEC-122 também pede um sensor de fumaça, um de abertura e a fechadura. Eles não são produtos do dicionário e ficam
para a próxima parte da lista.

## Questões abertas para o Jean

Nenhuma. As Q-199 a Q-204 foram respondidas pelas DEC-183 a DEC-188, e as Q-205 e Q-206, pela DEC-193.
