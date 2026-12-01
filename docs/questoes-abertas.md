# Questões abertas

O que falta o Jean decidir, juntado de todos os documentos. Cada documento também termina com as suas questões, no
lugar em que elas aparecem.

Como funciona:

- cada questão tem um número (`Q-NNN`), o documento de onde veio e uma sugestão;
- a sugestão é só um ponto de partida: o Jean pode responder "sim", "não" ou outra coisa;
- quando o Jean responde, a resposta vira uma decisão (`DEC-NNN` em [decisoes.md](decisoes.md)) e a questão sai
  daqui, no mesmo PR.

Próximo número livre: **Q-081**. As respondidas ficam na seção "Respondidas", no fim, e o número
nunca é reusado.

Entre parênteses, o documento de onde a questão veio.

## Em aberto

As Q-001 a Q-036 viraram as DEC-005 a DEC-013; as Q-037 a Q-045, as DEC-014 a DEC-022; as Q-046 a Q-057, as DEC-024
a DEC-032; as Q-058 a Q-069, as DEC-033 a DEC-042. As de agora nascem no fluxograma (`docs/fluxo/`), no fim de cada
documento.

### Pessoas e dados

As Q-058 a Q-069 viraram as DEC-033 a DEC-042. Ficaram três: duas de riscos das respostas e uma célula da tabela de permissões.

- **Q-070** (decisoes, DEC-036, DEC-038) Por quanto tempo a Evolution guarda as conversas do mordomo pelo WhatsApp? E
  o "entregar a casa" as apaga?
  *Sugestão:* **90 dias**, apagadas sozinhas; e o "entregar a casa" apaga as conversas daquela casa no mesmo dia (é um
  reset total, DEC-038).
- **Q-071** (decisoes, DEC-036) As conversas guardadas pela Evolution incluem os **áudios** do WhatsApp? A DEC-012 diz
  que a voz não é guardada de ninguém, e a DEC-020 manda a voz à OpenAI sem guardar.
  *Sugestão:* a Evolution guarda **só o texto** (o pedido transcrito e a resposta); o áudio é apagado logo depois de
  virar texto.
- **Q-072** (fluxo/pessoas, DEC-034) O morador vê o que o mordomo fez ("A casa agiu") e pode receber esse aviso
  (DEC-040)? A DEC-034 só diz que o titular vê. (O morador com limites não vê: "o que o mordomo fez" está no histórico,
  DEC-037, que ele não lê, DEC-034.)
  *Sugestão:* o morador **vê** e pode escolher receber o aviso, porque a ação mudou a casa em que ele mora (sem o pedido
  de quem pediu).

### A casa ([fluxo/casa.md](fluxo/casa.md))

- **Q-073** (fluxo/casa) Que tipos de "quando" uma regra entende?
  *Sugestão:* horário; nascer e pôr do sol; presença ou ausência num ambiente; o valor de um sensor (temperatura,
  umidade, consumo); o estado de outro aparelho; e a casa ficar vazia. **Sem** a localização do celular na primeira
  entrega (é mais um dado pessoal saindo do aparelho).
- **Q-074** (fluxo/casa) As automações montadas na instalação (como "a luz que segue o sol" e as cortinas pelo sol, que
  o site promete) já rodam desde a entrega, ou esperam o sim do titular (DEC-008, DEC-019)?
  *Sugestão:* o instalador as deixa prontas e, **na entrega**, o titular revê a lista e dá o sim às que quer; as que
  ficarem sem sim não rodam sozinhas.
- **Q-075** (fluxo/casa) O que a casa faz quando o disco enche, já que o histórico é guardado para sempre (DEC-037, que
  deixava esse ponto para depois)?
  *Sugestão:* a Central avisa o titular (pelos canais da DEC-040) e a AVX (pelos sinais técnicos) quando passar de 80%;
  **nunca apaga sozinha**; o titular escolhe o que apagar, ou a AVX troca o SSD por um maior na visita.
- **Q-076** (fluxo/casa) Quem pode mexer no gêmeo depois da entrega (renomear um ambiente, mudar um aparelho de lugar)?
  *Sugestão:* o titular **renomeia** ambientes e aparelhos; mudar a planta ou o lugar dos aparelhos é com a equipe da
  AVX, a pedido dele, e atualiza o projeto da casa.
- **Q-077** (fluxo/casa) Os aparelhos que o cliente já tem e **não** são do catálogo (uma lâmpada de outra marca, um
  aspirador, uma geladeira conectada) entram na casa? A DEC-006 só fala das câmeras. E um aparelho do catálogo comprado
  **depois** da entrega: quem instala, se o acesso do instalador fecha na entrega (DEC-030)?
  *Sugestão:* os do cliente entram como **aparelho do cliente**, se o Home Assistant os aceitar, **sem garantia** da
  AVX (a garantia cobre só o catálogo, DEC-006, DEC-011). Os do catálogo comprados depois: um instalador credenciado,
  com o acesso reaberto pelo administrador só para aquela visita.
- **Q-078** (fluxo/casa) O "entregar a casa" é reset total (DEC-038) e a Central fica "pronta para o novo dono"
  (DEC-012). Como ela volta a ter ambientes, aparelhos, cenas de entrega e o gêmeo para o novo titular?
  *Sugestão:* a Central entra de novo no túnel da frota com uma chave nova (DEC-023), a AVX **recarrega o projeto da
  casa** (DEC-017) por ele, e o novo titular entra
  como numa entrega (DEC-024); se a casa mudou, um instalador vai lá, com o acesso reaberto pelo administrador.
- **Q-079** (fluxo/casa) Os sensores de segurança do catálogo (fumaça, gás, inundação, abertura, sirene, alarme
  disparado): quem é avisado, por onde, o que acontece sem internet e se a casa age sozinha?
  *Sugestão:* a Central **dispara a sirene local na hora**, sem depender de internet nem do mordomo; avisa **todos os
  moradores adultos** pelos canais da DEC-040 assim que houver internet, e esse aviso **não pode ser desligado** na
  configuração; a regra vem pronta na instalação e o titular dá o sim na entrega (DEC-019).
- **Q-080** (fluxo/casa) A foto da câmera (DEC-035): o morador com limites pode pedir? E pelo WhatsApp, a foto vai para
  a conversa (que a Evolution guarda, DEC-036, contra o "não guarda a foto" da DEC-035)?
  *Sugestão:* o morador com limites pede só das câmeras dos ambientes liberados, pelo App AVX; pelo WhatsApp, o
  mordomo **responde em texto** o que viu e **não manda a imagem**.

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
