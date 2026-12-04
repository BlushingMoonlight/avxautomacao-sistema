# Plano: a lista de compras da casa de teste, um modelo por produto

A pesquisa dos modelos da casa de teste (DEC-122). Para cada produto do dicionário ([`dados.md`](../fluxo/dados.md)),
traz de 2 a 3 modelos, o preço no Brasil com o link e uma recomendação. Daqui saem também as respostas propostas às
Q-192 a Q-198, a ficha técnica do [`material.md`](../fluxo/material.md). Foi escrito em 04/12/2026, no horário de
Brasília, para o Jean escolher.

**Situação: o Jean escolheu em parte, em 04/12/2026, e mudou a regra.**

- **A regra nova (DEC-181):** os aparelhos falam com a Central pela rede Wi-Fi da casa, direto no Home Assistant e
  sem a nuvem (Tasmota, ESPHome ou eWeLink no modo LAN), **sem rádio e sem gateway**. Saem o rádio Zigbee e o
  "de preferência Zigbee e Matter" da DEC-006. Por isso, **as recomendações Zigbee da seção 2 ficaram sem efeito:** o
  rádio, o Topázio, a tomada da Nova Digital, o SNZB-02D, o Ekaza e o trilho Zemismart. Elas ficam abaixo como
  registro da pesquisa.
- **Escolhido (DEC-182):**
  - o nobreak **Intelbras SNB 600VA**;
  - o AVX-Touchpad: **o interruptor que o Jean já compra da China**, de 1 a 4 teclas, branco ou preto, com o eWeLink
    no modo LAN ou o Tasmota;
  - o AVX-Socket: **a peça de 1 ou 2 teclas mais a tomada, da mesma linha**, que **não mede a energia** (Q-202).
- **Ainda em aberto:**
  - o anúncio exato da linha (Q-201);
  - o AVX-H&T, o AVX-MMWave, o AVX-Curtain e o AVX-IP, pela regra nova (Q-199). O WiiM Pro, do AVX-IP, já cumpre a
    regra: Wi-Fi ou cabo, e controle pela rede local;
  - "ignora pets" no site (Q-200).

A ficha técnica do site troca o Zigbee pelo Wi-Fi, num PR do site (rede: "Wi-Fi da casa, sem gateway e sem a nuvem"). O
resto da ficha continua "Na proposta" até as respostas.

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
a tabela avisa. Nenhum dado de loja vai para a ficha técnica sem a conferência na peça comprada (seção 4).

## 2. Os modelos, produto por produto

### 2.1 A Central (AVX-Pro-Server)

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

### 2.2 O AVX-Touchpad (o interruptor de vidro, de 1 a 4 zonas)

| Modelo | Preço no Brasil (04/12/2026) | O que a fonte diz |
| --- | --- | --- |
| **Nova Digital Topázio Zigbee, 4 botões (TPZ-4), recomendado** | R$ 136,49 no [Mercado Livre](https://www.mercadolivre.com.br/interruptor-inteligente-zigbee-novadigital-4-teclas-botoes-full-switch-topazio-tuya-smart-life-alexa-google-110v-220v-bivolt-branco/p/MLB52873621); R$ 160,55 na [Amazon](https://www.amazon.com.br/Interruptor-Inteligente-NovaDigital-Top%C3%A1zio-Compat%C3%ADvel/dp/B0FJHKMFCB) | Tem página no [Zigbee2MQTT](https://www.zigbee2mqtt.io/devices/TPZ-4.html) ("Topazio smart switch 4 gangs"). As lojas dizem que pede o neutro e o hub Zigbee: no Home Assistant, o hub é o rádio da Central |
| Nova Digital ZTS touch, 4 botões | Sem preço na página da [BRB Eletrônicos](https://www.brbeletronicos.com.br/linha-zigbee/interruptor-novadigital-zigbee-touch-2-botoes-443) | A loja diz: "REQUER FIO NEUTRO", "72x118x38,75mm (padrão 4x2)", 100 a 240 V, 10 A, Zigbee 3.0. Não achei a página dele no Zigbee2MQTT |
| MOES ZS-US, de vidro, com neutro | US$ 22,99 no [fabricante](https://moeshouse.com/products/zigbee-smart-light-switch-touch-glass-panel-neutral-wire-required-us-standard); sem venda achada no Brasil | "requires a neutral wire"; 100 a 240 V; 10 A; Zigbee 3.0; o padrão americano, que não diz a caixa |

**Por que o Topázio:** é o único dos três que é vendido no Brasil e tem página no Zigbee2MQTT. A página é a prova de
que ele funciona pela Central, sem a nuvem. Falta a medida da profundidade, que a loja não dá, e falta confirmar que
a frente é de vidro, como o site promete ("vidro de cristal"): os anúncios dizem "full touch".

### 2.3 O AVX-Socket (a tomada que mede a energia, de 10 A ou de 20 A)

| Modelo | Preço no Brasil (04/12/2026) | O que a fonte diz |
| --- | --- | --- |
| **Nova Digital tomada Zigbee 20A com medidor de consumo, recomendado** | Cerca de R$ 138, segundo a [busca na Amazon](https://www.amazon.com.br/tomada-inteligente-20a-novadigital/s?k=tomada+inteligente+20a+novadigital) | A busca diz que é de embutir, 4 × 2, com medidor de consumo. O código do modelo e a página no Zigbee2MQTT não foram confirmados: a página da loja não abriu |
| Nova Digital NTS2-W, dupla de 10 A e de 20 A | Na [Amazon](https://www.amazon.com.br/Tomada-Inteligente-Zigbee-Nts2-w-Novadigital/dp/B0DX2HBW2P), sem preço lido (a página não abriu) | Zigbee 3.0, segundo a busca; não diz se mede a energia |
| Neo Avant tomada Zigbee 20A | R$ 139,90 no [fabricante](https://neoavant.com.br/products/tomada-inteligente-smart-zigbee-20a-110v-220v-bivolt-branco-cod-291990888-avant-neo) | 4 × 2, 122 × 72 × 42 mm, 100 a 240 V, 20 A. **Não mede a energia** ("não possuem função de medição"), então não serve como AVX-Socket |

**A recomendação é fraca:** nenhuma folha de dados de tomada Zigbee com medição abriu nesta pesquisa. Ela fica de
pé só se o modelo exato tiver a página no Zigbee2MQTT, e isso se confere antes da compra.

### 2.4 O AVX-H&T (temperatura e umidade)

| Modelo | Preço no Brasil (04/12/2026) | O que a fonte diz |
| --- | --- | --- |
| **SONOFF SNZB-02D, recomendado** | De R$ 116,85 a R$ 199,90 no [Mercado Livre](https://produto.mercadolivre.com.br/MLB-3367777126-sonoff-snzb-02d-zigbee-lcd-sensor-de-umidade-de-temperatura-_JM); US$ 15,90 no [fabricante](https://sonoff.tech/pt-br/products/sonoff-snzb-02d-zigbee-lcd-smart-temperature-humidity-sensor) | "Uses a CR2450 battery" e funciona no [Zigbee2MQTT](https://www.zigbee2mqtt.io/devices/SNZB-02D.html); tem tela |
| Aqara Temperature and Humidity Sensor | Sem preço achado no Brasil | A pilha CR2032 e a pressão do ar, segundo [análises](https://smart-wired.com/zigbee/best-zigbee-temperature-sensor/) |

### 2.5 O AVX-MMWave (o radar de presença)

| Modelo | Preço no Brasil (04/12/2026) | O que a fonte diz |
| --- | --- | --- |
| **Ekaza EKAC-T3018, de teto, recomendado** | R$ 179,00 na [Loja Geek Smart](https://www.lojageeksmart.com.br/sensor-de-movimento-e-presenca-humana-radar-mmwave-de-teto-zigbee-tuya-ekaza) | "Tensão de Entrada: AC100-240V"; "Modelo de Embutir", no teto; "D65-H35mm"; "Abertura para Instalação: (53-63mm)"; 24 GHz; Zigbee 3.0; "Homologado ANATEL". A página no Zigbee2MQTT não foi confirmada |
| Tuya ZY-M100, de teto (ZY-M100-L) | De R$ 150 a R$ 280 no [Mercado Livre](https://lista.mercadolivre.com.br/sensor-mmwave-zigbee) | Na [análise da SmartHomeScene](https://smarthomescene.com/reviews/tuya-zigbee-human-presence-sensor-zy-m100-review/): teto, "80-240VAC", "Ø61×39 mm", furo de 53 a 58 mm. Inteiro no Zigbee2MQTT e em parte no ZHA. Tem página no [Zigbee2MQTT](https://www.zigbee2mqtt.io/devices/ZY-M100-24GV2.html) |
| SONOFF SNZB-06P24 | US$ 24,90 no [fabricante](https://sonoff.tech/pt-br/products/sonoff-senseguard-presence-core-24ghz-zigbee-human-presence-sensor-snzb-06p24) | Tem página no [Zigbee2MQTT](https://www.zigbee2mqtt.io/devices/SNZB-06P24.html); a alimentação não apareceu |

**Por que o Ekaza:** é vendido no Brasil com a homologação da Anatel e fica embutido no teto, ligado na rede de 100 a
240 V. Tem o mesmo formato do ZY-M100, mas isso não prova que seja o mesmo aparelho. Se ele não aparecer no
Zigbee2MQTT, a escolha passa para o ZY-M100.

**Nenhum dos três diz que ignora os animais,** como o site promete ("ignora pets") (Q-200).

### 2.6 O AVX-IP (o áudio)

| Modelo | Preço no Brasil (04/12/2026) | O que a fonte diz |
| --- | --- | --- |
| **WiiM Pro, recomendado** | R$ 1.422,75 no [Magalu](https://www.magazineluiza.com.br/busca/wiim/), compra internacional | "Wi-Fi + Ethernet"; "a streamer, not an amplifier"; ligado ao adaptador de tomada ([fabricante](https://www.wiimhome.com/wiimpro/specs)). O Home Assistant o controla pela rede local, pela [integração LinkPlay](https://www.home-assistant.io/integrations/linkplay/) |
| WiiM Amp Pro | De R$ 2.869,99 na [Heinrich Audio](https://www.heinrichaudio.com.br/audio/smart-audio/amplificador-integrado-wiim-amp-pro-com-streaming-dac-integrado-e-hdmi-arc-space-gray) a R$ 4.200 | O mesmo, com amplificador para caixas passivas |
| WiiM Mini | Cerca de R$ 843 no [Magalu](https://www.magazineluiza.com.br/busca/WiiM%20Mini) | O menor; a fonte não diz se tem Ethernet |

**O AVX-IP não é Zigbee nem Matter:** o áudio anda pela rede da casa, e a DEC-006 fala "de preferência". O controle
continua local.

### 2.7 O AVX-Curtain (o motor de cortina no trilho)

| Modelo | Preço no Brasil (04/12/2026) | O que a fonte diz |
| --- | --- | --- |
| **Zemismart, trilho motorizado Zigbee, recomendado** | De R$ 1.999,99 a R$ 2.199,99 o trilho com o motor, conforme o tamanho, na [Amazon](https://www.amazon.com.br/Zemismart-Trilho-Cortina-Inteligente-El%C3%A9trico/dp/B0FH27GM91) (o código do anúncio é ZM87E-DT-TY-ZIGBEE, segundo a busca) | Um motor de trilho de código parecido, o [ZM79E-DT, tem página no Zigbee2MQTT](https://www.zigbee2mqtt.io/devices/ZM79E-DT.html), mas com o fabricante Tervix: **a relação com o anúncio não foi confirmada**. A alimentação também não foi confirmada numa folha de dados |
| Aqara Curtain Driver E1, versão trilho | Sem preço achado no Brasil; cerca de 90 € na Europa | "6000 mAh rechargeable battery" e USB-C opcional; trilho em U (fundo até 8 mm) ou em I (de 10 mm); até 12 kg; Zigbee 3.0; Home Assistant ([fabricante](https://www.aqara.com/en/product/curtain-driver-e1/)). Vai num trilho que já existe, "No tools are needed" |

**Por que o Zemismart:** o site fala em "trilhos motorizados", e a obra nova recebe o trilho já com o motor. A recomendação é fraca, como a da tomada: fica de pé só se o modelo exato tiver a página no Zigbee2MQTT, conferida antes da compra; se não tiver, a escolha passa para o Aqara, que diz o Home Assistant na página do fabricante. O Aqara
fica para a casa pronta com cortina num trilho que já existe, sem ponto na obra.

## 3. As respostas propostas às Q-192 a Q-198 (antes da DEC-181)

Esta seção valia para os modelos Zigbee da seção 2, que saíram pela DEC-181. Fica como registro: as respostas novas
saem dos modelos Wi-Fi, depois das Q-199 e Q-201.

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
fotografa a etiqueta e mede a peça, e o Jean confere. Só depois a ficha troca o "Na proposta" pelo número. A ficha
nunca recebe um número de anúncio de loja sem essa conferência.

## 4. Depois da escolha do Jean

1. **Neste repositório, num PR:** a pesquisa nova do AVX-H&T, do AVX-MMWave e do AVX-Curtain por Wi-Fi local, e uma
   tomada Wi-Fi local que meça a energia (Q-199, Q-202). Depois da escolha, uma DEC fecha a Q-199, e as Q-192 a Q-197
   se respondem com o anúncio da linha (Q-201) e com a peça na mão.
2. **No site, num PR:** a ficha técnica com os valores confirmados, e o PDF gerado de novo pela Action "Material de
   vendas".
3. **A compra:** o Jean compra a lista aprovada para a casa de teste. A sessão do Claude não compra nem cria conta em
   loja.

A DEC-122 também pede um sensor de fumaça, um de abertura e a fechadura. Eles não são produtos do dicionário e ficam
para a próxima parte da lista.

## Questões abertas para o Jean

**Q-199** (lista-de-compras.md). O modelo do AVX-H&T, do AVX-MMWave, do AVX-Curtain e do AVX-IP, agora pela regra do
Wi-Fi local (DEC-181). O nobreak, o AVX-Touchpad e a tomada já foram escolhidos (DEC-182).
Sugestão: a sessão pesquisa de 2 a 3 modelos de cada um por Wi-Fi local (Tasmota, ESPHome ou eWeLink no modo LAN),
num PR seguinte. O WiiM Pro, do AVX-IP, já cumpre a regra.

**Q-200** (lista-de-compras.md). O site diz que o AVX-MMWave "ignora pets", no catálogo e na página inicial ("Ignora seus pets."), e nenhum dos três radares
pesquisados promete isso. Do SNZB-06P24, a [SONOFF](https://sonoff.tech/en-us/products/sonoff-senseguard-presence-core-24ghz-zigbee-human-presence-sensor-snzb-06p24) diz o contrário: ele não filtra os animais. Mantém a frase no
site?
Sugestão: tirar "ignora pets" do site até a casa de teste mostrar como o radar escolhido se comporta com um animal.

**Q-201** (lista-de-compras.md). O anúncio exato da linha de interruptores e de tomada que o Jean compra da China
(DEC-182): o link ou o nome, para a caixa, a profundidade, o neutro e a corrente da ficha técnica (Q-192 e Q-193).
Diz também se a frente é de vidro, como o site promete ("vidro de cristal").
Sugestão: o Jean cola o link do anúncio; a sessão lê a página e a etiqueta da peça e propõe os números.

**Q-202** (lista-de-compras.md). A tomada da linha escolhida não mede a energia (DEC-182), e o site promete a
"Tomada inteligente 10A/20A com monitoramento"; o consumo medido pelas tomadas (`energia`, DEC-034) também depende
disso. O que fazer?
Sugestão: a sessão pesquisa uma tomada ou um módulo Wi-Fi local que meça (com o Tasmota ou o eWeLink no modo LAN) para
o AVX-Socket; até lá, o site tira "com monitoramento".
