# A integração da AVX na Central: quem fala com ela, a entrada do celular e o caminho de cada pedido

O fluxo da **integração da AVX** no Home Assistant (DEC-121), a peça da Central que atende o App AVX, guarda o que é da
casa e fala com o servidor da AVX pelo túnel. É o passo que falta do PR 15 do
[plano do projeto inteiro](../planos/projeto-inteiro.md): ligar o App AVX à Central de verdade. Para o Jean aprovar e
para as sessões do Claude construírem; o código fica em [`central/integracao/`](../../central/integracao/LEIA-ME.md).

Não diz **como** nada aparece (regra de [LEIA-ME.md](LEIA-ME.md)). Os nomes são os de [dados.md](dados.md); onde cada
coisa roda é o [arquitetura.md](arquitetura.md); o que o App AVX pede e o que a Central devolve é o contrato do
[`app/js/central.js`](../../app/js/central.js), que já existe e que este documento não muda.

## 1. Quem fala com a integração

| Quem | Por onde | Para quê | Base |
| --- | --- | --- | --- |
| **O App AVX, dentro de casa** | Direto, pela rede da casa, no nome da Central (`<código>.casa.avxautomacao.com.br`) | O estado da casa, os comandos e a conversa com o mordomo | DEC-015, DEC-120, DEC-137, DEC-145 |
| **O App AVX, fora de casa** | O portão (`app.avxautomacao.com.br`) e o túnel. O portão confere a mensalidade, pergunta à Central o papel daquela chave e repassa, sem guardar nada | O mesmo, para o titular e os moradores adultos, com a mensalidade ativa; o morador com limites não tem acesso de fora | DEC-026, DEC-032, DEC-042, DEC-137 |
| **O mordomo** | Dentro da própria integração, e dela direto à OpenAI, com a chave da casa | Entender o pedido e responder | DEC-009, DEC-136, DEC-146 |
| **O servidor da AVX** | O túnel, só na porta da integração | A chave do mordomo, a mensalidade ativa ou não, o código de entrega gerado pelo administrador (DEC-111), a abertura e o fim do acesso do instalador (DEC-104, DEC-049), o WhatsApp, os avisos, o projeto da casa, os sinais técnicos, as atualizações e o suporte | ADR 0013, DEC-141 |
| **O Home Assistant** | Dentro da Central | Os aparelhos, os ambientes e as cenas de entrega, e os comandos a eles | DEC-121 |

A tela de administração do Home Assistant fica fora disso: a integração atende numa porta só dela, e o túnel só
deixa o servidor chegar a essa porta (ADR 0013).

**De onde vêm `rede` e `mensalidade`**, que o estado da casa devolve: `rede` é `casa` quando o pedido chega direto pela
rede da casa e `fora` quando chega pelo portão; `sem-internet` quando a Central não alcança o servidor. A mensalidade é
o que o servidor avisou pelo túnel por último (DEC-011).

## 2. A entrada do celular

A entrada é pelo celular, com um código (DEC-024). Há três códigos, todos conferidos na Central:

- **o de entrega**, para o titular: o instalador gera na Central, na entrega, e vale 1 hora; se o titular não puder
  estar lá, o administrador gera outro pelo painel, que o servidor manda à Central pelo túnel (DEC-111). Na unidade
  sem titular, a entrega espera o morador final ser informado (DEC-114);
- **o do convite**, para o morador: vale 7 dias (DEC-096);
- **o do instalador**, para a casa que ele instala, quando o administrador abre o acesso (DEC-104) ou o reabre para
  uma visita (DEC-049): como ele chega ao instalador é a Q-211.

**Como o App AVX acha a casa na primeira entrada** ("o login diz qual é a casa", DEC-137) é a Q-210.

```mermaid
sequenceDiagram
  participant P as A pessoa (App AVX)
  participant C as A integração (Central)
  P->>C: o celular e o código
  C->>C: confere: o código existe, é daquele celular, não venceu e não foi usado
  alt certo
    C->>C: anota a pessoa, o papel e a entrada deste celular
    C-->>P: a chave da entrada deste celular
    Note over P: guarda só a chave, nunca dado da casa
  else errado
    C-->>P: "o código não confere"; conta a tentativa
  end
  P->>C: cada pedido, com a chave
  C->>C: confere a chave e o que o papel pode (DEC-034)
  C-->>P: a resposta, só com o que aquela pessoa vê
```

- **Cada código serve para uma entrada:** o de entrega faz um titular (DEC-111) e o convite, um morador (DEC-096).
  Depois da entrada, o código sai.
- **A chave da entrada fica no celular**, e a Central guarda só um resumo dela, que não deixa ninguém refazer a chave.
  Nenhum dado da casa fica guardado no celular (o que o App AVX guarda é só a tela, DEC-137).
- **Quem decide o que cada pessoa vê e faz é a Central**, a cada pedido, pelo papel e pelos ambientes liberados
  (DEC-026, DEC-034). O App AVX nunca é a trava: um pedido que o papel não pode volta recusado.
- **A primeira entrada** vale dentro de casa e, para os adultos com a mensalidade ativa, também pelo portão (DEC-032).
- **Tirar uma pessoa** (só o titular, em J1a, DEC-033) apaga as entradas dela na hora. **Entregar a casa** (J8,
  DEC-029) apaga todas. **A entrada do instalador** sai na entrega ao titular (DEC-030) ou, na unidade sem titular,
  quando o administrador dá a instalação por terminada (DEC-114); a da visita, no fim da visita (DEC-049).
- **Errar o código:** a Central conta as tentativas erradas de cada celular e também as da Central inteira e, depois
  de algumas seguidas, pede para esperar antes de tentar de novo, sem dizer se o celular existe (Q-208).
- **Por quanto tempo a entrada vale** é a Q-207. **Como quem trocou de celular pega um código novo** é a Q-209.

## 3. O caminho de cada pedido

Cada pedido do contrato vai à integração com a chave da entrada. A integração confere o papel, faz o pedido ao Home
Assistant (ou ao que ela mesma guarda) e responde `{ ok: true }` ou `{ ok: false, motivo }`, como no contrato. A
coluna "Quem pode" segue a [árvore](arvore.md); o instalador só na casa em instalação (DEC-030).

| Pedido do App AVX (o contrato) | Quem pode (papel) | O que a integração faz | Onde fica |
| --- | --- | --- | --- |
| O estado da casa (`estado`) | Todos, cada um com o que vê | Junta os ambientes, os aparelhos e as cenas do Home Assistant com o que ela guarda (as pessoas, as cenas da família, as favoritas, os avisos), filtrado pelo papel | Home Assistant e Postgres local |
| Um aparelho (`aparelho`): ligar, brilho, temperatura, abrir | Titular, morador e instalador; o com limites, só nos ambientes liberados | O comando ao aparelho, pelo Home Assistant | Home Assistant |
| Ligar uma cena (`ligarCena`) | Os mesmos, com o que a cena liga; a porta e o alarme, só com o sim (DEC-094) | Cada estado da cena, pelo Home Assistant; se um não responde, a resposta diz que ligou em parte | Home Assistant e Postgres local |
| Criar, mudar e apagar uma cena (`salvarCena`, `apagarCena`) | O titular, todas; o morador, as da família; o instalador, as de entrega (DEC-030, DEC-151); o com limites, nenhuma (DEC-026) | Guarda a cena da família; a de entrega vira cena do Home Assistant | Postgres local; Home Assistant |
| As favoritas (`favorita`) | Cada pessoa, as dela, até 4 (DEC-150) | Guarda as favoritas daquela pessoa | Postgres local |
| A cena do mordomo rodar sozinha (`sozinha`) | Só o titular (DEC-019) | Guarda o sim ou o tira | Postgres local |
| A porta, o alarme (`porta`, `alarme`) | Titular e morador; o instalador, só o teste (`testar`, DEC-030) | O comando, depois da confirmação na tela (DEC-153) | Home Assistant |
| A sirene (`sirene`) | Só o titular (DEC-154, DEC-158) | Liga ou desliga | Home Assistant |
| A foto de agora (`pedirFoto`) | Quem deu o consentimento do mordomo na nuvem (DEC-166); o com limites, só as câmeras dos ambientes liberados (DEC-052); com internet e mensalidade | Pega a imagem da câmera e manda à OpenAI, com a chave da casa; devolve a foto e o que o mordomo viu, sem guardar (DEC-035, DEC-070) | Sai à OpenAI na hora; não fica guardada |
| Renomear um ambiente ou aparelho (`renomear`) | Só o titular (DEC-048) | O nome novo, no Home Assistant | Home Assistant |
| Desfazer o que a casa fez (`desfazer`) | Titular e morador, que veem "A casa agiu" (DEC-044) | Volta o aparelho ao estado de antes, pelo Home Assistant, e marca como desfeito | Home Assistant e Postgres local |
| Responder a um aviso (`responderAviso`): trancar, armar, sim, não, dispensar | Quem recebe aquele aviso (DEC-069, DEC-095) | Trancar e armar como a porta e o alarme; o sim à cena nova do mordomo a guarda como cena do mordomo (DEC-019) | Home Assistant e Postgres local |
| Os ajustes (`ajustar`, J) | Os da árvore, papel por papel | Guarda as pessoas, os convites, as regras, os avisos e os consentimentos | Postgres local |
| O primeiro sim ao mordomo (`consentirMordomo`) | Cada pessoa, o dela, antes de falar com ele (DEC-166); a criança, pelo responsável (DEC-167) | Guarda o consentimento | Postgres local |
| A conversa com o mordomo (`pedir`, `responderMordomo`) | Quem deu o consentimento, com a mensalidade (DEC-011) e a internet; o instalador não tem mordomo (DEC-034) | Manda à OpenAI, com a chave da casa, o pedido e o contexto da lista fechada (DEC-015); guarda só a conversa de quem fala (DEC-169) | Postgres local; a OpenAI só na hora |
| Apagar a conversa (`apagarConversa`) | Só a própria pessoa, a dela (DEC-169) | Apaga os pedidos e as respostas daquela pessoa | Postgres local |
| Ouvir a casa (`ouvir`) | Todos | Avisa o App AVX aberto quando algo muda; se a ligação cai, o App AVX pede o estado de novo | Passa |

**O que é o quê no Home Assistant:** cada ambiente é uma área do Home Assistant; cada aparelho é uma entidade daquela
área (a luz, a cortina, o clima, a televisão); as cenas de entrega são as cenas do Home Assistant que o instalador
monta; as cenas da família e as do mordomo, as pessoas, as favoritas, os avisos e a conversa ficam no esquema `avx` do
Postgres local (DEC-009, DEC-121). Nada disso sai da casa, menos o que está na lista fechada do
[dados.md](dados.md), seção 9 (DEC-015).

## 4. Sem internet e sem a Central

- **Sem internet**, param o mordomo, o acesso de fora, os avisos no celular e pelo WhatsApp, a previsão do tempo e o
  acesso da AVX (DEC-015, [arquitetura.md](arquitetura.md)). Dentro de casa, o App AVX segue pela integração **onde o
  roteador deixa a Central responder o próprio nome** e **num celular que já abriu o app antes**, porque as telas vêm
  de `app.avxautomacao.com.br` (DEC-137, DEC-145). Onde o roteador não deixa, a casa segue pelos interruptores, pela
  voz local e pelas regras (DEC-145). A entrada de um celular novo precisa da internet.
- **Com a Central desligada**, o App AVX abre só as telas, sem o estado da casa, e diz que a Central não responde;
  nenhum comando sai.

## 5. O que só a casa de teste confere

Fica marcado como **casa de teste**, para o Jean, sem travar o código:

1. A integração instalada no Home Assistant OS do Raspberry, numa porta só dela, separada da tela de administração, com
   o mesmo certificado do nome da Central (o `http` do `configuration.yaml`).
2. As áreas, as entidades e as cenas do Home Assistant aparecendo no App AVX com os nomes certos, com os aparelhos da
   [lista de compras](../planos/lista-de-compras.md).
3. A entrada do titular na entrega, com o código gerado na Central, num iPhone e num Android, e a chave que continua no
   iPhone depois de uma semana sem abrir o app (o Safari apaga o que um site guarda depois de 7 dias sem uso, menos
   quando o app está na Tela de Início).
4. O App AVX avisado quando a casa muda (o interruptor da parede acendendo a luz aparece no celular).
5. Sem internet: a casa inteira pelo App AVX dentro de casa, com um roteador que deixa a Central responder o nome.

## Questões abertas para o Jean

**Q-207** (integracao.md). Por quanto tempo vale a entrada de um celular na Central. Sugestão: enquanto a pessoa estiver
na casa; ela sai quando a pessoa é tirada, na entrega da casa, ou depois de 1 ano sem nenhum uso naquele celular, e aí
a pessoa entra de novo com um código.

**Q-208** (integracao.md). Quantas tentativas erradas do código antes de esperar. Sugestão: 5 tentativas erradas
seguidas no mesmo celular, ou 20 na Central inteira; depois, 15 minutos de espera, e a resposta é sempre a mesma, sem
dizer se o celular está na casa. A conta por celular segura quem tenta adivinhar um código; a da Central inteira segura
quem tenta muitos celulares com poucas tentativas em cada um. O custo: quem errar 20 vezes de propósito trava a entrada
de celular novo da casa inteira por 15 minutos (quem já entrou não é afetado).

**Q-209** (integracao.md). Como quem trocou de celular, ou apagou o App AVX, pega um código novo. Sugestão: para um
morador, o titular gera em Ajustes › Pessoas › a pessoa (J1a), que chega pelo compartilhar do celular dele, como o
convite (DEC-092): 1 ação a mais na J1a, sem tela nova; o morador adulto não gera, porque tirar e repor uma pessoa é do
titular (DEC-033). Para o titular, outro titular da casa gera do mesmo jeito; o titular único pede à AVX, e o
administrador gera pelo painel, como o código de entrega (DEC-111, P4a).

**Q-210** (integracao.md). Como o App AVX acha a casa na primeira entrada, já que o endereço é um só para todas as
casas (DEC-137). Sugestão: o convite e o código de entrega vão num link que leva também o código da Central, que não
diz nada (DEC-137); o App AVX guarda esse código junto com a chave. O portão não guarda que celular é de que casa.

**Q-211** (integracao.md). Como o instalador entra na Central da casa que instala. Sugestão: quando o administrador
passa a casa ao instalador (P4) ou reabre para uma visita (P4a), o servidor manda à Central, pelo túnel, um código
para o celular do instalador, que o administrador manda pelo compartilhar do próprio celular, como o código de
entrega (DEC-111).
