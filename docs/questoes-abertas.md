# Questões abertas

O que falta o Jean decidir, juntado de todos os documentos. Cada documento também termina com as suas questões, no
lugar em que elas aparecem.

Como funciona:

- cada questão tem um número (`Q-NNN`), o documento de onde veio e uma sugestão;
- a sugestão é só um ponto de partida: o Jean pode responder "sim", "não" ou outra coisa;
- quando o Jean responde, a resposta vira uma decisão (`DEC-NNN` em [decisoes.md](decisoes.md)) e a questão sai
  daqui, no mesmo PR.

Próximo número livre: **Q-205**. As respondidas ficam na seção "Respondidas", no fim, e o número
nunca é reusado.

Entre parênteses, o documento de onde a questão veio.

## Em aberto

As Q-001 a Q-191, a Q-198, a Q-200 e a Q-202 estão respondidas (DEC-005 a DEC-077 e DEC-080 a DEC-184). Em aberto, as Q-192 a Q-197, da ficha
técnica (cada campo fica "Na proposta" no material até a resposta, e dependem da Q-201 e da peça na mão), com as respostas propostas (antes da DEC-181) na seção 4 da
[lista de compras](planos/lista-de-compras.md), e a Q-199, a Q-201, a Q-203 e a Q-204, da lista de compras:

- **Q-192** (material.md, da ficha técnica). O AVX-Touchpad: a caixa na parede, a profundidade dela e se pede o neutro no ponto. A ficha mostra "Na proposta" nos três. Sugestão: caixa 4 × 2 comum, com o neutro no ponto e a profundidade que o modelo escolhido na lista de compras (DEC-122) pedir; o interruptor de vidro de mercado costuma pedir o neutro.
- **Q-193** (material.md, da ficha técnica). O AVX-Socket: a caixa, a profundidade e o neutro (a corrente, de 10 A ou de 20 A, já está no site). Sugestão: a caixa 4 × 2 comum da tomada, com a profundidade do modelo escolhido na lista de compras (DEC-122).
- **Q-194** (material.md, da ficha técnica). O AVX-H&T e o AVX-MMWave: a alimentação (pilha ou fio) e, se for por fio, o ponto, a caixa e o neutro. Sugestão: o AVX-H&T a pilha, sem ponto na obra; o AVX-MMWave por fio, com um ponto no teto de cada ambiente que tiver presença, porque o radar fica ligado o tempo todo. Nota de 04/12/2026: os radares Wi-Fi locais pesquisados são de parede ou de móvel, por USB-C, e não de teto; com a escolha da Q-199, o ponto vira uma tomada perto do sensor (seção 2.3 da [lista de compras](planos/lista-de-compras.md)).
- **Q-195** (material.md, da ficha técnica). O AVX-IP: o ponto elétrico, a rede (cabo ou sem fio) e onde ele fica. Sugestão: uma tomada e um ponto de rede por cabo junto do equipamento de som de cada ambiente.
- **Q-196** (material.md, da ficha técnica). O AVX-Curtain: o ponto elétrico do motor, perto do trilho, e o que a obra deixa no forro ou na sanca. Sugestão: uma tomada (ou um ponto com o neutro) junto da ponta do trilho, no forro ou na sanca, em cada cortina motorizada.
- **Q-197** (material.md, da ficha técnica). O AVX-Pro-Server (a Central): o lugar na casa e o ponto de rede (a alimentação, uma tomada com um nobreak pequeno, já está nas DEC-006 e DEC-122). Sugestão: um armário técnico ventilado, junto do roteador, com um ponto de rede por cabo ao roteador e a tomada da Central e do nobreak ali mesmo.
- **Q-199** (lista-de-compras.md, da lista de compras da casa de teste). O modelo do AVX-Socket (o módulo que mede, DEC-184), do AVX-H&T, do AVX-MMWave e do AVX-Curtain (o módulo e o motor), pela regra do Wi-Fi local (DEC-181); o nobreak, o AVX-Touchpad e a tomada comum já foram escolhidos (DEC-182), e o WiiM Pro, do AVX-IP, já cumpre a regra. A pesquisa de 04/12/2026 está na seção 2 da lista. Sugestão: os quatro da Shelly, comprados na 4Tronics, que se diz distribuidora oficial (o Shelly 1PM Gen4 atrás da tomada comum de 10 A; o Shelly H&T Gen3 a pilha; o Shelly Presence Gen4; o Shelly 2PM Gen4 com um motor de trilho de 220 V de dois sentidos e fim de curso, de fabricante a confirmar), pedindo antes à loja o número da homologação da Anatel; e a casa de teste confere, em cada um, a primeira configuração sem a nuvem.
- **Q-201** (lista-de-compras.md, da lista de compras da casa de teste). O anúncio exato da linha de interruptores e de tomada que o Jean compra da China (DEC-182): o link ou o nome, para a caixa, a profundidade, o neutro e a corrente da ficha técnica (Q-192 e Q-193), e se a frente é de vidro, como o site promete. Sugestão: o Jean cola o link do anúncio; a sessão lê a página e a etiqueta da peça e propõe os números.
- **Q-203** (lista-de-compras.md, da lista de compras da casa de teste). A tomada de 20 A do AVX-Socket: nenhum módulo Wi-Fi local achado em 04/12/2026 corta 20 A dentro da caixa 4 × 2 (o Shelly 1PM Gen4 corta até 16 A). Sugestão: na tomada de 20 A, o AVX-Socket mede sem cortar, por um medidor no quadro (o Shelly PM Mini Gen3 só mede até 16 A, então não cobre os 20 A), e o liga e desliga, quando o aparelho pedir, fica com um contator no quadro.
- **Q-204** (lista-de-compras.md, da lista de compras da casa de teste). Os Shelly de quarta geração têm o Zigbee e o Bluetooth no mesmo chip do Wi-Fi, desligados no uso (o Bluetooth só na configuração), e vêm de fábrica no perfil Matter sobre Wi-Fi. Cabem na regra "sem rádio" da DEC-181? Sugestão: cabem, porque a casa fala só pelo Wi-Fi e não há gateway; a Central desliga o Bluetooth de cada um na configuração de fábrica.

As próximas
nascem no fluxograma (`docs/fluxo/`), nos planos (`docs/planos/`), no design (`docs/design/`) e no código (`app/`), no
fim de cada documento.

## Respondidas

Cada questão respondida fica aqui, com a decisão que a respondeu (`- Q-NNN → DEC-NNN`), para o número nunca ser
reusado.

- Q-001 → DEC-005
- Q-002 → DEC-005
- Q-003 → DEC-005
- Q-004 → DEC-005
- Q-005 → DEC-006
- Q-006 → DEC-006
- Q-007 → DEC-006
- Q-008 → DEC-006
- Q-009 → DEC-007
- Q-010 → DEC-008
- Q-011 → DEC-007
- Q-012 → DEC-008
- Q-013 → DEC-008
- Q-014 → DEC-008
- Q-015 → DEC-009
- Q-016 → DEC-009
- Q-017 → DEC-006
- Q-018 → DEC-009
- Q-019 → DEC-009
- Q-020 → DEC-010
- Q-021 → DEC-010
- Q-022 → DEC-010
- Q-023 → DEC-010
- Q-024 → DEC-011
- Q-025 → DEC-011
- Q-026 → DEC-011
- Q-027 → DEC-011
- Q-028 → DEC-011
- Q-029 → DEC-012
- Q-030 → DEC-012
- Q-031 → DEC-012
- Q-032 → DEC-012
- Q-033 → DEC-012
- Q-034 → DEC-009
- Q-035 → DEC-012
- Q-036 → DEC-013
- Q-037 → DEC-014
- Q-038 → DEC-015
- Q-039 → DEC-016
- Q-040 → DEC-017
- Q-041 → DEC-018
- Q-042 → DEC-019
- Q-043 → DEC-020
- Q-044 → DEC-021
- Q-045 → DEC-022
- Q-046 → DEC-024
- Q-047 → DEC-025
- Q-048 → DEC-025
- Q-049 → DEC-026
- Q-050 → DEC-024
- Q-051 → DEC-028
- Q-052 → DEC-029
- Q-053 → DEC-030
- Q-054 → DEC-027
- Q-055 → DEC-027
- Q-056 → DEC-031
- Q-057 → DEC-032
- Q-058 → DEC-033
- Q-059 → DEC-034
- Q-060 → DEC-035
- Q-061 → DEC-036
- Q-062 → DEC-037
- Q-063 → DEC-035
- Q-064 → DEC-038
- Q-065 → DEC-039
- Q-066 → DEC-040
- Q-067 → DEC-041
- Q-068 → DEC-034
- Q-069 → DEC-042
- Q-070 → DEC-043
- Q-071 → DEC-043
- Q-072 → DEC-044
- Q-073 → DEC-045
- Q-074 → DEC-046
- Q-075 → DEC-047
- Q-076 → DEC-048
- Q-077 → DEC-049
- Q-078 → DEC-050
- Q-079 → DEC-051
- Q-080 → DEC-052
- Q-081 → DEC-054
- Q-082 → DEC-055
- Q-083 → DEC-056
- Q-084 → DEC-057
- Q-085 → DEC-058
- Q-086 → DEC-059
- Q-087 → DEC-060
- Q-088 → DEC-061
- Q-089 → DEC-062
- Q-090 → DEC-063
- Q-091 → DEC-064
- Q-092 → DEC-063
- Q-093 → DEC-065
- Q-094 → DEC-066
- Q-095 → DEC-067
- Q-096 → DEC-068
- Q-097 → DEC-066
- Q-098 → DEC-069
- Q-099 → DEC-070
- Q-100 → DEC-071
- Q-101 → DEC-072
- Q-102 → DEC-073
- Q-103 → DEC-075
- Q-104 → DEC-076
- Q-105 → DEC-077
- Q-106 → DEC-080
- Q-107 → DEC-081
- Q-108 → DEC-082
- Q-109 → DEC-083
- Q-110 → DEC-084
- Q-111 → DEC-085
- Q-112 → DEC-086
- Q-113 → DEC-087
- Q-114 → DEC-088
- Q-115 → DEC-089
- Q-116 → DEC-090
- Q-117 → DEC-091
- Q-118 → DEC-092
- Q-119 → DEC-093
- Q-120 → DEC-094
- Q-121 → DEC-095
- Q-122 → DEC-096
- Q-123 → DEC-097
- Q-124 → DEC-098
- Q-125 → DEC-099
- Q-126 → DEC-100
- Q-127 → DEC-101
- Q-128 → DEC-102
- Q-129 → DEC-103
- Q-130 → DEC-104
- Q-131 → DEC-105
- Q-132 → DEC-107
- Q-133 → DEC-108
- Q-134 → DEC-109
- Q-135 → DEC-110
- Q-136 → DEC-111
- Q-137 → DEC-112
- Q-138 → DEC-113
- Q-139 → DEC-114
- Q-140 → DEC-115
- Q-141 → DEC-116
- Q-142 → DEC-117
- Q-143 → DEC-120
- Q-144 → DEC-121
- Q-145 → DEC-122
- Q-146 → DEC-123
- Q-147 → DEC-124
- Q-148 → DEC-125
- Q-149 → DEC-126
- Q-150 → DEC-127
- Q-151 → DEC-128
- Q-152 → DEC-129
- Q-153 → DEC-130
- Q-154 → DEC-131
- Q-155 → DEC-132
- Q-156 → DEC-133
- Q-157 → DEC-134
- Q-158 → DEC-135
- Q-159 → DEC-136
- Q-160 → DEC-137
- Q-161 → DEC-138
- Q-162 → DEC-139
- Q-163 → DEC-140
- Q-164 → DEC-141
- Q-165 → DEC-142
- Q-166 → DEC-143
- Q-167 → DEC-144
- Q-168 → DEC-145
- Q-169 → DEC-146
- Q-170 → DEC-147
- Q-171 → DEC-150
- Q-172 → DEC-151
- Q-173 → DEC-153
- Q-174 → DEC-154
- Q-175 → DEC-156
- Q-176 → DEC-157
- Q-177 → DEC-158
- Q-178 → DEC-165
- Q-179 → DEC-166
- Q-180 → DEC-167
- Q-181 → DEC-168
- Q-182 → DEC-169
- Q-183 → DEC-172
- Q-184 → DEC-172
- Q-185 → DEC-172
- Q-186 → DEC-174
- Q-187 → DEC-175
- Q-188 → DEC-176
- Q-189 → DEC-178
- Q-190 → DEC-180
- Q-191 → DEC-179
- Q-198 → DEC-181
- Q-200 → DEC-183
- Q-202 → DEC-184
