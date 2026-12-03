# Questões abertas

O que falta o Jean decidir, juntado de todos os documentos. Cada documento também termina com as suas questões, no
lugar em que elas aparecem.

Como funciona:

- cada questão tem um número (`Q-NNN`), o documento de onde veio e uma sugestão;
- a sugestão é só um ponto de partida: o Jean pode responder "sim", "não" ou outra coisa;
- quando o Jean responde, a resposta vira uma decisão (`DEC-NNN` em [decisoes.md](decisoes.md)) e a questão sai
  daqui, no mesmo PR.

Próximo número livre: **Q-168**. As respondidas ficam na seção "Respondidas", no fim, e o número
nunca é reusado.

Entre parênteses, o documento de onde a questão veio.

## Em aberto

As Q-001 a Q-152 estão respondidas (DEC-005 a DEC-077 e DEC-080 a DEC-129). As próximas nascem no fluxograma
(`docs/fluxo/`) e nos planos (`docs/planos/`) e no design (`docs/design/`), no fim de cada documento.

- **Q-153** (fluxo/frota) Como a equipe entra no painel, quem faz cada papel enquanto não há equipe, e as contas de 4 toques do painel
  ficam como exceção?
  *Sugestão:* o painel fica no servidor da AVX e só abre pela rede do Headscale (ADR 0010), sem endereço público: só os
  aparelhos da equipe, cadastrados no Headscale, chegam a ele, e as regras (ACL) do Headscale separam os papéis: a venda
  chega ao painel, mas não às Centrais (DEC-029: "nada das casas"); só o suporte e o administrador chegam às Centrais
  (cabe no item 3 do ADR 0010). Dentro, cada pessoa entra com o e-mail da AVX e a
  verificação em duas etapas. O administrador dá e tira o papel numa tela "Equipe" (P7), ao lado de Instaladores
  (`acesso_equipe`). Enquanto não há equipe, o Jean faz os três papéis. As ações de 4 toques do painel (liberar a onda,
  credenciar, passar a casa, reabrir para visita) ficam como exceção, por serem trabalho de vez em quando, com
  confirmação nas que não voltam atrás.
- **Q-154** (fluxo/frota) O que a AVX faz quando uma Central fica sem sinal, e o titular é avisado?
  *Sugestão:* depois de 24 horas sem sinal, a Central aparece no início do painel, e o suporte recebe um e-mail no
  `sac@` (pelo workflow de falhas, sem dado da casa). O titular não é avisado pela AVX: a casa segue funcionando, e o
  App AVX dentro de casa já mostra a saúde da Central (J7).
- **Q-155** (fluxo/frota) Como o suporte acha a Central de um titular que escreve ao `sac@`, e quem reinstala a casa quando o SSD
  morre?
  *Sugestão:* pelo **código da Central**, que o titular vê em Ajustes › A Central (J7) e manda no e-mail; o suporte não
  lê o cadastro (DEC-029, DEC-034). Se o titular não souber o código, o administrador acha a casa em P4a e passa ao
  suporte só o código. Quando o SSD morre, o administrador prepara uma Central nova na base com o projeto da casa
  (como na DEC-110) e manda um instalador numa visita (DEC-049); em P4a, "reinstalar pelo projeto da casa".
- **Q-156** (fluxo/frota) Como são as ondas de atualização, e quem as libera?
  *Sugestão:* o administrador libera. Depois dos 7 dias na casa de teste, uma onda com 10% das Centrais (no mínimo 1),
  esperando 3 dias, e depois o resto. Cada Central guarda a versão anterior e volta para ela sozinha se não subir certo
  depois da atualização; o administrador também pode mandar voltar, pelo painel. A atualização roda de madrugada, no
  horário da casa.
- **Q-157** (fluxo/frota) O "entregar a casa": quanto tempo o administrador tem, o que o titular vê enquanto espera, e o que acontece
  com a mensalidade e os sinais técnicos daquela casa?
  *Sugestão:* até 15 dias, como o prazo de acesso da LGPD (art. 19). Enquanto espera, o titular vê em J8 que o pedido
  foi feito e pode desistir ali (o que acrescenta o "desistir" à tela J8 da árvore); o pedido aparece no início do
  painel até ser feito. No reset, a assinatura do Asaas daquela casa é cancelada (o titular não paga mais) e os sinais
  técnicos guardados daquela Central saem do servidor; a casa vendida fica no cadastro pelo prazo de quem comprou
  (DEC-031).
- **Q-158** (fluxo/frota) Como o servidor da AVX liga a assinatura do Asaas à Central certa?
  *Sugestão:* pela casa vendida: a assinatura do Asaas guarda o número da casa vendida (o `id` dela no banco `avx`), e
  a casa vendida guarda o nó da Central no túnel (`central_no`). Quando o Asaas avisa, o n8n acha a Central por esse
  caminho e manda liberar ou parar o mordomo na nuvem e o acesso de fora.
- **Q-159** (fluxo/arquitetura) O pedido ao mordomo vai da Central direto à OpenAI, ou passa pelo servidor da AVX?
  *Sugestão:* passa pelo n8n da AVX, pelo túnel: a chave da OpenAI fica só no servidor (nunca em cada Central), o
  servidor confere a mensalidade e o consentimento antes de mandar, e nada do pedido fica guardado no servidor (a
  execução não é salva, nem no sucesso nem no erro, e o workflow 01 não copia o conteúdo). Sem internet, o mordomo
  para, como hoje (DEC-015). O que muda: o servidor passa a ver, em trânsito, o contexto completo (nomes, histórico e
  a foto), e a linha da OpenAI no `dados.md` §9 e a Política passam a dizer "passa pelo n8n da AVX"; e uma queda da
  VPS ou do Headscale para o mordomo de todas as casas. Isso também muda o item 4 do ADR 0010 (pela proposta que virou o ADR, em [propostas/adr-acesso-frota.md](propostas/adr-acesso-frota.md), o mordomo não
  passa pelo túnel) e entra na proposta de ADR da Q-164.
- **Q-160** (fluxo/arquitetura) Por onde o App AVX chega à Central fora de casa?
  *Sugestão:* por um "portão" no servidor da AVX: o celular entra com a conta da pessoa, o portão confere a mensalidade
  (DEC-032) e o papel (o morador com limites não tem acesso de fora, DEC-026) e repassa, pelo túnel, à Central daquela
  casa, sem guardar nada (DEC-042). O celular não entra no túnel da frota, que é só das Centrais e da equipe
  (ADR 0010). Também: **um endereço só do App AVX, com HTTPS, dentro e fora de casa**, porque o app instalável e o push
  valem por endereço (no iPhone, só com o app na tela inicial) e uma página com HTTPS não chama a Central sem HTTPS na
  rede da casa. *Sugestão:* cada Central com um nome próprio debaixo de um domínio da AVX e um certificado de verdade,
  que dentro de casa aponta para a Central e fora aponta para o portão; sem internet, o app abre pelo que ficou
  guardado no celular. Se for preciso um domínio novo ou mexer no DNS, isso vai ao Jean (hoje o servidor usa o
  endereço automático, DEC-054). Passar pelo túnel também muda o item 4 do ADR 0010 (entra na proposta da Q-164).
- **Q-161** (fluxo/arquitetura) Como os avisos chegam ao celular?
  *Sugestão:* pelas notificações do próprio navegador (o push do app web instalável, DEC-120): a Central manda o aviso
  ao servidor da AVX pelo túnel, e o servidor o entrega ao serviço da Apple ou do Google, só com o texto do aviso e sem
  guardar. O conteúdo vai cifrado pela própria Central até o navegador, e o servidor só repassa: nem a AVX nem a Apple
  ou o Google leem o texto; a chave do push (VAPID) fica no servidor, como credencial do n8n. Pelo WhatsApp, pela
  Evolution, onde o aviso fica guardado como conversa (DEC-040, DEC-043).
- **Q-162** (fluxo/arquitetura) Como o servidor sabe que a casa caiu (DEC-088)?
  *Sugestão:* cada Central manda um sinal pelo túnel a cada 5 minutos (junto com os sinais técnicos); sem sinal há
  mais de 10 minutos, o n8n trata a casa como sem conexão e responde pelo WhatsApp com a frase pronta. Quando a OpenAI
  não responde, o n8n usa a outra frase. Mais simples, sem sinal novo: perguntar ao Headscale se o nó da Central está
  ligado, ou tratar como queda a falha do n8n ao chamar a Central. A queda que avisa o `sac@` (Q-154) continua sendo
  a de 24 horas; esta, de 10 minutos, só troca a resposta do WhatsApp.
- **Q-163** (fluxo/arquitetura) Onde o servidor guarda o projeto da casa e o resumo dos números?
  *Sugestão:* no banco `avx`, em tabelas novas (`projetos_casa`, ligada à casa vendida, e `numeros_resumo`, só o
  resumo de cada número de titular e morador, DEC-091), por um `sql/` novo, como o cadastro (ADR 0012). O projeto da
  casa entra em JSON, sem nenhum dado de pessoa; o gêmeo e a planta, que são grandes e revelam a casa, como arquivo
  guardado no servidor da AVX, ligado à mesma linha. O resumo de cada número é um HMAC com uma chave secreta guardada
  como credencial do n8n (um resumo simples de celular se desfaz testando todos os números). Tabela nova é mudança de
  banco: precisa de um plano aprovado, como o do cadastro (DEC-098, DEC-106), e de linha nova na Política. O projeto
  fica enquanto existir a casa vendida (DEC-017, DEC-038).
- **Q-164** (fluxo/arquitetura) Como o n8n fala com a Central de uma casa (para o WhatsApp, os avisos, as atualizações e o acesso de fora)?
  *Sugestão:* o servidor da AVX entra no túnel do Headscale como mais um nó, com a etiqueta `servidor`, e as regras do
  Headscale ficam assim: `servidor` → `central` só na porta da integração da AVX; `central` → `servidor` só na porta
  de entrada do n8n (para o projeto da casa, o resumo dos números, os sinais técnicos, o sinal de vida e os avisos);
  Central com Central, nunca. Isso muda as regras (ACL) do ADR 0010, que hoje deixam só os aparelhos da AVX falarem
  com as Centrais, e, se as Q-159 e Q-160 forem pelo túnel, também o item 4 (o que para sem túnel). Se for aceito,
  vira uma proposta de ADR só, junto com a dos papéis da equipe (Q-153), para o orquestrador.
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
