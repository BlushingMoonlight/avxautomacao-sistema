# Questões abertas

O que falta o Jean decidir, juntado de todos os documentos. Cada documento também termina com as suas questões, no
lugar em que elas aparecem.

Como funciona:

- cada questão tem um número (`Q-NNN`), o documento de onde veio e uma sugestão;
- a sugestão é só um ponto de partida: o Jean pode responder "sim", "não" ou outra coisa;
- quando o Jean responde, a resposta vira uma decisão (`DEC-NNN` em [decisoes.md](decisoes.md)) e a questão sai
  daqui, no mesmo PR.

Próximo número livre: **Q-090**. As respondidas ficam na seção "Respondidas", no fim, e o número
nunca é reusado.

Entre parênteses, o documento de onde a questão veio.

## Em aberto

As Q-001 a Q-080 estão respondidas (DEC-005 a DEC-052). As de agora são do plano do projeto próprio (ADR 0011,
DEC-053) e o que as respostas de 01/12/2026 abriram.

### O projeto próprio e o formulário ([planos/projeto-proprio.md](planos/projeto-proprio.md))

- **Q-081** (planos/projeto-proprio) O endereço do n8n da AVX: um subdomínio da AVX ou o endereço automático do
  Dokploy (como o do RXSync)?
  *Sugestão:* um subdomínio próprio, `n8n.avxautomacao.com.br`, com HTTPS pelo Traefik do Dokploy; o endereço do
  formulário fica `https://n8n.avxautomacao.com.br/webhook/formulario-avx`.
- **Q-082** (planos/projeto-proprio) Por onde chega o aviso do formulário à equipe da AVX, no n8n da AVX? Hoje ele vai
  à Central RXSync (com os dados, 90 dias), e não ao Telegram (o 02 do RXSync tirou o Telegram no `sql/083`).
  *Sugestão:* um **e-mail para `sac@avxautomacao.com.br`**, sem guardar o contato em tabela (é o que a Política promete,
  e o e-mail já é o canal público); o Bot AVX do Telegram é a outra opção, com o token numa credencial do n8n da AVX.
  Qualquer que seja o canal, a Política nova (PR 2 do plano) diz qual serviço recebe o contato e por quanto tempo ele
  fica guardado lá.
- **Q-083** (planos/projeto-proprio) O repositório segue o pipeline do ADR 0003 (a Cópia diária do n8n e o Publicar no
  Merge, pelas Actions) desde o primeiro workflow?
  *Sugestão:* **sim**, como o RXSync e o Toada: o workflow do formulário entra por PR e é publicado pela Action, e a
  cópia diária confere que o n8n e o git batem.
- **Q-084** (planos/projeto-proprio) As faixas de número dos workflows da AVX (`NN - Área - Nome`)?
  *Sugestão:* 00 Sistema, 10 Site e venda, 20 Mordomo, 30 Casa e frota, 40 Avisos, 50 Assinatura; o formulário é o
  `10 - Site - Formulário de contato`.
- **Q-085** (planos/projeto-proprio) Desde o `sql/083` do RXSync, o contato da AVX fica na Central RXSync › Avisos, com
  os dados, por 90 dias, e não vai ao Telegram (conferido no `rxsync-sistema` em 01/12/2026). A Política publicada da
  AVX diz o contrário (Telegram, nenhuma tabela, sem misturar com os dados da RXSync). Corrigir a Política já, antes do
  plano? E o que fazer com os contatos da AVX guardados na Central RXSync?
  *Sugestão:* **já**, um PR no `avxautomacao` com a Política dizendo o que acontece hoje (a Central RXSync, 90 dias),
  sem esperar o plano; depois, no PR 3, apagar os avisos de assunto AVX da Central RXSync, com o ok do Jean (apaga dado
  em produção), e a Política do PR 2 diz o caminho novo.

### O que as respostas de 01/12/2026 abriram

- **Q-086** (decisoes, DEC-045) A localização do celular (DEC-045) entra no consentimento do mordomo (DEC-039) ou é um
  **terceiro consentimento**? A DEC-039 só tem dois: o mordomo na nuvem e o WhatsApp.
  *Sugestão:* um **consentimento próprio**, pedido na primeira regra de chegar e sair; sem ele, as outras regras
  funcionam.
- **Q-087** (fluxo/dados, DEC-045) A regra de chegar e sair depende da mensalidade? O celular precisa falar com a Central
  de fora de casa, e o acesso de fora é da mensalidade (DEC-032).
  *Sugestão:* **não**: a localização usa um caminho só dela, que manda só "chegou" ou "saiu" à Central; o caminho é
  desenhado no `arquitetura.md`.
- **Q-088** (juridico, DEC-033, DEC-043) Quando um morador é tirado da casa, ou retira o consentimento do WhatsApp, as
  conversas e as fotos dele na Evolution ficam para sempre (a DEC-043 só as apaga no "entregar a casa")? A LGPD dá a ele
  o direito de pedir que apague.
  *Sugestão:* **apagar** as conversas e as fotos daquela pessoa na Evolution quando ela sai da casa ou retira o
  consentimento do WhatsApp; o que está no WhatsApp do próprio celular fica com ela.
- **Q-089** (fluxo/casa, DEC-051) O titular pode desligar a **regra** dos sensores de segurança (a sirene), ou só o
  **aviso** é que não se desliga?
  *Sugestão:* a sirene e o aviso **não se desligam** (é segurança); o titular só escolhe por onde recebe, além do
  obrigatório.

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
