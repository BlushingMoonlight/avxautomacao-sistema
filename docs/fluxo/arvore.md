# Árvore: as seções, telas e ações do App AVX

O quarto documento do fluxograma (etapa 3 da Fase 1, Issue #1). Diz **o que** existe no App AVX e **onde**: as seções,
as telas, a ação principal de cada uma e a quantos toques cada coisa fica do início. Não diz **como** aparece (regra de
[LEIA-ME.md](LEIA-ME.md)). Os papéis são os de [pessoas.md](pessoas.md); os nomes, os de [dados.md](dados.md); a
casa, a de [casa.md](casa.md). Para o Jean aprovar e para as sessões do Claude seguirem.

**Decidida em 01/12/2026** (DEC-066 a DEC-073, respostas às Q-094 a Q-102); a tela J10 e o horário de silêncio
entraram em 02/12/2026 (DEC-083, DEC-087), e depois o alarme na própria Segurança, o aviso da casa vazia, o aviso
para hóspedes e o convite pendente (DEC-093, DEC-095, DEC-096); a tela J11, "Montar a casa", do instalador (DEC-116); em 03/12/2026, a tela JC, o cancelar da mensalidade e o ligar da sirene (DEC-156 a DEC-158), e o consentimento da criança, o lembrete de testar a sirene e os sensores e o apagar da conversa com o mordomo (DEC-167 a DEC-169). Os códigos das telas (I, A1, J2) são de
trabalho: os nomes que a pessoa lê vêm na etapa de design.

## As regras da árvore

As regras 1, 3, 4, 6 e 7 vêm do método (o mesmo do Toada) e foram aprovadas com a árvore (DEC-066); a 2, a 5 e a 8
vêm das DECs citadas.

1. **Quatro seções no primeiro nível:** Casa (o início), Cenas, Segurança e Ajustes (DEC-066). Trocar de seção é 1 toque,
   de qualquer tela.
2. **O mordomo está a 1 toque de qualquer tela**, por texto ou voz (DEC-007). A conversa não é uma seção: quando é
   aberta de uma tela, o mordomo sabe de onde a pessoa veio.
3. **Uma ação principal por tela.**
4. **No máximo 2 níveis abaixo da seção** (seção › lista › item).
5. **O que é de todo dia fica a 1 ou 2 toques** do início (DEC-013): ligar uma cena, acender ou apagar uma luz, mudar
   o clima, abrir ou fechar uma cortina. O resto, a até 3.
6. **O que precisa de ação vem antes da informação**, um aviso por vez, o mais urgente primeiro (DEC-069).
7. **O perigoso fica no fim e separado** (o "entregar a casa"), nunca junto da ação principal, e sempre com
   confirmação.
8. **Cada papel só encontra o que pode** ([pessoas.md](pessoas.md), seção 5): o que a pessoa não pode, não aparece.

## A árvore

```mermaid
flowchart TD
  I["Casa (início)<br/>os avisos, as favoritas e os ambientes"]
  M(["Conversa com o mordomo<br/>1 toque de qualquer tela"])
  C["Cenas"]
  S["Segurança"]
  J["Ajustes"]

  I --- C
  I --- S
  I --- J
  I -.-> M

  I --> G["O gêmeo 3D<br/>1 toque do início"]
  G --> A1
  I --> A1["Ambiente"]
  A1 --> A2["Aparelho"]
  I --> H["A casa agiu"]
  I --> AV["O aviso que pede ação<br/>(segurança, casa vazia, cena nova, regra parada,<br/>lembrete de testar a sirene)"]

  C --> C1["Cena"]
  C --> C2["Criar cena"]
  C --> C3["Cenas que o mordomo criou"]

  S --> S1["Uma porta"]
  S --> S2["Alarme"]
  S --> S3["Câmeras"]
  S --> S4["Sensores de segurança"]

  J --> JC["Convidar alguém"]
  J --> J1["Pessoas"]
  J1 --> J1a["Uma pessoa"]
  J --> J2["Regras"]
  J2 --> J2a["Uma regra"]
  J --> J3["Avisos"]
  J --> J4["Consentimentos"]
  J --> J5["Nome do mordomo"]
  J --> J10["O que o mordomo lembra"]
  J --> J6["Mensalidade"]
  J --> J7["A Central"]
  J --> J9["Ambientes"]
  J --> J11["Montar a casa<br/>(só o instalador, até a entrega)"]
  J --> J8["Entregar a casa<br/>(no fim, separado)"]
```

## As telas

| Código | Tela | O que tem, nesta ordem | Ação principal | Base |
| --- | --- | --- | --- | --- |
| **I** | Casa (início) | O aviso que pede ação, se houver (AV); os avisos que chegaram no horário de silêncio, numa lista com a hora e o caminho de cada um (DEC-083, DEC-172); as cenas favoritas (até 4, de cada pessoa); a lista dos ambientes, com o estado de agora; o gêmeo (G), a 1 toque; "A casa agiu" | Ligar uma cena favorita | DEC-007, DEC-044, DEC-067, DEC-068, DEC-083, DEC-172 |
| **G** | O gêmeo 3D | A casa em 3D, com cada ambiente e aparelho no lugar e o estado de agora; tocar num ambiente abre A1 | Abrir um ambiente | DEC-006, DEC-068, DEC-144 |
| **AV** | O aviso que pede ação | Um por vez, nesta ordem: sensor de segurança; a casa vazia com a porta destrancada ou o alarme desarmado (titular e morador adulto); cena nova do mordomo para aprovar (titular); regra parada por falta da mensalidade; por último, uma vez por mês, o lembrete de testar a sirene e os sensores de segurança (titular, com o caminho para S4; fica até ele abrir S4 ou dispensar; o App AVX não aciona a sirene, DEC-168). A parte de uma cena que espera confirmação (porta ou alarme, ligada pelo keypad ou pela assistente de mercado) também é um aviso daqui, junto do da casa vazia (DEC-097) | A ação do aviso (ver, trancar ou armar com confirmação, aprovar, assinar, ver os sensores) | DEC-019, DEC-051, DEC-060, DEC-069, DEC-094, DEC-095, DEC-097, DEC-168 |
| **A1** | Ambiente | O clima, a presença (sem identificar ninguém), os aparelhos ("Ajustar", ao lado de cada luz, abre A2, DEC-172), as cenas do ambiente | Ligar ou desligar um aparelho | DEC-012, DEC-034, DEC-172 |
| **A2** | Aparelho | O estado e os comandos dele; o nome (o titular renomeia, com salvar e agora não) | O comando do aparelho | DEC-048, DEC-172 |
| **H** | A casa agiu | O que o mordomo e as regras fizeram, com a hora e o porquê, sem mostrar quem pediu | Desfazer (1 toque) | DEC-008, DEC-044 |
| **C** | Cenas | As cenas da casa: de entrega, das pessoas e as do mordomo | Ligar uma cena | DEC-027 |
| **C1** | Cena | O que ela liga; se roda sozinha (o sim do titular); "nas suas favoritas", ligado ou desligado (até 4; com 4, pede para tirar uma antes); "mudar a cena", que abre a C2 com os estados dela; no fim, separado, "apagar a cena", com confirmação | Ligar | DEC-019, DEC-150, DEC-151 |
| **C2** | Criar cena (ou mudar, vinda da C1) | Os estados escolhidos, ambiente por ambiente | Salvar | DEC-027, DEC-151 |
| **C3** | Cenas que o mordomo criou | As que esperam o sim do titular | Dar o sim (titular) | DEC-008, DEC-019 |
| **S** | Segurança | As portas, cada uma com o estado (trancada ou destrancada) e o trancar ou destrancar ali mesmo (com confirmação); o alarme, com o estado (armado, desarmado ou disparado) e o armar ou desarmar ali mesmo (com confirmação); as câmeras; os sensores | Trancar ou destrancar uma porta, **com confirmação** | DEC-008, DEC-027, DEC-096, DEC-153 |
| **S1** | Uma porta | Trancada ou destrancada, o último "abriu" e "não abriu" | Trancar ou destrancar, **com confirmação** | DEC-008, DEC-014, DEC-027, DEC-153 |
| **S2** | Alarme | Armado, desarmado ou disparado | Armar ou desarmar, **com confirmação** (também ali mesmo, em S) | DEC-008, DEC-027, DEC-096, DEC-153 |
| **S3** | Câmeras | As câmeras do cliente; sem vídeo ao vivo | Pedir a foto de agora ao mordomo (DEC-070) | DEC-035, DEC-052 |
| **S4** | Sensores de segurança | Fumaça, gás, inundação, abertura (a porta aberta de verdade); a sirene, ligada, desligada ou tocando; no fim, separado, "desligar a sirene" (só o titular, com confirmação e o risco escrito antes do sim); com a sirene desligada, no mesmo lugar, "ligar a sirene" (só o titular, sem confirmação) | Ver o que disparou | DEC-051, DEC-062, DEC-153, DEC-154, DEC-158 |
| **M** | Conversa com o mordomo | A conversa da própria pessoa (só a dela); no fim, separado, "apagar a conversa" (só a própria, com confirmação e o que sai escrito antes do sim: os pedidos e as respostas dela na Central; o que ela contou de si fica em J10) | Falar ou escrever | DEC-007, DEC-034, DEC-169 |
| **J** | Ajustes | "Convidar alguém" (titular e morador adulto); os assuntos J1 a J5, J10, J6, J7 e J9, nesta ordem; na casa em instalação, para o instalador, "Montar a casa" (J11) primeiro; o "entregar a casa" (J8) no fim | Abrir o assunto | DEC-024, DEC-116 |
| **JC** | Convidar alguém | O celular; o papel: morador, já escolhido, ou morador com limites (só o titular vê; os ambientes liberados se escolhem depois, em J1a) | Enviar, que abre o compartilhar do celular | DEC-024, DEC-081, DEC-092, DEC-156 |
| **J1** | Pessoas | Titulares e moradores; os convites pendentes, cada um com o prazo (7 dias), o reenviar (quem convidou) e o cancelar (o titular); convidar; no fim, compartilhar o aviso para hóspedes e funcionários (titular e morador adulto) | Convidar | DEC-024, DEC-033, DEC-093, DEC-096 |
| **J1a** | Uma pessoa | Papel, "com limites" e ambientes liberados (o titular), os consentimentos do morador com limites (o titular, se declarar que é o responsável legal da criança; se não for, o pai ou a mãe que mora na casa, que o titular marca entre os moradores adultos, só esses consentimentos, DEC-167, DEC-173), tirar (o titular), passar a titularidade (o titular); no morador com limites, o que o mordomo lembra dele (o titular corrige e apaga) | Salvar | DEC-024, DEC-026, DEC-033, DEC-034, DEC-072, DEC-087, DEC-167, DEC-173 |
| **J2** | Regras | As regras e as automações da instalação, cada uma com a origem e se está ligada | Ligar ou desligar (titular) | DEC-008, DEC-046 |
| **J2a** | Uma regra | "Quando", "se" e "faça"; na de chegar e sair, o consentimento de cada pessoa e a mensalidade | Salvar (titular) | DEC-045, DEC-059, DEC-060, DEC-064 |
| **J3** | Avisos | Quais avisos e por onde (notificação do App AVX, WhatsApp); o horário de silêncio (das 22h às 7h, até a pessoa mudar); o de segurança não se desliga nem silencia; o lembrete de testar a sirene e os sensores (titular) se desliga e se liga de novo | Escolher (vale na hora, sem salvar) | DEC-040, DEC-051, DEC-081, DEC-083, DEC-168 |
| **J4** | Consentimentos | O mordomo na nuvem, o WhatsApp e a localização, cada um com o que autoriza | Dar ou retirar (o morador com limites só vê, DEC-072) | DEC-039, DEC-059, DEC-061, DEC-072 |
| **J5** | Nome do mordomo | O nome, se os moradores deram um | Salvar | DEC-008 |
| **J10** | O que o mordomo lembra | A lista do que a própria pessoa contou de si, do mais novo para o mais antigo, cada item com a data; corrigir ou apagar cada um; apagar tudo no fim | Apagar um item | DEC-087 |
| **J6** | Mensalidade | A situação e o que ela libera (o mordomo na nuvem, o acesso de fora, a regra de chegar e sair); com ela ativa, no fim, separado, "cancelar a mensalidade", com confirmação e o que para escrito antes do sim | Assinar (titular) | DEC-011, DEC-032, DEC-060, DEC-157 |
| **J7** | A Central | Um resumo simples da saúde da Central | — (só leitura) | DEC-034 |
| **J9** | Ambientes | Os ambientes da casa: criar, mudar e renomear (o titular, depois da entrega); a planta e o lugar dos aparelhos, só pela equipe da AVX, a pedido dele | Renomear ou criar | DEC-034, DEC-048 |
| **J11** | Montar a casa | Só na casa em instalação, só o instalador; some na entrega. Os ambientes, cada um com "adicionar aparelho" (do catálogo ou do cliente, DEC-049) e "pôr no lugar" no gêmeo (montado pela equipe da AVX pela planta, DEC-115); as câmeras do cliente; os sensores de segurança | Adicionar um aparelho | DEC-006, DEC-049, DEC-115, DEC-116 |
| **J8** | Entregar a casa | O que o reset total apaga e o que fica; depois do pedido, que ele foi feito e o prazo de até 15 dias | Pedir (titular), com confirmação; depois do pedido, a ação passa a ser desistir | DEC-029, DEC-038, DEC-134 |

**A entrada** fica fora da árvore: o celular e o código (DEC-024); o convite abre a entrada do morador. O passo a passo
vai para o [instalacao.md](instalacao.md) (o titular, na entrega) e para o [jornadas.md](jornadas.md) (o morador convidado, jornada 1).

## O que cada papel encontra

| Tela | Titular | Morador | Morador com limites | Instalador (casa em instalação) |
| --- | --- | --- | --- | --- |
| I, G, A1, A2 | tudo | tudo | só os ambientes liberados (DEC-026, DEC-034) | tudo, até a entrega |
| H (A casa agiu) | sim | sim (DEC-044) | não (DEC-034) | não |
| AV | todos os avisos, e o lembrete de testar a sirene e os sensores (DEC-168) | os de segurança (DEC-051) e o da casa vazia (DEC-095); a parte de uma cena que espera confirmação, junto do da casa vazia (DEC-094, DEC-097) | vê na tela o alerta de segurança que está acontecendo, sem aviso no celular (DEC-069) | não |
| C, C1 | sim; muda e apaga todas (DEC-151) | sim; muda e apaga só as cenas das pessoas (DEC-151) | só as cenas dos ambientes liberados, sem mudar nem apagar; escolhe as próprias favoritas entre elas (DEC-150) | só as cenas de entrega: cria, muda e apaga até a entrega (DEC-151) |
| C2 | sim | sim | não | sim (cenas de entrega) |
| C3 | sim | não | não | não |
| S1, S2 e as portas em S | sim | sim | não | testar (DEC-030) |
| S3 | sim | sim | só as câmeras dos ambientes liberados | não |
| S4 | sim, e desligar e ligar a sirene (DEC-062, DEC-154, DEC-158) | ver | vê o alerta que está acontecendo, sem mexer na sirene (DEC-069) | não testa (DEC-073) |
| M | sim; apaga a própria conversa (DEC-169) | sim; apaga a própria conversa | só pelo App AVX; apaga a própria conversa | não |
| JC | sim, com os dois papéis (DEC-156) | só como morador (DEC-156) | não | não |
| J1 | sim | convidar, reenviar o próprio convite e compartilhar o aviso para hóspedes (DEC-093, DEC-096) | não | não |
| J1a | sim, inclusive os consentimentos do morador com limites, se for o responsável legal (DEC-072, DEC-167) | só os consentimentos da criança de quem é o pai ou a mãe, quando o titular não é o responsável (DEC-167) | não | não |
| J2, J2a | sim | ler | não | montar as da instalação |
| J3, J5 | sim | sim | J3 só com a notificação do App AVX (DEC-026); J5 sim (DEC-008) | não |
| J4 | sim | sim | vê o que está autorizado, não muda (DEC-072) | não |
| J10 | a própria lista; a do morador com limites, em J1a (DEC-087) | a própria lista | vê a própria lista, não muda (DEC-087) | não |
| J6 | sim, e cancelar (DEC-157) | não | não | não |
| J7 | o resumo simples | não | não | os sinais técnicos daquela Central, até a entrega |
| J8 | pedir e desistir (DEC-134) | não | não | não |
| J9 | sim, depois da entrega | não | não | sim, na casa em instalação |
| J11 | não | não | não | sim, só na casa em instalação; some na entrega (DEC-116) |
| Fora de casa (acesso de fora) | sim, com a mensalidade | sim, se adulto (DEC-032) | não (DEC-026) | não |

A equipe da AVX não usa o App AVX da casa: o suporte e o administrador usam o painel da frota (`frota.md`, DEC-029).

## Os toques do início

Pela regra do [LEIA-ME.md](LEIA-ME.md), a confirmação conta como toque. Meta: o de todo dia a 1 ou 2; o resto, a até
3 (DEC-013).

| Ação | Caminho | Toques | Meta |
| --- | --- | --- | --- |
| Ligar uma cena favorita | I › a cena | 1 | todo dia ✓ |
| Abrir o gêmeo | I › o gêmeo | 1 | ✓ |
| Ligar outra cena | Cenas › a cena | 2 | todo dia ✓ |
| Escolher uma favorita | Cenas › a cena › favorita | 3 | resto ✓ (DEC-150) |
| Mudar uma cena | Cenas › a cena › mudar › os estados › salvar | 4, mais 1 por estado | exceção (DEC-151) |
| Apagar uma cena | Cenas › a cena › apagar › confirmar | 4 | exceção (DEC-151) |
| Acender ou apagar uma luz | I › ambiente (na lista) › o aparelho | 2 (pelo gêmeo, 3) | todo dia ✓ |
| Mudar o clima 1 grau | I › ambiente › subir ou descer | 2 (cada grau a mais, mais 1; pela voz, 1 frase para qualquer número) | todo dia ✓ |
| Abrir ou fechar uma cortina | I › ambiente › a cortina | 2 | todo dia ✓ |
| Falar com o mordomo | o mordomo, de qualquer tela | 1 (mais o pedido) | todo dia ✓ |
| Apagar a própria conversa com o mordomo | o mordomo › apagar › confirmar | 3 | resto ✓ (DEC-169) |
| Ver "A casa agiu" e desfazer | I › A casa agiu › desfazer | 2 | ✓ |
| Aprovar a cena nova do mordomo | I › o aviso › dar o sim | 2 | ✓ |
| Trancar ou destrancar a porta | Segurança › trancar ou destrancar › confirmar | 3 | resto ✓ (DEC-153) |
| Armar ou desarmar o alarme | Segurança › armar › confirmar | 3 | resto ✓ (DEC-096) |
| Trancar ou armar a partir do aviso da casa vazia | I › o aviso › confirmar | 2 | ✓ (DEC-095) |
| Pedir a foto de uma câmera | Segurança › Câmeras › pedir a foto | 3 | resto ✓ |
| Desligar a sirene (titular) | Segurança › Sensores de segurança › desligar › confirmar | 4 | exceção (DEC-154) |
| Ligar a sirene de novo (titular) | Segurança › Sensores de segurança › ligar | 3 | resto ✓ (DEC-158) |
| Ver os sensores pelo lembrete do mês (titular) | I › o aviso › ver os sensores | 2 | ✓ (DEC-168) |
| Dispensar o lembrete do mês (titular) | I › o aviso › dispensar | 2 | ✓ (DEC-168) |
| Ver um aviso do horário de silêncio | I › os avisos do silêncio › ver | 2 | ✓ (DEC-172) |
| Abrir uma luz, para o brilho | I › ambiente › ajustar | 3 | resto ✓ (DEC-172) |
| Renomear um aparelho (titular) | I › ambiente › ajustar › renomear › o nome › salvar | 5, mais o nome | exceção (DEC-071, DEC-172) |
| Desligar uma automação da instalação | Ajustes › Regras › desligar na lista | 3 | resto ✓ |
| Convidar um morador | Ajustes › Convidar alguém › o celular › enviar (abre o compartilhar do celular, DEC-092; os toques dentro dele ficam fora da conta) | 4 | exceção (DEC-071) |
| Convidar um morador com limites (titular) | Ajustes › Convidar alguém › o celular › com limites › enviar | 5 | exceção (DEC-156) |
| Compartilhar o aviso para hóspedes e funcionários | Ajustes › Pessoas › compartilhar | 3 | resto ✓ (DEC-093) |
| Tirar um morador | Ajustes › Pessoas › a pessoa › tirar › confirmar | 5 | exceção (DEC-096) |
| Marcar o pai ou a mãe como responsável pela criança (titular) | Ajustes › Pessoas › a criança › quem é o responsável | 4 | exceção (DEC-071, DEC-173) |
| Dar ou retirar o consentimento da criança (o pai ou a mãe, quando o titular não é o responsável) | Ajustes › Pessoas › a criança › o consentimento | 4 | exceção (DEC-071, DEC-173) |
| Cancelar a mensalidade (titular) | Ajustes › Mensalidade › cancelar › confirmar | 4 | exceção (DEC-157) |
| Escolher os avisos | Ajustes › Avisos › escolher | 3 | resto ✓ |
| Mudar o horário de silêncio | Ajustes › Avisos › o horário | 3 | resto ✓ |
| Desligar ou ligar o lembrete de testar a sirene (titular) | Ajustes › Avisos › o lembrete | 3 | resto ✓ (DEC-168) |
| Ver o que o mordomo lembra | Ajustes › O que o mordomo lembra | 2 | ✓ |
| Apagar um item do que o mordomo lembra | Ajustes › O que o mordomo lembra › apagar | 3 | resto ✓ |
| Entregar a casa | Ajustes › Entregar a casa › pedir › confirmar | 4 | exceção (DEC-071) |
| Renomear um ambiente | Ajustes › Ambientes › o ambiente › o nome novo | 4 | exceção (DEC-071) |
| Criar um ambiente (instalador ou titular) | Ajustes › Ambientes › criar › o nome | 4 | exceção (DEC-117, DEC-124) |
| Montar uma cena de entrega (instalador) | Cenas › Criar cena › o nome › os estados › salvar | 4, mais 1 por estado | exceção (DEC-117) |
| Adicionar um aparelho (instalador) | Ajustes › Montar a casa › o ambiente › adicionar aparelho › o aparelho | 5 | exceção (DEC-124) |
| Pôr um aparelho no lugar (instalador) | Ajustes › Montar a casa › o ambiente › pôr no lugar › o aparelho › o lugar no gêmeo | 6 | exceção (DEC-124) |

Pela voz, as ações de todo dia são **1 frase**, e o mordomo também faz o convite e o renomear (DEC-071), e as regras
para o titular (DEC-082), só no App AVX (DEC-081; [mordomo.md](mordomo.md)); a porta, **2** (o pedido e a confirmação), nunca pelo WhatsApp
(DEC-018). No interruptor e no keypad, a cena é **1 aperto** ([casa.md](casa.md), seção 8).

## Sem internet e fora de casa

- **Sem internet,** dentro de casa, o App AVX funciona inteiro, menos a conversa com o mordomo: a tela M diz que o
  mordomo está sem internet, e o resto segue (DEC-015).
- **Fora de casa,** o App AVX mostra a mesma árvore pelo acesso de fora, só com a mensalidade, para o titular e os
  moradores adultos (DEC-032, DEC-042); o morador com limites não tem acesso de fora (DEC-026). Sem a mensalidade, fora
  de casa, a pessoa vê que o acesso de fora precisa da mensalidade; o titular vê o caminho para J6.

## Questões abertas para o Jean

As Q-094 a Q-102 viraram as DEC-066 a DEC-073; as Q-109 e Q-113, que mudaram a árvore, as DEC-083 e DEC-087;
as Q-119, Q-121 e Q-122, as DEC-093, DEC-095 e DEC-096; a Q-123, a DEC-097; a Q-141 (a tela J11), a DEC-116; a Q-147, a DEC-124. As Q-171 e Q-172,
que a prancheta de Cenas achou (onde escolher as favoritas, onde mudar e apagar uma cena), viraram as DEC-150 e
DEC-151; as Q-173 e Q-174, da prancheta de Segurança (as palavras da porta e do alarme, o desligar da sirene),
as DEC-153 e DEC-154; as Q-175 a Q-177, da prancheta de Ajustes e da revisão de Segurança (a tela JC, o
cancelar da mensalidade, o ligar da sirene), as DEC-156 a DEC-158. A Q-180, do rascunho jurídico (o consentimento da criança), virou a DEC-167; a Q-181
(o lembrete de testar a sirene e os sensores), a DEC-168; e a Q-182, da prancheta do mordomo (apagar a própria
conversa), a DEC-169.

As Q-183 a Q-185, da seção Casa em código ([`app/`](../../app/LEIA-ME.md)), viraram a DEC-172, e as escolhas da sessão
nas DEC-165 a DEC-168, a DEC-173.

**Q-186** (arvore.md, da seção Ajustes do App AVX em código). Duas ações da prancheta de Ajustes aprovada (DEC-159) têm um número de toques diferente do da árvore. **Mudar o horário de silêncio** fica a 4 (Ajustes › Avisos › Mudar › o horário), e a árvore diz 3, porque a prancheta tem o "Mudar" e, depois, a escolha. **Pôr um aparelho no lugar** (instalador) fica a 5 (Ajustes › Montar a casa › o ambiente › Pôr no lugar, no aparelho › o lugar no gêmeo), e a árvore diz 6, porque na prancheta o pôr no lugar parte do próprio aparelho, sem um passo para escolher qual. Sugestão: a árvore passa a 4 e a 5, como na prancheta e no código (o silêncio vira exceção, pela DEC-071).

**Q-187** (arvore.md, da revisão da seção Ajustes em código). O lembrete de testar a sirene e os sensores sai uma vez por mês, no dia da entrega, às 10h (DEC-168, DEC-173). Nos meses sem esse dia (uma entrega num dia 29, 30 ou 31), em que dia ele sai? Sugestão: no último dia do mês, às 10h.
