# Questões abertas

O que falta o Jean decidir, juntado de todos os documentos. Cada documento também termina com as suas questões, no
lugar em que elas aparecem.

Como funciona:

- cada questão tem um número (`Q-NNN`), o documento de onde veio e uma sugestão;
- a sugestão é só um ponto de partida: o Jean pode responder "sim", "não" ou outra coisa;
- quando o Jean responde, a resposta vira uma decisão (`DEC-NNN` em [decisoes.md](decisoes.md)) e a questão sai
  daqui, no mesmo PR.

Próximo número livre: **Q-115**. As respondidas ficam na seção "Respondidas", no fim, e o número
nunca é reusado.

Entre parênteses, o documento de onde a questão veio.

## Em aberto

As Q-001 a Q-105 estão respondidas (DEC-005 a DEC-077). As próximas nascem no fluxograma (`docs/fluxo/`), no fim de
cada documento.

- **Q-106** (fluxo/mordomo) O jeito de falar do mordomo.
  *Sugestão:* trata por "você", em frases curtas, em português do Brasil e sem gíria. Primeiro diz o que fez ou vai
  fazer e só depois o porquê. Nunca promete o que a casa não faz, e diz "não sei" quando não sabe. Usa o mesmo jeito no
  App AVX e no WhatsApp.
- **Q-107** (fluxo/mordomo) Por onde o mordomo faz o convite e o renomear pela voz (DEC-071), e quem confirma.
  *Sugestão:* os dois só no App AVX, nunca pelo WhatsApp, porque o convite dá acesso à casa e o nome muda em todo
  lugar. Quem pediu confirma na mesma conversa, e o convite diz o papel (morador ou morador com limites). O titular
  recebe um aviso do convite feito pelo mordomo: é um aviso novo, que entra na lista da DEC-040 se a sugestão for
  aceita.
- **Q-108** (fluxo/mordomo) O mordomo liga, muda ou desliga regras pela conversa?
  *Sugestão:* sim, só para o titular e só no App AVX. O mordomo monta a regra (quando, se, faça), repete em uma frase
  e liga com o sim. A regra aparece em Ajustes › Regras como as outras.
- **Q-109** (fluxo/mordomo) Existe um horário de silêncio para os avisos que não são de segurança?
  *Sugestão:* sim, das 22h às 7h, que cada pessoa muda em Ajustes › Avisos. O aviso de segurança nunca silencia
  (DEC-051), e o que chegar no silêncio espera no início.
- **Q-110** (fluxo/mordomo) O mordomo responde assuntos fora da casa (o tempo, uma receita, uma conta)?
  *Sugestão:* só o que serve à casa (o tempo lá fora, para as cortinas e o clima). Para o resto, ele diz em uma frase
  que cuida só da casa. Isso evita mandar à OpenAI conversas que não são da casa e mantém o morador com limites longe
  de assuntos fora do controle do titular.
- **Q-111** (fluxo/mordomo) Com que frequência o mordomo sugere uma cena da rotina?
  *Sugestão:* no máximo uma por semana, e só quando a mesma rotina se repetir em pelo menos 5 dias em 2 semanas. Uma
  sugestão recusada não volta antes de 30 dias.
- **Q-112** (fluxo/mordomo) Que ações de Ajustes ficam fora do mordomo?
  *Sugestão:* ele nunca faz:
  - "entregar a casa";
  - tirar um morador;
  - passar a titularidade;
  - dar ou retirar consentimentos;
  - assinar ou cancelar a mensalidade;
  - desligar a sirene.

  Para essas, ele diz o caminho no App AVX (como Ajustes › Entregar a casa), porque são ações que não voltam atrás ou
  que a pessoa precisa fazer por si (LGPD).
- **Q-113** (fluxo/mordomo) O mordomo guarda o que a pessoa conta de si ("gosto da sala a 23 graus") para usar depois?
  *Sugestão:* sim, na Central, numa lista da própria pessoa. Ela vê, corrige e apaga a lista a qualquer momento, em
  Ajustes, numa tela nova, que entra na árvore no PR que a responder. A lista vai à OpenAI dentro do contexto
  (DEC-035), e a do morador com limites só o titular apaga, por analogia com a DEC-072.
- **Q-114** (fluxo/mordomo) O que a pessoa recebe pelo WhatsApp quando a casa está sem internet ou a OpenAI está fora do ar.
  *Sugestão:* uma frase pronta, mandada pelo n8n da AVX pela Evolution, só aos números de titular e morador (o número
  desconhecido segue com a resposta neutra, DEC-028), uma vez por conversa. Sem internet na casa: "a casa está sem
  conexão agora; os interruptores e o App AVX dentro de casa seguem funcionando". Com a OpenAI fora do ar: "não consigo
  entender pedidos agora; tente em alguns minutos ou use o App AVX". Como o n8n sabe que a casa caiu é desenhado no
  `arquitetura.md`.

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
