# Questões abertas

O que falta o Jean decidir, juntado de todos os documentos. Cada documento também termina com as suas questões, no
lugar em que elas aparecem.

Como funciona:

- cada questão tem um número (`Q-NNN`), o documento de onde veio e uma sugestão;
- a sugestão é só um ponto de partida: o Jean pode responder "sim", "não" ou outra coisa;
- quando o Jean responde, a resposta vira uma decisão (`DEC-NNN` em [decisoes.md](decisoes.md)) e a questão sai
  daqui, no mesmo PR.

Próximo número livre: **Q-123**. As respondidas ficam na seção "Respondidas", no fim, e o número
nunca é reusado.

Entre parênteses, o documento de onde a questão veio.

## Em aberto

As Q-001 a Q-114 estão respondidas (DEC-005 a DEC-077 e DEC-080 a DEC-088). As próximas nascem no fluxograma (`docs/fluxo/`), no fim de
cada documento.

- **Q-115** (fluxo/mordomo) De onde vem o tempo lá fora que o mordomo usa (DEC-084), e o que sai da casa para isso?
  *Sugestão:* o Home Assistant busca a previsão num serviço de tempo grátis e sem conta, mandando **só a cidade** da
  casa (nunca o endereço). A linha entra na lista fechada do que sai da casa (`fluxo/dados.md`, seção 9) e na
  Política. Sem internet, ele diz que não sabe o tempo agora.
- **Q-116** (fluxo/mordomo) O que acontece com a lista do que a pessoa contou de si (`lembranca`, DEC-087) quando ela
  sai da casa ou retira o consentimento do mordomo na nuvem?
  *Sugestão:* sai da casa, a lista é apagada junto, como as conversas na Evolution (DEC-061); no "entregar a casa", sai com
  tudo da Central (DEC-038). Retirou o consentimento,
  a lista fica parada na Central (não vai à OpenAI), e a pessoa pode apagar em Ajustes › O que o mordomo lembra.
- **Q-117** (fluxo/mordomo) Como o n8n da AVX sabe quais números são de titular e morador para mandar as frases prontas (DEC-088)
  quando a casa está sem internet?
  *Sugestão:* a Central manda ao n8n da AVX só um resumo de cada número de titular e morador (não o número nem o nome),
  sempre que a lista de pessoas muda. Com a casa fora do ar, o n8n confere o resumo do número que escreveu; se não
  bate, segue a resposta neutra (DEC-028). A linha entra na lista fechada do que sai da casa (`fluxo/dados.md`,
  seção 9) e é desenhada no `arquitetura.md`.
- **Q-118** (fluxo/jornadas) Como o convite chega à pessoa convidada?
  *Sugestão:* pelo próprio celular de quem convida: ao enviar, o App AVX abre o compartilhar do celular com a mensagem
  pronta (quem convidou e o código de entrada, sem nada da casa), e a pessoa escolhe por onde manda. Nada novo sai da
  casa pela AVX (DEC-015). A outra opção, um SMS mandado pelo n8n da AVX, poria o celular do convidado na lista do que
  sai da casa (`fluxo/dados.md`, seção 9) e pediria um serviço de SMS.
- **Q-119** (fluxo/jornadas) Onde a titular encontra o texto pronto de aviso para hóspedes e funcionários, e como manda?
  *Sugestão:* em Ajustes › Pessoas, no fim da lista, "compartilhar o aviso para hóspedes e funcionários", que abre o
  compartilhar do celular com o texto pronto: Ajustes › Pessoas › compartilhar, **3 toques**. É uma ação de J1, sem
  tela nova. Só titular e morador adulto veem.
- **Q-120** (fluxo/jornadas) Uma cena pode trancar a fechadura ou armar o alarme?
  *Sugestão:* sim, só nas cenas do titular e do morador adulto, e a cena pede o sim antes dessa parte (DEC-008): no App
  AVX e pelo mordomo, 1 toque ou 1 frase a mais; no keypad e pelas assistentes de mercado, a cena liga o resto e deixa a
  porta e o alarme como estão, com um aviso no App AVX para confirmar. Nunca pelo WhatsApp (DEC-018).
- **Q-121** (fluxo/jornadas) A casa avisa quando fica vazia com a porta destrancada ou o alarme desarmado?
  *Sugestão:* sim, um aviso novo na lista da DEC-040, ao titular e aos moradores adultos, pelo que cada um escolheu,
  com o trancar ou armar a 2 toques a partir do aviso (com a confirmação). No início, entra logo depois do de segurança,
  na ordem da DEC-069, e passa a ser, com os de segurança, o aviso que o morador vê em AV. A casa nunca tranca sozinha
  (DEC-008). Usa a "casa vazia" das regras (DEC-045), pela presença dos ambientes (DEC-012), não a localização do
  celular.
- **Q-122** (fluxo/jornadas) Quanto tempo vale um convite, e as duas contas que passam da meta: tirar um morador (5 toques) e armar o
  alarme (4)?
  *Sugestão:*
  - o convite vale 7 dias; depois, quem convidou reenvia em Ajustes › Pessoas (o convite pendente aparece lá, e o
    titular pode cancelar);
  - tirar um morador fica como está (Ajustes › Pessoas › a pessoa › tirar › confirmar, 5 toques), como quarta exceção
    à meta da DEC-013, porque não volta atrás e fica no fim e separado (regra 7 da árvore);
  - o armar e o desarmar do alarme vêm para a própria Segurança, ali mesmo, como as portas: Segurança › armar ›
    confirmar, **3 toques** (muda a tela S da árvore).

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
