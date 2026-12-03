# Questões abertas

O que falta o Jean decidir, juntado de todos os documentos. Cada documento também termina com as suas questões, no
lugar em que elas aparecem.

Como funciona:

- cada questão tem um número (`Q-NNN`), o documento de onde veio e uma sugestão;
- a sugestão é só um ponto de partida: o Jean pode responder "sim", "não" ou outra coisa;
- quando o Jean responde, a resposta vira uma decisão (`DEC-NNN` em [decisoes.md](decisoes.md)) e a questão sai
  daqui, no mesmo PR.

Próximo número livre: **Q-183**. As respondidas ficam na seção "Respondidas", no fim, e o número
nunca é reusado.

Entre parênteses, o documento de onde a questão veio.

## Em aberto

As Q-001 a Q-177 estão respondidas (DEC-005 a DEC-077 e DEC-080 a DEC-158). Em aberto, as Q-178 a Q-182. As próximas nascem no fluxograma
(`docs/fluxo/`), nos planos (`docs/planos/`) e no design (`docs/design/`), no fim de cada documento.

- **Q-178** (fluxo/frota, prancheta do painel) O que o credenciamento do instalador pede, em P5?
  A prancheta do painel mostra só o nome e o e-mail; o `instalador_credenciado` do [dicionário](fluxo/dados.md) diz
  só "o parceiro e o credenciamento".
  *Sugestão:* o nome, o e-mail, o celular, o CPF ou o CNPJ de quem presta o serviço e o certificado da NR-10 com a
  validade, sem guardar a foto do documento. Credenciar continua a 4 toques, mais os campos.
- **Q-179** (juridico/politica, DEC-164) O que vai à OpenAI, no contexto completo, sobre quem não consentiu?
  O consentimento do mordomo na nuvem é de quem pede (DEC-039), mas o contexto completo (DEC-035) leva também os nomes
  e o histórico de um morador que não consentiu, da criança e a presença de hóspedes (LGPD, art. 7º, I; art. 11, I;
  art. 14; a seção 4.2 da [Política do produto](juridico/politica-de-privacidade-produto.md)).
  *Sugestão:* tirar do contexto os dados de quem não deu o consentimento do mordomo: a pessoa aparece só como "um
  morador", e a criança e os hóspedes nunca pelo nome. A outra saída é mudar a base legal desses dados, na revisão
  jurídica.
- **Q-180** (juridico/politica, DEC-164) Quem dá o consentimento da criança?
  Pela DEC-072, o titular dá e retira os consentimentos do morador com limites, como responsável; mas o art. 14, § 1º,
  da LGPD pede o consentimento de um dos pais ou do responsável legal, e o titular nem sempre é (a criança pode ser
  filha de outro morador).
  *Sugestão:* o titular declara, ao dar o consentimento, que é o responsável legal da criança; se não for, o
  consentimento passa ao pai ou à mãe que mora na casa, que ganha esse ajuste em J1a só para aquela criança.
- **Q-181** (juridico/termos, DEC-164) O App AVX lembra o titular, todo mês, de testar a sirene e os sensores?
  Ninguém testa os sensores, a sirene nem o aviso (DEC-073, DEC-075); os Termos (seção 9) só recomendam o teste. Hoje
  não é função do produto, e uma função nova passa pelo fluxograma antes.
  *Sugestão:* sim: um aviso por mês ao titular, no início (AV), depois dos de segurança, com o caminho para S4, onde
  ele vê os sensores e a sirene; o teste é do titular, na própria casa, e o App AVX não aciona a sirene sozinho.
- **Q-182** (design/pranchetas, prancheta do mordomo) A pessoa apaga a própria conversa com o mordomo?
  A conversa de cada pessoa fica na Central como o histórico (DEC-037, DEC-047), e a pessoa vê, corrige e apaga o que é
  dela; mas a [árvore](fluxo/arvore.md) não tem onde apagar a conversa (a tela M só tem falar ou escrever), e o que ela
  contou de si já se apaga em J10 (DEC-087).
  *Sugestão:* sim: em M, no fim e separado, "apagar a conversa", com confirmação e o que sai escrito antes do sim (os
  pedidos e as respostas desta pessoa na Central; a lista de J10 fica). M › apagar › confirmar, **3 toques**. Só a
  própria pessoa apaga a dela; a conversa por mensagem segue a DEC-061 (sai ao retirar o consentimento ou sair da
  casa).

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
