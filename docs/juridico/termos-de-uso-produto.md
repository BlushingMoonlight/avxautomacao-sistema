# Termos de Uso do produto AVX (rascunho para a revisão jurídica do Jean)

O rascunho dos Termos de Uso do **produto** AVX: a compra e a instalação, a garantia, a Central, o App AVX, o mordomo,
a mensalidade cobrada pelo Asaas, os sensores de segurança, o acesso da AVX às Centrais, o projeto da casa e o
"entregar a casa". Foi escrito em 03/12/2026 a partir da [lista jurídica](politica-e-termos.md), do fluxograma
(`docs/fluxo/`) e dos ADRs 0010 e 0013 do `saas-standards`. É o PR 22 do
[plano do projeto inteiro](../planos/projeto-inteiro.md), como rascunho.

**Para quem:** o Jean, que revisa este texto como tarefa jurídica dele (DEC-016) antes do primeiro cliente. Depois da
revisão, o texto vai ao site (`avxautomacao`) como página própria, com versão e data, e o contrato de cada venda passa a
citá-lo. A Política de Privacidade do produto está em
[politica-de-privacidade-produto.md](politica-de-privacidade-produto.md); os Termos do site continuam valendo só para o
site.

## Como ler este rascunho

As mesmas marcas da Política, que saem na versão publicada:

- `[Base: …]`: a decisão ou o ADR de onde a cláusula sai;
- **Risco registrado**: uma decisão do Jean com risco escrito na DEC, que o texto conta com clareza;
- **Decisão do Jean**: um ponto ainda não decidido, com a sugestão desta sessão;
- **Revisão jurídica**: um ponto decidido em que a forma ou a validade precisam da leitura do Jean como advogado.

> [!IMPORTANT]
> **Decisão do Jean:** se estes Termos ficam como página pública citada pelo contrato, ou se as cláusulas entram no
> próprio contrato de cada venda. **Sugestão:** os dois. O contrato traz o preço, os prazos e a casa, e cita estes Termos
> (com a versão) para o resto. Assim, uma mudança nos Termos vale para os contratos novos sem reescrever os antigos.

---

## 1. Quem somos e o que estes Termos cobrem

A AVX projeta, instala e mantém a automação da casa do cliente. Estes Termos valem para quem compra (o contratante),
para o titular e os moradores da casa que usam o App AVX e o mordomo, e para a incorporadora que compra para um
empreendimento. `[Base: DEC-005, DEC-025]`

> [!IMPORTANT]
> **Decisão do Jean:** a razão social, o CNPJ e o endereço da AVX. **Sugestão:** os mesmos do contrato, preenchidos na
> publicação.

## 2. As palavras destes Termos

- **Central:** o computador da casa, que roda a automação e guarda os dados dela. `[Base: DEC-006, DEC-121]`
- **App AVX:** o app no celular de quem mora na casa. `[Base: DEC-120, DEC-137]`
- **Mordomo:** o assistente da casa, que se chama "a casa" até os moradores darem outro nome. `[Base: DEC-008]`
- **Titular:** quem responde pela casa no App AVX; sempre há pelo menos um. `[Base: DEC-024]`
- **Morador:** quem o titular ou outro morador convidou. **Morador com limites:** a criança, que usa só os ambientes
  liberados pelo titular. `[Base: DEC-024, DEC-026]`
- **Mensalidade:** o serviço opcional que liga o mordomo na nuvem e o acesso de fora de casa. `[Base: DEC-011, DEC-032]`
- **Projeto da casa:** os aparelhos, os ambientes, as cenas de entrega e o gêmeo, que a AVX guarda para reinstalar a
  casa. `[Base: DEC-017]`
- **Entregar a casa:** apagar tudo da Central, a pedido do titular, para um novo dono. `[Base: DEC-012, DEC-038]`
- **Instalador credenciado:** o parceiro que a AVX credencia para instalar. `[Base: DEC-011, DEC-030]`

## 3. A proposta, o contrato e o pagamento

1. Antes da proposta, há uma visita técnica: na casa pronta, uma visita da AVX, sem custo; na casa em obra, um estudo a
   partir da planta. `[Base: DEC-099]`
2. A proposta vai em PDF, pelo e-mail da AVX, com a versão e a **validade de 15 dias**. `[Base: DEC-100]`
3. O aceite é o **contrato assinado** pela assinatura eletrônica do **gov.br**. Na incorporadora, assina o
   representante dela, e cada unidade é uma casa. `[Base: DEC-100, DEC-103, DEC-126]`
4. O projeto e a instalação são pagos com um **sinal na assinatura** e o **restante na entrega**, pelo **Asaas**. A
   mensalidade é à parte (seção 8). `[Base: DEC-011, DEC-101, DEC-125]`

> [!IMPORTANT]
> **Decisão do Jean:** os meios de pagamento (Pix, boleto ou cartão), o que acontece se o restante não for pago na
> entrega, e a multa e os juros de atraso. **Sugestão:** os meios ficam no PR da cobrança (DEC-125); no atraso do
> restante, a mensalidade só começa depois do pagamento, com a multa e os juros do Código Civil e do CDC. A garantia
> continua começando na data do termo de entrega (DEC-112), porque adiá-la mudaria essa decisão e é frágil no CDC.

> [!NOTE]
> **Revisão jurídica:** o direito de arrependimento (CDC, art. 49). A visita, a proposta por e-mail e a assinatura pelo
> gov.br acontecem fora do estabelecimento da AVX. **Sugestão:** dizer que o contratante pode desistir em 7 dias da
> assinatura, com a devolução do sinal, e conferir se a instalação já começada muda isso.

## 4. A instalação e a entrega

1. A instalação é feita por um instalador credenciado pela AVX, que vê e comanda só a casa que está instalando.
   `[Base: DEC-011, DEC-030]`
2. "Instalação sem obras, em média 7 dias úteis". `[Base: o padrão de marca do avxautomacao]`
3. A AVX prepara a Central na base dela antes de levar à casa. `[Base: DEC-110]`
4. Na entrega, o instalador mostra no App AVX um **código de entrega**, válido por 1 hora; o titular digita o celular e
   o código e passa a ser o titular. Se ele não puder estar na entrega, a AVX gera um código novo. `[Base: DEC-111]`
5. A entrega tem um **termo de entrega**, assinado pelo gov.br, com a lista dos aparelhos, das cenas de entrega e das
   automações. A data do termo é o começo da garantia, e o restante do pagamento vence nela. `[Base: DEC-112]`
6. **Incorporadora:** se a unidade fica pronta sem o morador final, a Central fica instalada e testada, sem titular, e a
   incorporadora assina o termo; a garantia começa nessa data. O morador final recebe o código de entrada quando a
   incorporadora o informar. `[Base: DEC-114, DEC-128]`

> [!NOTE]
> **Revisão jurídica:** o "em média 7 dias úteis" é a frase fechada do site, e não um prazo. **Sugestão:** o prazo de
> cada obra fica no contrato, e estes Termos dizem só que a média não é prazo.

## 5. A garantia

Os **5 anos de garantia com check-ups anuais inclusos** cobrem: `[Base: DEC-011, DEC-112]`

- os aparelhos do catálogo da AVX instalados por ela;
- a mão de obra da instalação;
- as atualizações testadas da Central;
- um check-up por ano.

Ficam **fora** da garantia: `[Base: DEC-049, DEC-011]`

- os aparelhos que o cliente já tinha e **não são do catálogo**: entram na casa se a Central os aceitar, **sem garantia
  da AVX**.

> [!IMPORTANT]
> **Decisão do Jean:** o resto do que fica fora (a DEC-011 diz que "o que fica fora vai escrito nos Termos", e isso
> ainda não foi decidido). **Sugestão:** o aparelho do catálogo comprado depois da entrega e instalado por
> quem não é credenciado (a DEC-049 só diz que a AVX o instala por credenciado, não que perde a garantia), mau uso, queda ou surto de energia da rede elétrica, umidade e água fora de
> aparelho feito para isso, mudança na instalação por quem não é da AVX ou credenciado, pilhas e baterias, e o
> roteador e a internet do cliente.

> [!NOTE]
> **Revisão jurídica:** a garantia legal (CDC, art. 26) corre junto com a contratual (art. 50). Conferir a redação para
> que os 5 anos sejam a garantia contratual, somada à legal, e não no lugar dela.

## 6. Quem usa a casa

`[Base: DEC-024, DEC-026, DEC-027, DEC-032, DEC-033, DEC-072, DEC-096, DEC-151]`

1. **O titular** convida moradores, tira moradores (e outro titular), passa a titularidade, dá os consentimentos da
   criança, assina a mensalidade e pede o "entregar a casa". Quem passa a titularidade continua como morador até o novo
   titular tirá-lo.
2. **O morador adulto** convida moradores, usa a casa, as cenas e o mordomo, cria cenas e, com a mensalidade, usa o
   acesso de fora.
3. **O morador com limites** (a criança) usa só os ambientes que o titular liberou, fala com o mordomo no App AVX e
   não convida ninguém. Não usa o WhatsApp, o acesso de fora, a porta, a fechadura nem o alarme.
4. O convite vale 7 dias e chega pelo compartilhar do celular de quem convida; a AVX não manda nada ao convidado.
   `[Base: DEC-092, DEC-096]`

O titular responde pelo uso da casa por quem ele convidou e por avisar hóspedes e funcionários (há um texto pronto para
isso no App AVX). `[Base: DEC-012, DEC-093]`

> [!NOTE]
> **Revisão jurídica:** a frase "o titular responde pelo uso de quem convidou". Conferir se cabe num contrato de
> consumo, ou se fica só como o dever de avisar.

## 7. O mordomo

`[Base: DEC-008, DEC-019, DEC-046, DEC-084, DEC-086]`

1. O mordomo avisa, sugere e age nas regras que o titular ligou e nas automações da instalação. As automações da
   instalação rodam desde a entrega, e o titular desliga as que não quiser no App AVX.
2. Porta, fechadura e alarme **sempre pedem confirmação** do morador. Pelo WhatsApp, o mordomo não abre porta,
   fechadura nem alarme. `[Base: DEC-008, DEC-018, DEC-094]`
3. Uma cena que o mordomo cria a partir da rotina só roda sozinha depois do sim do titular.
4. Toda ação do mordomo se desfaz em 1 toque. Se ele erra ou cai, a casa segue normal.
5. Ele cuida só da casa; para outros assuntos, diz que cuida só da casa.
6. Ele **nunca** faz o "entregar a casa", tira um morador, passa a titularidade, dá ou retira consentimentos, assina ou
   cancela a mensalidade nem desliga a sirene. Para essas, diz o caminho no App AVX.
7. O mordomo usa a OpenAI, com o consentimento de cada pessoa (a Política, seção 7).

> [!WARNING]
> **Risco registrado (DEC-018):** o mordomo pelo WhatsApp usa um canal **não oficial** (a Evolution), que o WhatsApp
> pode bloquear a qualquer momento. Se isso acontecer, o mordomo continua pelo App AVX.

> [!NOTE]
> **Revisão jurídica:** um assistente de IA pode errar. **Sugestão:** dizer que as respostas do mordomo não substituem a
> conferência do morador nas ações que importam (porta, alarme, sensores) e que a AVX responde pelo que o mordomo
> comandar na casa dentro das regras ligadas pelo titular, nos limites do CDC.

## 8. A mensalidade

`[Base: DEC-011, DEC-032, DEC-060, DEC-125, DEC-135, DEC-146]`

1. A mensalidade é **opcional** e paga pelo **titular**, pelo Asaas.
2. Ela liga o **mordomo na nuvem** e o **acesso de fora de casa** (para o titular e os moradores adultos).
3. A regra de **chegar e sair** usa o acesso de fora: **sem a mensalidade, ela não funciona**, e o App AVX mostra o
   motivo na própria regra. As outras regras funcionam sem a mensalidade.
4. Quando a mensalidade para, o mordomo na nuvem e o acesso de fora daquela casa param; quando volta, voltam. A casa
   segue funcionando.
5. O "entregar a casa" cancela a assinatura daquela casa. `[Base: DEC-134]`

> [!IMPORTANT]
> **Decisão do Jean:** o valor da mensalidade e onde ele fica escrito, quantos dias de atraso até parar, como o titular
> cancela e o reajuste. **Sugestão:** o valor fica na proposta e no App AVX, não nestes Termos; para depois de 10 dias
> de atraso, com aviso ao titular antes; o cancelamento é no App AVX, a qualquer hora, valendo no fim do mês pago; o
> reajuste é anual, por um índice escrito, com aviso de 30 dias.

## 9. Os sensores de segurança

`[Base: DEC-046, DEC-051, DEC-062, DEC-073, DEC-075]`

1. Os sensores de fumaça, gás, inundação e abertura, a sirene e o alarme vêm prontos da instalação e funcionam desde a
   entrega.
2. Quando um sensor dispara, a Central toca a **sirene da casa na hora**, sem depender de internet nem do mordomo, e
   avisa **todos os moradores adultos** assim que houver internet. Esse aviso **não pode ser desligado**.
3. O titular **pode desligar a sirene**.

> [!WARNING]
> **Risco registrado (DEC-062):** **com a sirene desligada, ninguém dentro da casa ouve o alerta** numa emergência
> (fumaça, gás, inundação), e o aviso no celular depende de internet.

> [!WARNING]
> **Risco registrado (DEC-073, DEC-075):** **ninguém testa os sensores de segurança, a sirene nem o aviso**: nem o
> instalador na entrega, nem a casa sozinha depois. Um sensor com defeito, uma sirene que não toca ou um aviso que não
> sai só aparecem no dia de um incêndio, de um vazamento ou de uma invasão.

> [!NOTE]
> **Revisão jurídica, sobre os dois riscos acima:** o fornecedor responde pelo defeito do serviço independentemente de
> culpa (CDC, art. 14), e a cláusula que exonera ou atenua essa responsabilidade é nula (art. 25 e art. 51, I). Contar
> o risco ao cliente não tira a responsabilidade da AVX se o sensor que ela instalou falhar. **Sugestão:** escrever o
> risco como informação clara (art. 6º, III), recomendar que o titular teste a sirene e os sensores todo mês, e
> dizer que os sensores da AVX **não substituem** o detector exigido pelo condomínio, pelos bombeiros ou pela norma do
> imóvel. A decisão de não testar continua do Jean; esta sessão só aponta o ponto.

## 10. A casa sem internet

A casa funciona sem internet: os aparelhos, as cenas, as regras, o histórico e a sirene. **Param** o mordomo na nuvem,
o acesso de fora, os avisos no celular, o WhatsApp, a regra de chegar e sair e o acesso da AVX. O mordomo pelo App AVX
dentro de casa precisa só da internet da casa, porque vai direto da Central à OpenAI.
`[Base: DEC-015, DEC-136; ADR 0013, item 6]`

Quando a casa cai, a AVX avisa pelo WhatsApp quem escreve ao mordomo, com uma frase pronta. `[Base: DEC-088, DEC-139]`

> [!WARNING]
> **Risco registrado (ADR 0013, Consequências):** se o servidor da AVX ou o túnel caírem, param o acesso de fora, os
> avisos no celular e o WhatsApp **de todas as casas ao mesmo tempo**; a casa e o mordomo pelo App AVX continuam.

## 11. O acesso da AVX à Central

1. A Central disca para fora, por um túnel só da AVX; **nenhuma porta é aberta no roteador** da casa.
   `[Base: DEC-010, DEC-023; ADR 0010, itens 1 e 2]`
2. Pelo túnel, a AVX recebe os sinais técnicos da Central (ligada, espaço, temperatura, versão, internet), manda as
   atualizações e repassa o acesso de fora, os avisos e o WhatsApp. `[Base: DEC-010, DEC-141; ADR 0013, item 2]`
3. O **suporte** da AVX entra na Central **para consertar**, sem comandar a casa nem falar com o mordomo. A **venda**
   não chega às casas. `[Base: DEC-029, DEC-130]`
4. Se a Central fica 24 horas sem sinal, a AVX vê no painel dela; o titular não é avisado pela AVX, porque a casa segue
   funcionando e o App AVX mostra a saúde da Central. `[Base: DEC-131]`

> [!WARNING]
> **Risco registrado (DEC-010, DEC-016; ADR 0010, Consequências):** **o titular não pode cortar o acesso da AVX à
> Central.** O único jeito de desfazer o acesso é o "entregar a casa", que remove a Central do túnel. A cláusula pode
> ser vista como **abusiva** pelo Código de Defesa do Consumidor, e o titular dos dados pode **se opor ao tratamento**
> pela LGPD. Pela DEC-016, o texto não usa "por contrato" como explicação.

> [!WARNING]
> **Risco registrado (DEC-041; ADR 0010, item 6):** **entrar numa Central não deixa registro.** O titular não fica
> sabendo quando a AVX entra, e a AVX não tem como provar o que fez numa disputa.

> [!NOTE]
> **Revisão jurídica, sobre os dois riscos acima:** o CDC considera nula a cláusula que coloca o consumidor em
> desvantagem exagerada (art. 51, IV, e § 1º), e a LGPD dá ao titular o direito de se opor (art. 18, § 2º) e pede o
> registro das operações (art. 37). Pontos para o Jean pesar: (a) dizer **para que** o acesso serve (o suporte, as
> atualizações de segurança e a garantia), e que sem ele a AVX não consegue cumprir a garantia; (b) dizer o que o
> suporte **não faz** (não comanda, não fala com o mordomo, não lê o histórico); (c) a ausência de registro, que deixa
> a AVX sem prova a favor dela numa disputa. Esta sessão não muda as decisões; só aponta os pontos.

## 12. Se a Central falhar

1. A AVX guarda o **projeto da casa** e, com ele, reinstala a casa **como foi entregue**: prepara uma Central nova na
   base e manda um instalador numa visita. `[Base: DEC-017, DEC-132]`
2. **O que a família criou depois da entrega e o histórico se perdem**, porque não há cópia do banco da casa fora dela.
   `[Base: DEC-017]`
3. O histórico fica na Central **até o disco encher**; aí ela apaga sozinha o mais antigo. `[Base: DEC-037, DEC-047]`

> [!WARNING]
> **Risco registrado (DEC-017, DEC-047):** se o disco da Central morrer, o histórico e o que a família criou depois da
> entrega (cenas, regras, ajustes) **se perdem**. Quando o disco enche, a Central apaga sozinha o histórico mais antigo.

> [!IMPORTANT]
> **Decisão do Jean:** quem paga a Central nova quando o disco morre dentro da garantia. **Sugestão:** a AVX, porque a
> Central é aparelho do catálogo (seção 5).

## 13. Atualizações

Toda versão nova da Central roda primeiro na casa de teste da AVX por pelo menos 7 dias, e então vai para todas as
Centrais de uma vez, de madrugada, no horário de cada casa. Cada Central guarda a versão anterior e volta para ela
sozinha se a nova não subir certo. `[Base: DEC-010, DEC-127, DEC-133]`

> [!NOTE]
> **Revisão jurídica:** a atualização é feita pela AVX, sem o titular escolher a hora. Conferir se estes Termos precisam
> dizer que uma atualização pode mudar uma função, e como a AVX avisa.

## 14. Aparelhos novos e mudanças na casa

1. Os aparelhos do catálogo comprados depois da entrega são instalados por um instalador credenciado, com o acesso
   aberto pela AVX só para aquela visita. `[Base: DEC-049]`
2. O titular pode renomear ambientes e aparelhos; a mudança atualiza o projeto da casa guardado pela AVX.
   `[Base: DEC-113]`

## 15. O "entregar a casa"

`[Base: DEC-012, DEC-029, DEC-038, DEC-043, DEC-050, DEC-086, DEC-134, DEC-146, plano do projeto da casa]`

1. Quando o titular cancela, muda ou vende o imóvel, ele pede o "entregar a casa" no App AVX. O mordomo não faz esse
   pedido.
2. A AVX faz o reset em **até 15 dias**; enquanto espera, o titular vê o pedido e **pode desistir**.
3. O reset **apaga tudo da Central**, inclusive as cenas de entrega, apaga as conversas daquela casa na Evolution e os
   resumos dos números, apaga a chave da OpenAI daquela Central, cancela a mensalidade, tira os sinais técnicos do
   servidor e **remove a Central do túnel**.
4. **Fica na AVX:** o projeto da casa, para reinstalar se precisar, e o cadastro, pelos prazos da Política.
5. A Central volta para o novo titular com uma chave nova no túnel e o projeto da casa recarregado. Se a casa mudou,
   vai um instalador.

> [!IMPORTANT]
> **Decisão do Jean:** o reset apagar os resumos dos números (o item 3) foi aprovado com o plano do projeto da casa em
> 03/12/2026. O registro e a mudança no fluxograma ficam para a sessão principal; este texto já está escrito assim.

## 16. Responsabilidades

> [!IMPORTANT]
> **Decisão do Jean:** a seção inteira. **Sugestão:** (a) a AVX responde pelo projeto, pela instalação e pelos
> aparelhos do catálogo, nos limites do CDC; (b) não responde pela internet e pelo roteador do cliente, pelos serviços
> de terceiros fora do controle dela (a OpenAI, o WhatsApp, a Apple ou o Google, o Asaas) nem pelos aparelhos que não
> são do catálogo; (c) o cliente cuida do acesso ao próprio celular e não passa o código de entrada a ninguém.

> [!NOTE]
> **Revisão jurídica:** no contrato de consumo, a limitação de responsabilidade tem os limites do art. 25 e do art. 51,
> I, do CDC. Conferir cada item da sugestão contra eles.

## 17. Mudanças nestes Termos

Quando estes Termos mudarem, a AVX avisa o titular no App AVX e por e-mail antes de a versão nova valer. Cada versão
tem um número e uma data no topo.

> [!IMPORTANT]
> **Decisão do Jean:** quanto tempo antes a AVX avisa, e se o titular pode cancelar a mensalidade sem custo se não
> aceitar. **Sugestão:** 30 dias, e sim.

## 18. Lei e foro

> [!NOTE]
> **Revisão jurídica:** a lei brasileira e o foro do domicílio do consumidor (CDC, art. 101, I); para a incorporadora,
> que não é consumidora, o foro da sede da AVX.

## 19. Contato

O atendimento é pelo `sac@avxautomacao.com.br`; os assuntos de dados, pelo `privacidade@avxautomacao.com.br`.
`[Base: DEC-012, DEC-063]`

---

## O que falta para publicar

1. A revisão jurídica do Jean, ponto por ponto.
2. As decisões marcadas como "Decisão do Jean".
3. A página no site (`avxautomacao`), com a versão e a data, e o contrato da venda citando a versão.
