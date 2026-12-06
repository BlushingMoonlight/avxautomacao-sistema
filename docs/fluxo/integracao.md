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
| **O App AVX, fora de casa** | O portão (`app.avxautomacao.com.br`) e o túnel. O portão só repassa, sem guardar nada; a Central confere a mensalidade e o papel daquela chave (ADR 0013, item 4; DEC-204) | O mesmo, para o titular e os moradores adultos, com a mensalidade ativa; o morador com limites não tem acesso de fora | DEC-026, DEC-032, DEC-042, DEC-137 |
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
  uma visita (DEC-049): o servidor manda o código à Central pelo túnel, e o administrador o manda ao instalador pelo
  compartilhar do próprio celular, como o código de entrega; vale 7 dias (DEC-195).

**Como o App AVX acha a casa na primeira entrada** ("o login diz qual é a casa", DEC-137): o convite e o código de
entrega vão num link que leva também o código da Central, que não diz nada; o App AVX guarda esse código junto com a
chave, e o portão não guarda que celular é de que casa (DEC-195).

**A entrada, passo a passo** (DEC-198):

1. A pessoa recebe a mensagem (o convite, o código de entrega ou o código novo de quem trocou de celular) pelo
   compartilhar de quem mandou, e abre o link. O instalador, na entrega, manda o link ao titular ali mesmo, na casa.
2. O App AVX abre na entrada, já com a casa e o código: o link leva o código da Central e o código de entrada depois do
   "#", a parte do endereço que o navegador não manda a nenhum servidor (nem ao portão). O App AVX lê os dois e limpa o
   endereço na hora, para o link não ficar no histórico do navegador; e nenhuma parte de fora da AVX roda nessa tela.
3. A pessoa escreve o celular (o mesmo do convite) e entra: **2 toques** depois do link, que fica fora da conta, como
   o compartilhar (DEC-092).
4. A Central confere e devolve a chave. No iPhone, o App AVX lembra de pô-lo na Tela de Início: o Safari apaga o que um
   site guarda depois de 7 dias sem uso, menos quando o app está lá, e sem a chave a pessoa precisaria de um código
   novo.
5. O primeiro uso segue: os consentimentos, um por vez, quando ela usar cada coisa (DEC-039).

**Como o App AVX chega à Central** (DEC-201): o link é `https://app.avxautomacao.com.br/#/entrar/<tipo>/<código da
Central>/<código>`, com o tipo do código (`convite`, `entrega` ou `instalador`). O App AVX fala com a Central por dois
caminhos, com a mesma conversa: direto, no nome dela (`<código>.casa.avxautomacao.com.br`, na porta da integração), e
pelo portão (`app.avxautomacao.com.br/portao/<código da Central>`), que repassa pelo túnel. Ele acha o caminho
perguntando o estado: o que respondeu por último primeiro e, sem resposta em poucos segundos, o outro. Um comando vai
só pelo caminho achado e nunca vai duas vezes. A recusa de fora (sem a mensalidade, o morador com limites) não tira a
entrada do celular, e o caminho de dentro de casa continua sendo tentado. No celular ficam só o código da Central e
a chave. Cada recusa diz ao App AVX qual tela mostrar (`por`: o código que não confere, a espera, a mensalidade ou a
entrada de dentro de casa); quando a chave deixa de valer (a pessoa foi tirada, a casa foi entregue), ela sai do
celular e volta a tela sem o link.

O que a entrada diz quando não dá:

- **o código não confere** (errado, vencido ou já usado, sempre a mesma resposta, DEC-195): confira o celular e o
  código, ou peça um código novo a quem mandou;
- **muitas tentativas:** esperar 15 minutos (DEC-195);
- **pelo portão, sem a mensalidade:** o acesso de fora precisa da mensalidade; entrar de dentro de casa, na rede da
  casa (DEC-032). Essa resposta vem antes de a Central conferir o código;
- **pelo portão, o morador com limites:** o código conferiu, mas a entrada é feita dentro de casa (DEC-026); o código
  continua valendo;
- **a Central não responde, ou o celular está sem internet:** a entrada de um celular novo precisa da Central e, de
  fora, da internet; tentar de novo. Quando o pedido não chega, o código não é gasto; se a Central conferiu e a
  resposta se perdeu no caminho, ele já foi usado, e a pessoa pede um código novo;
- **sem o link** (o App AVX aberto direto, sem entrada guardada): a tela só diz para abrir o link da mensagem, ou pedir
  um código novo ao titular (ou à AVX, o único titular); nenhum campo: a casa só se acha pelo link (DEC-195, DEC-199).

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
  de 5 seguidas no mesmo celular, ou 20 na Central inteira, pede 15 minutos de espera, sem dizer se o celular existe
  (DEC-195).
- **A entrada vale enquanto a pessoa morar na casa:** sai só quando ela é tirada ou na entrega da casa, sem prazo por
  falta de uso (DEC-195).
- **Quem trocou de celular, ou apagou o App AVX, pega um código novo:** o morador, com o titular, em J1a, pelo
  compartilhar, como o convite; o titular, com outro titular ou, se é o único, com o administrador pelo painel, como o
  código de entrega (DEC-195).

## 3. O caminho de cada pedido

Cada pedido do contrato vai à integração com a chave da entrada. A integração confere o papel, faz o pedido ao Home
Assistant (ou ao que ela mesma guarda) e responde `{ ok: true }` ou `{ ok: false, motivo }`, como no contrato. A
coluna "Quem pode" segue a [árvore](arvore.md); o instalador só na casa em instalação (DEC-030).

| Pedido do App AVX (o contrato) | Quem pode (papel) | O que a integração faz | Onde fica |
| --- | --- | --- | --- |
| O estado da casa (`estado`) | Todos, cada um com o que vê | Junta os ambientes, os aparelhos e as cenas do Home Assistant com o que ela guarda (as pessoas, as cenas da família, as favoritas, os avisos), filtrado pelo papel | Home Assistant e Postgres local |
| Um aparelho (`aparelho`): ligar, brilho, temperatura, abrir | Titular, morador e instalador; o com limites, só nos ambientes liberados | O comando ao aparelho, pelo Home Assistant | Home Assistant |
| Ligar uma cena (`ligarCena`) | Os mesmos, com o que a cena liga; a porta e o alarme, só com o sim (DEC-094) | Cada estado da cena, pelo Home Assistant; se um não responde, a resposta diz que ligou em parte | Home Assistant e Postgres local |
| Criar, mudar e apagar uma cena (`salvarCena`, `apagarCena`) | O titular, todas; o morador, as da família; o instalador, as de entrega (DEC-030, DEC-151); o com limites, nenhuma (DEC-026) | Guarda a cena da família; a de entrega vira cena do Home Assistant, e o aparelho que o Home Assistant não sabe guardar numa cena (um clima que não diz o modo) fica de fora, e a resposta diz qual (DEC-198) | Postgres local; Home Assistant |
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

## 5. Como testar

O teste do Jean não é etapa (DEC-196): quando a integração estiver num Home Assistant, ele confere, quando quiser, o
que só a casa de verdade mostra. O passo a passo curto está no
[`central/integracao/LEIA-ME.md`](../../central/integracao/LEIA-ME.md), em "Como testar":

1. As áreas, as entidades e as cenas do Home Assistant aparecendo no App AVX com os nomes certos.
2. A entrada do titular com o código, num iPhone e num Android, e a chave que continua no iPhone depois de uma semana
   sem abrir o app (o Safari apaga o que um site guarda depois de 7 dias sem uso, menos quando o app está na Tela de
   Início).
3. O App AVX avisado quando a casa muda (o interruptor da parede acendendo a luz aparece no celular).
4. Sem internet: a casa inteira pelo App AVX dentro de casa, com um roteador que deixa a Central responder o nome
   (só numa Central na casa).

## Questões abertas para o Jean

Nenhuma. As Q-207 a Q-211 foram respondidas na DEC-195.
