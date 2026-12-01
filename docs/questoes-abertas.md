# Questões abertas

O que falta o Jean decidir, juntado de todos os documentos. Cada documento também termina com as suas questões, no
lugar em que elas aparecem.

Como funciona:

- cada questão tem um número (`Q-NNN`), o documento de onde veio e uma sugestão;
- a sugestão é só um ponto de partida: o Jean pode responder "sim", "não" ou outra coisa;
- quando o Jean responde, a resposta vira uma decisão (`DEC-NNN` em [decisoes.md](decisoes.md)) e a questão sai
  daqui, no mesmo PR.

Próximo número livre: **Q-070**. As respondidas ficam na seção "Respondidas", no fim, e o número
nunca é reusado.

Entre parênteses, o documento de onde a questão veio.

## Em aberto

As Q-001 a Q-036 viraram as DEC-005 a DEC-013, e as Q-037 a Q-045, as DEC-014 a DEC-022. As de agora nascem no
fluxograma (`docs/fluxo/`), no fim de cada documento.

### Pessoas ([fluxo/pessoas.md](fluxo/pessoas.md))

As Q-046 a Q-057 viraram as DEC-024 a DEC-032. Ficaram duas, de partes que as respostas não cobriram:

- **Q-058** (fluxo/pessoas, DEC-024) Quem pode **tirar** um morador da casa? O morador com limites pode convidar? E quem
  passa a titularidade a um morador continua na casa como morador?
  *Sugestão:* **só o titular** tira moradores (e outro titular); o morador com limites **não** convida (convidar dá
  acesso à casa); quem passa a titularidade **continua como morador**, até o novo titular tirá-lo.
- **Q-059** (fluxo/pessoas, DEC-026, DEC-029, DEC-030) As células da tabela de permissões que as respostas não
  cobriram:
  1. o **instalador** fala com o mordomo (no App AVX e no WhatsApp), dá nome a ele e vê os sinais técnicos da Central
     que está instalando?
  2. o **titular e o morador** veem os sinais técnicos da própria Central? E o **administrador** (a DEC-029 dá os
     sinais técnicos ao suporte)?
  3. o **morador** (adulto e com limites) vê o registro de quem da AVX entrou?
  4. o **morador com limites** vê o gêmeo da casa toda ou só dos ambientes liberados?

  *Sugestão:* (1) não fala com o mordomo nem dá nome a ele; vê os sinais técnicos só da Central que está instalando,
  até a entrega. (2) o titular vê um resumo simples (ligada, com internet, atualizada); o morador não; o administrador
  vê tudo o que o suporte vê. (3) não, só o titular. (4) só dos ambientes liberados.

### Dados ([fluxo/dados.md](fluxo/dados.md))

- **Q-060** (fluxo/dados) O que vai à OpenAI junto com o pedido (o "estado necessário" da DEC-009)?
  *Sugestão:* só o estado dos ambientes e aparelhos do pedido, a hora e o papel de quem pede (titular, morador, com
  limites), **sem nome nem histórico**; para entender "o de sempre", o resumo das cenas da casa, sem quem as usa.
- **Q-061** (fluxo/dados) As mensagens do mordomo pelo WhatsApp passam pela Evolution, na VPS compartilhada com o RXSync
  (DEC-018). Ficam guardadas lá? Por quanto tempo?
  *Sugestão:* a Evolution **não guarda** o histórico das conversas do mordomo (ou apaga em 24 horas); o pedido fica só
  na Central, como os do App AVX. Mexer na Evolution é recurso compartilhado: o passo a passo vem do orquestrador.
- **Q-062** (fluxo/dados) Por quanto tempo a Central guarda o histórico (estados, presença, o que o mordomo fez, o
  consumo de energia), os pedidos e as respostas do mordomo e as tentativas de número desconhecido?
  *Sugestão:* estados e presença por **30 dias**; o que o mordomo fez ("A casa agiu") e o consumo de energia por **1
  ano**; os pedidos, as respostas e as tentativas por **30 dias**; o titular apaga quando quiser, e cada pessoa apaga
  os próprios pedidos.
- **Q-063** (fluxo/dados) As câmeras do cliente (DEC-006): o produto mostra a imagem, guarda, manda ao mordomo?
  *Sugestão:* o App AVX **mostra ao vivo** a quem pode ver a casa; o produto **não guarda** imagem (a gravação fica na
  própria câmera) e **nunca** a manda à OpenAI.
- **Q-064** (fluxo/dados) O que fica e o que sai no "entregar a casa", além do que a DEC-012 diz (as contas, o
  histórico, as vozes e o gêmeo pessoal)? E o projeto da casa guardado pela AVX (DEC-017)?
  *Sugestão:* **saem** também os pedidos, as respostas, as ações do mordomo, os consentimentos, as tentativas, as cenas
  criadas pela família e as regras; **ficam** a Central, os aparelhos, os ambientes e as cenas de entrega; o projeto da
  casa na AVX **fica**, porque é da casa e não da família (sem nomes), e serve ao novo dono.
- **Q-065** (fluxo/dados) Quais consentimentos o produto pede, a quem e quando?
  *Sugestão:* um por finalidade, pedido a cada pessoa na primeira vez que usa: o **mordomo na nuvem** (OpenAI, com a
  voz) e o **WhatsApp**. Sem o consentimento, a casa funciona igual e o mordomo fica desligado para aquela pessoa.
- **Q-066** (fluxo/dados) Por onde chegam os avisos ao titular (a tentativa de número desconhecido, o que o mordomo
  fez, uma cena nova para aprovar)?
  *Sugestão:* pela **notificação do App AVX** (que passa pelo serviço de notificações da Apple ou do Google e entra
  na lista do que sai da casa, só com o texto do aviso); pelo WhatsApp só se o titular escolher.
- **Q-067** (fluxo/dados) Por quanto tempo fica o registro de quem da AVX entrou numa Central (DEC-029)? E no "entregar
  a casa"?
  *Sugestão:* **2 anos** na AVX (para responder a um titular ou a um problema), sem nada do que aconteceu na casa; o
  novo titular não vê o registro do anterior.
- **Q-068** (fluxo/dados) As leituras e gravações que as DECs não cobrem:
  1. o **administrador** lê o cadastro de clientes (a DEC-029 dá o cadastro à venda)? E o **instalador** lê o
     `morador_final` da casa que instala?
  2. **quem marca** um morador como "com limites"? E todo morador sem limites conta como **adulto** (DEC-027,
     DEC-032)?
  3. **depois da entrega**, quem cria e muda ambientes?
  4. o **morador com limites** lê as regras, o consumo de energia e o histórico? O **morador** lê as regras?
  5. o **titular** lê os pedidos e as respostas do mordomo para os outros moradores?

  *Sugestão:* (1) sim, os dois (o instalador só o nome e o celular, para a entrega). (2) o titular marca, no convite
  ou depois; sim, todo morador sem limites conta como adulto. (3) o titular, e a equipe da AVX a pedido dele. (4) o
  morador com limites não lê nenhum dos três; o morador lê as regras. (5) não: cada pessoa vê só a própria conversa;
  o titular vê o que o mordomo **fez** ("A casa agiu"), não o que cada um pediu.
- **Q-069** (fluxo/dados) Quais dados passam pelo acesso de fora (DEC-032)?
  *Sugestão:* os mesmos que o App AVX mostra e comanda dentro de casa a quem pode, **só na hora do uso**, sem guardar
  nada fora da casa; o caminho é desenhado no `arquitetura.md`.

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
