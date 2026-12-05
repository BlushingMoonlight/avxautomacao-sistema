# A integração da AVX na Central: quem fala com ela, a entrada do celular e o caminho de cada pedido

O fluxo da **integração da AVX** no Home Assistant (DEC-121), a peça da Central que atende o App AVX, guarda o que é da
casa e fala com o servidor da AVX pelo túnel. É o passo que falta do PR 15 do
[plano do projeto inteiro](../planos/projeto-inteiro.md): ligar o App AVX à Central de verdade. Para o Jean aprovar e
para as sessões do Claude construírem; o código fica em [`central/integracao/`](../../central/LEIA-ME.md).

Não diz **como** nada aparece (regra de [LEIA-ME.md](LEIA-ME.md)). Os nomes são os de [dados.md](dados.md); onde cada
coisa roda é o [arquitetura.md](arquitetura.md); o que o App AVX pede e o que a Central devolve é o contrato do
[`app/js/central.js`](../../app/js/central.js), que já existe e que este documento não muda.

## 1. Quem fala com a integração

| Quem | Por onde | Para quê | Base |
| --- | --- | --- | --- |
| **O App AVX, dentro de casa** | Direto, pela rede da casa, no nome da Central (`<código>.casa.avxautomacao.com.br`) | O estado da casa, os comandos e a conversa com o mordomo | DEC-015, DEC-120, DEC-137, DEC-145 |
| **O App AVX, fora de casa** | O portão (`app.avxautomacao.com.br`) e o túnel, que só repassam | O mesmo, se a mensalidade estiver ativa | DEC-032, DEC-042, DEC-137 |
| **O mordomo** | Dentro da própria integração, e dela direto à OpenAI, com a chave da casa | Entender o pedido e responder | DEC-009, DEC-136, DEC-146 |
| **O servidor da AVX** | O túnel, só na porta da integração | A chave do mordomo, o WhatsApp, os avisos, o projeto da casa, os sinais técnicos, as atualizações e o suporte | ADR 0013, DEC-141 |
| **O Home Assistant** | Dentro da Central | Os aparelhos, os ambientes e as cenas de entrega, e os comandos a eles | DEC-121 |

A tela de administração do Home Assistant fica fora disso: a integração atende numa porta só dela, e o túnel só
deixa o servidor chegar a essa porta (ADR 0013).

## 2. A entrada do celular

A entrada é pelo celular, com um código (DEC-024). O titular entra na entrega da casa, com o código que o instalador
gera na Central; o morador entra pelo convite, que leva o código e vale 7 dias (DEC-096).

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

- **O código vale uma vez.** Depois da entrada, ele sai; quem trocar de celular entra com um código novo.
- **A chave da entrada fica no celular**, e a Central guarda só um resumo dela, que não deixa ninguém refazer a chave.
  Nenhum dado da casa fica guardado no celular (o que o App AVX guarda é só a tela, DEC-137).
- **Quem decide o que cada pessoa vê e faz é a Central**, a cada pedido, pelo papel e pelos ambientes liberados
  (DEC-026, DEC-034). O App AVX nunca é a trava: um pedido que o papel não pode volta recusado.
- **Tirar uma pessoa** (o titular, em J1a, DEC-024) apaga as entradas dela na hora. **Entregar a casa** (J8, DEC-029)
  apaga todas.
- **Errar o código:** a Central conta as tentativas de cada celular e, depois de algumas erradas seguidas, pede para
  esperar antes de tentar de novo, sem dizer se o celular existe (Q-208).
- **Por quanto tempo a entrada vale** é a Q-207. **Como quem trocou de celular pega um código novo** é a Q-209.

## 3. O caminho de cada pedido

Cada pedido do contrato vai à integração com a chave da entrada. A integração confere o papel, faz o pedido ao Home
Assistant (ou ao que ela mesma guarda) e responde `{ ok: true }` ou `{ ok: false, motivo }`, como no contrato.

| Pedido do App AVX | Quem pode (papel) | O que a integração faz | Onde fica |
| --- | --- | --- | --- |
| O estado da casa | Todos, cada um com o que vê | Junta os ambientes, os aparelhos e as cenas do Home Assistant com o que ela guarda (as pessoas, as cenas da família, as favoritas, os avisos), filtrado pelo papel | Home Assistant e Postgres local |
| Um aparelho (ligar, brilho, temperatura, abrir) | Titular, morador; o com limites, só nos ambientes liberados | O comando ao aparelho, pelo Home Assistant | Home Assistant |
| Ligar uma cena | Os mesmos, com o que a cena liga; a porta e o alarme, só com o sim (DEC-094) | Cada estado da cena, pelo Home Assistant; se um não responde, a resposta diz que ligou em parte | Home Assistant e Postgres local |
| Criar, mudar e apagar uma cena; as favoritas | Titular e morador (as cenas da família); as favoritas são de cada pessoa (DEC-150, DEC-151) | Guarda a cena e as favoritas | Postgres local |
| A porta, o alarme, a sirene | Os da [árvore](arvore.md) (a sirene, só o titular, DEC-154) | O comando, depois da confirmação na tela (DEC-153) | Home Assistant |
| A foto de agora | Quem deu o consentimento do mordomo na nuvem (DEC-166) | Pega a imagem da câmera e devolve na hora, sem guardar (DEC-070) | Passa |
| Os ajustes (J) | Os da árvore, papel por papel | Guarda as pessoas, os convites, as regras, os avisos e os consentimentos | Postgres local |
| A conversa com o mordomo | Quem deu o consentimento, com a mensalidade fora de casa | Manda à OpenAI, com a chave da casa, o pedido e o contexto da lista fechada (DEC-015); guarda só a conversa de quem fala (DEC-169) | Postgres local; a OpenAI só na hora |
| Ouvir a casa | Todos | Avisa o App AVX aberto quando algo muda; se a ligação cai, o App AVX pede o estado de novo | Passa |

**O que é o quê no Home Assistant:** cada ambiente é uma área do Home Assistant; cada aparelho é uma entidade daquela
área (a luz, a cortina, o clima, a televisão); as cenas de entrega são as cenas do Home Assistant que o instalador
monta; as cenas da família e as do mordomo, as pessoas, as favoritas, os avisos e a conversa ficam no esquema `avx` do
Postgres local (DEC-009, DEC-121). Nada disso sai da casa, menos o que está na lista fechada do
[dados.md](dados.md), seção 9 (DEC-015).

## 4. Sem internet e sem a Central

- **Sem internet**, dentro de casa tudo funciona pela integração; param só o mordomo, o acesso de fora e os avisos de
  fora (DEC-015). A entrada de um celular novo também funciona, porque o código é conferido na própria Central.
- **Com a Central desligada**, o App AVX abre a tela guardada e diz que a Central não responde; nenhum comando sai.

## 5. O que só a casa de teste confere

Fica marcado como **casa de teste**, para o Jean, sem travar o código:

1. A integração instalada no Home Assistant OS do Raspberry, numa porta só dela, separada da tela de administração.
2. As áreas, as entidades e as cenas do Home Assistant aparecendo no App AVX com os nomes certos, com os aparelhos da
   [lista de compras](../planos/lista-de-compras.md).
3. A entrada do titular na entrega, com o código gerado na Central, num iPhone e num Android.
4. O App AVX avisado quando a casa muda (o interruptor da parede acendendo a luz aparece no celular).
5. Sem internet: a casa inteira pelo App AVX dentro de casa.

## Questões abertas para o Jean

**Q-207** (integracao.md). Por quanto tempo vale a entrada de um celular na Central. Sugestão: enquanto a pessoa estiver
na casa; ela sai quando a pessoa é tirada, na entrega da casa, ou depois de 1 ano sem nenhum uso naquele celular, e aí
a pessoa entra de novo com um código.

**Q-208** (integracao.md). Quantas tentativas erradas do código antes de esperar. Sugestão: 5 tentativas erradas
seguidas no mesmo celular; depois, 15 minutos de espera, e a resposta é sempre a mesma, sem dizer se o celular está
na casa.

**Q-209** (integracao.md). Como quem trocou de celular, ou apagou o App AVX, pega um código novo. Sugestão: o titular
gera um código novo para a pessoa em Ajustes › Pessoas › a pessoa (J1a), que chega pelo compartilhar do celular dele,
como o convite (DEC-092): 1 ação a mais na J1a, sem tela nova.
