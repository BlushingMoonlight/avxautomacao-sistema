# Questões abertas

O que falta o Jean decidir, juntado de todos os documentos. Cada documento também termina com as suas questões, no
lugar em que elas aparecem.

Como funciona:

- cada questão tem um número (`Q-NNN`), o documento de onde veio e uma sugestão;
- a sugestão é só um ponto de partida: o Jean pode responder "sim", "não" ou outra coisa;
- quando o Jean responde, a resposta vira uma decisão (`DEC-NNN` em [decisoes.md](decisoes.md)) e a questão sai
  daqui, no mesmo PR.

Próximo número livre: **Q-171**. As respondidas ficam na seção "Respondidas", no fim, e o número
nunca é reusado.

Entre parênteses, o documento de onde a questão veio.

## Em aberto

As Q-001 a Q-164 estão respondidas (DEC-005 a DEC-077 e DEC-080 a DEC-141). As próximas nascem no fluxograma
(`docs/fluxo/`), nos planos (`docs/planos/`) e no design (`docs/design/`), no fim de cada documento.

- **Q-165** (design/pesquisa) O App AVX segue o visual do sistema do celular (o vidro da Apple, as cores dinâmicas do Google) ou tem
  visual próprio?
  *Sugestão:* visual próprio, pelo padrão de marca da AVX. Do celular, só o que não muda com a moda: as bordas seguras,
  o claro ou o escuro do aparelho e o pedido de menos movimento. Assim o app não fica com cara de cópia nem atrasado a
  cada mudança da Apple ou do Google.
- **Q-166** (design/pesquisa) Claro e escuro: o que cada superfície tem?
  *Sugestão:*
  - o site novo, só o escuro da marca, como hoje;
  - o App AVX, os dois, seguindo o celular, com o claro feito do `--paper` e do `--bone` da paleta, sem cor nova;
  - o painel técnico, os dois, começando no claro, que lê melhor o texto pequeno.
- **Q-167** (design/pesquisa) O gêmeo 3D num celular fraco.
  *Sugestão:* uma casa simples, sem sombra, com o estado dos aparelhos marcado. Quando o celular for fraco ou pedir
  menos movimento, o gêmeo abre como a planta vista de cima, com os mesmos toques. O teste fica num celular Android de
  entrada, antes da prancheta do gêmeo ser aprovada.

- **Q-168** (fluxo/arquitetura) Como o App AVX acha a Central dentro de casa, com e sem internet?
  O nome da Central (`<código>.casa.avxautomacao.com.br`) precisa levar ao endereço dela na rede da casa. Há dois
  jeitos, e os dois têm um porém:
  - **(a) um registro público** com o endereço da Central na rede da casa, escrito pelo servidor quando a Central avisa
    que o endereço mudou. Porém: muitos roteadores (alguns de operadora, entre outros) bloqueiam resposta pública com
    endereço de rede de casa (a proteção contra "DNS rebinding"), e o endereço de rede da casa fica público (diz pouco,
    mas fica). Sem internet, o nome não se resolve, e é preciso também o (b);
  - **(b) só a Central responde os nomes da casa:** o roteador manda todas as perguntas de nomes à Central, que responde
    o nome dela e repassa as outras para fora. Porém: se a Central parar, a casa fica sem internet no celular até o
    roteador voltar a perguntar a outro (um segundo servidor de nomes não serve de reserva: o celular escolhe entre os
    dois como quiser); e muitos roteadores de operadora não deixam trocar o servidor de nomes.
  *Sugestão:* (a) e (b) juntos, onde o roteador deixar: o registro público para o dia a dia e a Central respondendo o
  próprio nome; onde o roteador não deixar trocar, só o (a), e sem internet a casa segue pelos keypads, pela voz local e
  pelas regras. O instalador confere o roteador na montagem (DEC-116). Antes da prancheta, um teste num iPhone e num
  Android de verdade, porque o navegador pode pedir à pessoa a permissão de acessar a rede local.
- **Q-169** (fluxo/arquitetura) Aprova a proposta da chave do mordomo em cada Central (no
  [arquitetura.md](fluxo/arquitetura.md), "A chave do mordomo em cada Central")?
  *Sugestão:* sim: um projeto só do mordomo na OpenAI, uma chave por Central criada e apagada pelo n8n, a mensalidade
  apagando a chave na OpenAI quando para e criando outra quando volta.

- **Q-170** (fluxo/arquitetura) Como a Central calcula o resumo dos números com a mesma chave do n8n (DEC-091, DEC-140)?
  *Sugestão:* o servidor manda a chave do resumo a cada Central pelo túnel, e ela fica só na integração da AVX, como a
  do mordomo; a chave é a mesma para a frota, porque o n8n compara o resumo do número que escreve no WhatsApp sem saber
  de que casa ele é. Risco: quem abrir uma Central lê a chave e, com ela, pode desfazer os resumos testando todos os
  números de celular; por isso, se uma Central for aberta, a chave é trocada em todas. A outra saída, a Central mandar o
  número e o servidor calcular, contraria a DEC-091.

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
