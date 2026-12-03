# Questões abertas

O que falta o Jean decidir, juntado de todos os documentos. Cada documento também termina com as suas questões, no
lugar em que elas aparecem.

Como funciona:

- cada questão tem um número (`Q-NNN`), o documento de onde veio e uma sugestão;
- a sugestão é só um ponto de partida: o Jean pode responder "sim", "não" ou outra coisa;
- quando o Jean responde, a resposta vira uma decisão (`DEC-NNN` em [decisoes.md](decisoes.md)) e a questão sai
  daqui, no mesmo PR.

Próximo número livre: **Q-153**. As respondidas ficam na seção "Respondidas", no fim, e o número
nunca é reusado.

Entre parênteses, o documento de onde a questão veio.

## Em aberto

As Q-001 a Q-142 estão respondidas (DEC-005 a DEC-077 e DEC-080 a DEC-117). As próximas nascem no fluxograma
(`docs/fluxo/`) e nos planos (`docs/planos/`), no fim de cada documento.

- **Q-143** (planos/projeto-inteiro) Onde o App AVX roda?
  *Sugestão:* um app web instalável (PWA), servido pela própria Central: dentro de casa, o celular fala direto com a
  Central, sem internet (DEC-015); de fora, pelo acesso de fora, desenhado no `arquitetura.md`. Sem loja de apps no
  começo; o código fica neste repositório, numa pasta própria.
- **Q-144** (planos/projeto-inteiro) Como a Central é montada?
  *Sugestão:* o Home Assistant OS no Raspberry, com o Postgres local como complemento dele (o histórico e as tabelas da
  casa, DEC-009), o cliente do túnel apontado para o Headscale (ADR 0010) e uma integração própria da AVX, que serve o
  App AVX e fala com o mordomo. A configuração fica numa pasta `central/` deste repositório, com o mesmo cuidado do
  `n8n/` (nada de segredo no arquivo).
- **Q-145** (planos/projeto-inteiro) Qual a lista de compras da casa de teste?
  *Sugestão:* a Central (Raspberry Pi 5 de 8 GB, SSD de 256 GB, fonte oficial, caixa com ventilação, nobreak pequeno e
  o rádio Zigbee); um AVX-Touchpad, um AVX-H&T, um AVX-MMWave, um AVX-Socket e um AVX-Curtain, se houver cortina;
  um sensor de fumaça e um de abertura; a fechadura, se ele quiser testar a porta. A sessão monta a lista com os modelos
  do catálogo e os preços, num PR, para o Jean aprovar antes de comprar.
- **Q-146** (planos/projeto-inteiro) Na instalação de teste, o Jean é o instalador e o titular ao mesmo tempo?
  *Sugestão:* sim, só na casa de teste: ele se credencia como instalador (DEC-030), monta a casa e depois se entrega
  a casa pelo código (DEC-111). Fica registrado que é uma exceção da casa de teste.
- **Q-147** (fluxo/instalacao) As ações de "Montar a casa" (adicionar um aparelho: 5 toques; pôr um aparelho no lugar do gêmeo: 6) e
  criar um ambiente pelo titular (4, em J9) podem passar da meta da DEC-013?
  *Sugestão:* sim, todas as ações de "Montar a casa" ficam como exceção, como as da DEC-117: são trabalho do
  instalador, só na casa em instalação, e a tela some na entrega. Criar um ambiente pelo titular, que é raro, entra
  na mesma exceção da DEC-117.
- **Q-148** (planos/projeto-inteiro) Como a AVX cobra o sinal, o restante e a mensalidade?
  *Sugestão:* o sinal e o restante por Pix ou boleto da conta da AVX, conferidos à mão pela venda no começo (DEC-101);
  a mensalidade por uma plataforma de cobrança recorrente com Pix e cartão, numa conta da AVX, ligada ao servidor pelo
  n8n (o pagamento libera ou para o mordomo na nuvem e o acesso de fora, DEC-032, DEC-060). A plataforma entra na
  Política, e a escolha vem num PR com as opções, os preços e a data.
- **Q-149** (planos/projeto-inteiro) A assinatura pelo gov.br é integrada ao sistema?
  *Sugestão:* não no começo: o PDF do contrato (e o do termo de entrega) é gerado pelo painel, assinado pelas partes no
  portal do gov.br e guardado no volume do projeto `avx` (DEC-109); o painel anota só a data e o nome do arquivo.
- **Q-150** (planos/projeto-inteiro) A casa de teste das ondas de atualização (DEC-010) é a casa do Jean?
  *Sugestão:* sim: toda versão nova roda primeiro na Central da casa do Jean, por pelo menos 7 dias, antes de ir em
  ondas às outras; com mais clientes, entra uma Central só de teste na base da AVX.
- **Q-151** (planos/projeto-inteiro) Na unidade sem morador final (DEC-114), quem assina o termo de entrega, e quando começa a garantia?
  *Sugestão:* a incorporadora assina o termo da unidade instalada, e a garantia começa nessa data, como no contrato
  com ela; o morador final, quando informado, só recebe o código de entrada (DEC-111).
- **Q-152** (planos/cadastro-clientes) Por quanto tempo fica no cadastro o arquiteto que indicou um cliente (DEC-025), se ele mesmo não comprou?
  *Sugestão:* enquanto o cliente indicado estiver no cadastro (pelo prazo dele), porque o `indicado_por` é parte da
  venda; depois, pelo prazo de quem não comprou. É o que a `avx.limpeza_cadastro` faz até a resposta (DEC-118).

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
