# Questões abertas

O que falta o Jean decidir para o fluxograma começar, juntado de todos os documentos. É a lista de trabalho da etapa 1
da Fase 1 (Issue #1).

Como funciona:

- cada questão tem um número (`Q-NNN`), o documento de onde veio e uma sugestão;
- a sugestão é só um ponto de partida: o Jean pode responder "sim", "não" ou outra coisa;
- quando o Jean responde, a resposta vira uma decisão (`DEC-NNN` em [decisoes.md](decisoes.md)) e a questão sai
  daqui, no mesmo PR.

Próximo número livre: **Q-037**. As respondidas ficam na seção "Respondidas", no fim, e o número
nunca é reusado.

Entre parênteses, o documento de onde a questão veio.

## 1. Quem é o cliente

- **Q-001** (visao) Quem compra: o dono do imóvel, a incorporadora, o arquiteto ou os três? O formulário do site já
  separa "Projeto Residencial", "Incorporadora / Multiunidades" e "Parceria Arquiteto / Designer".
  *Sugestão:* o produto é desenhado para o **morador** de alto padrão; incorporadora e arquiteto são canais de venda e
  entram no fluxo só onde tocam o produto (a entrega do imóvel, o projeto).
- **Q-002** (visao) Quem usa dentro da casa e o que cada um pode: titular, família, crianças, idosos, funcionários,
  hóspedes, o síndico ou a administração do prédio?
  *Sugestão:* quatro papéis: **titular** (tudo), **morador** (tudo menos acessos e segurança), **convidado** (ambientes
  e cenas liberados, com prazo) e **funcionário** (ambientes e horários liberados). Crianças são moradores com limites.
- **Q-003** (visao) Casa pronta ou em obra? O site promete "instalação sem obras, em média 7 dias úteis", e o
  formulário tem "Estudo de Viabilidade (a partir da planta)".
  *Sugestão:* o fluxograma cobre os dois, com **casa pronta (sem obras)** como caminho principal.
- **Q-004** (visao) O formulário aceita loja, escritório, hotel, indústria, galpão e silo. O produto (mordomo e gêmeo)
  vale para eles?
  *Sugestão:* a Fase 1 desenha só **residencial**; os outros tipos continuam como projeto sob medida, fora do produto.

## 2. O que a casa tem

- **Q-005** (visao) Os produtos do site (AVX-Touchpad, AVX-H&T, AVX-MMWave, AVX-IP, AVX-Curtain, AVX-Socket,
  AVX-Pro-Server) são aparelhos de fabricantes escolhidos pela AVX, com a marca AVX no projeto, ou hardware próprio?
  Quais protocolos (Zigbee, Z-Wave, Wi-Fi, Thread/Matter, KNX)?
  *Sugestão:* aparelhos de mercado escolhidos e testados pela AVX, de preferência **Zigbee e Matter** (funcionam sem
  nuvem), com a lista fechada num catálogo do fluxograma.
- **Q-006** (visao) A "Central de Controle" (AVX-Pro-Server) é o Raspberry com o Home Assistant?
  *Sugestão:* sim: no fluxograma, "a Central" é o Raspberry da casa.
- **Q-007** (visao) Câmeras entram no produto? O site diz do radar "Sem câmeras, sem invasão" e cita Ring e Arlo como
  compatíveis.
  *Sugestão:* câmera só se o cliente pedir, com a imagem **gravada e processada na casa**, nunca enviada à nuvem pela
  AVX.
- **Q-008** (visao) O gêmeo digital 3D nasce de onde: da planta do arquiteto, de um escaneamento (o LiDAR do iPad) ou
  de um desenho feito pela AVX?
  *Sugestão:* a AVX monta o gêmeo a partir da planta do projeto, conferido na instalação; o morador não desenha nada.
- **Q-009** (visao) Onde o morador usa o gêmeo e o mordomo: no App AVX (celular e iPad), num painel fixo na parede,
  na TV? E o keypad físico (AVX-Touchpad) continua sendo o jeito principal no dia a dia?
  *Sugestão:* **interruptor e keypad sempre funcionam**, mesmo com tudo fora do ar; o App AVX é o lugar do gêmeo e do
  mordomo; painel de parede é opcional, com a mesma árvore do app.

## 3. O que o mordomo faz

- **Q-010** (visao) O que o mordomo faz sozinho e o que pergunta antes?
  *Sugestão:* três níveis: **avisa** (conta o que aconteceu), **sugere** (propõe e espera o sim) e **age** (só dentro
  de regras que o titular ligou). Porta, fechadura e alarme **sempre** pedem confirmação.
- **Q-011** (visao) Como o morador fala com o mordomo: texto no app, voz própria no app, ou pelas assistentes de
  mercado (Alexa, Google Home, HomeKit, que o site cita como compatíveis)? WhatsApp entra?
  *Sugestão:* texto e voz **dentro do App AVX**; as assistentes de mercado continuam comandando cenas, sem o mordomo;
  **sem WhatsApp** (o canal não é local e o site nunca o usa).
- **Q-012** (visao) O mordomo tem nome e personalidade? Fala como "a casa" ("A casa que age.") ou como uma pessoa?
  *Sugestão:* sem nome próprio: ele é **"a casa"**, em linguagem discreta, no tom da marca. Nome decidido depois, na
  pesquisa de marca, se o Jean quiser.
- **Q-013** (visao) O mordomo aprende a rotina da casa e cria cenas sozinho?
  *Sugestão:* ele **sugere** cenas a partir do que se repete (ex.: luz baixa todo dia às 22h) e só cria com o sim do
  titular.
- **Q-014** (visao) O que acontece quando o mordomo erra, não entende ou está fora do ar?
  *Sugestão:* a casa segue funcionando pelas cenas e pelos interruptores; o mordomo diz que não entendeu e oferece as
  cenas mais próximas; toda ação dele pode ser desfeita em um toque.

## 4. O que roda na casa e o que roda na nuvem

- **Q-015** (visao) Onde roda a IA do mordomo? Um Raspberry não roda bem um modelo de linguagem grande.
  *Sugestão:* **comandos, cenas e automações 100% locais** (vale o claim); a conversa livre usa um modelo na nuvem,
  mandando só o mínimo (o pedido e o estado necessário, sem nome nem endereço), e o titular pode desligar.
- **Q-016** (visao) O que sai da casa: cópia do banco, atualizações, notificações no celular, acesso pelo app fora de
  casa?
  *Sugestão:* sai só (1) a cópia cifrada do banco, (2) os sinais técnicos de saúde da Central e (3) o caminho para o
  app falar com a casa de fora; nada de histórico de presença ou rotina.
- **Q-017** (visao) Qual hardware fica na casa: Raspberry Pi 5, com quanta memória, cartão ou SSD, nobreak?
  *Sugestão:* Raspberry Pi 5 de 8 GB com **SSD** (cartão de memória se desgasta com as gravações do banco), nobreak pequeno e rádio Zigbee
  dedicado; o modelo exato fica para a pesquisa técnica.
- **Q-018** (visao) A cópia do Postgres local: para onde vai, cifrada com a chave de quem, e quem pode abrir?
  *Sugestão:* cópia diária **cifrada na própria casa** com uma chave do cliente guardada também pela AVX num cofre,
  enviada a um armazenamento da AVX; restaurar só com pedido do titular.
- **Q-019** (visao) O Postgres local guarda o quê? O Home Assistant tem o histórico dele (o "recorder").
  *Sugestão:* o histórico do Home Assistant passa para o Postgres local, e as tabelas do mordomo e do gêmeo ficam no
  mesmo banco, em esquema próprio.

## 5. Como a AVX cuida da frota de Raspberrys

- **Q-020** (visao) Como a AVX acessa cada Central para suporte: VPN (WireGuard ou Tailscale), o acesso remoto do
  Home Assistant (Nabu Casa) ou um túnel? (Vira ADR no `saas-standards`.)
  *Sugestão:* VPN própria com chave por casa, **fechada por padrão**: abre só com o aceite do titular no app, por
  tempo limitado, com registro de quem entrou.
- **Q-021** (visao) Quem atualiza o Home Assistant, o sistema e o mordomo, e quando?
  *Sugestão:* a AVX testa numa casa de teste e libera em ondas, numa janela combinada com o cliente; nada atualiza
  sozinho de madrugada sem teste.
- **Q-022** (visao) Como a AVX sabe que uma Central está doente (desligada, disco cheio, quente, sem internet)?
  *Sugestão:* um painel da AVX que recebe **só sinais técnicos** (ligada, espaço, temperatura, versão), nunca o que
  acontece na casa.
- **Q-023** (visao) O cliente pode cortar o acesso da AVX de vez? Isso mexe na garantia?
  *Sugestão:* pode, por um ajuste no app; a garantia continua, mas o check-up anual passa a ser presencial.

## 6. Preço e modelo de venda

- **Q-024** (visao) Como a AVX cobra: projeto e instalação de uma vez, mensalidade, ou os dois?
  *Sugestão:* projeto e instalação pagos uma vez; **mensalidade opcional** para o mordomo na nuvem, o acesso de fora e
  a cópia do banco. Sem mensalidade, a casa funciona igual dentro dela.
- **Q-025** (visao) O que cobrem os "5 anos de garantia com check-ups anuais inclusos": aparelhos, mão de obra,
  software, atualizações?
  *Sugestão:* aparelhos e mão de obra da instalação, as atualizações testadas e um check-up por ano; o que fica fora,
  escrito nos Termos.
- **Q-026** (visao) Quem instala: equipe própria ou instaladores parceiros credenciados?
  *Sugestão:* equipe própria no começo; o fluxograma já prevê o papel "instalador" com acesso só à casa em obra.
- **Q-027** (visao) O simulador do site ("Solicitar proposta" no catálogo) vira proposta como, e por quem?
  *Sugestão:* fica como está na Fase 1 (o pedido chega à equipe pelo formulário); o fluxograma começa **na casa
  vendida**, da instalação em diante.
- **Q-028** (visao) O formulário do site passa pelo workflow 41 do RXSync e avisa no Telegram. O produto precisa de um
  cadastro de clientes próprio (CRM)?
  *Sugestão:* não na Fase 1. O formulário continua como está (é recurso compartilhado); o cadastro de clientes entra
  no fluxograma da frota, sem mexer no workflow 41.

## 7. LGPD

- **Q-029** (visao) Quem é o controlador do dado da casa? O morador usando a própria casa fica fora da LGPD (art. 4º,
  I), mas a AVX trata dados quando faz suporte, guarda a cópia ou leva a conversa ao mordomo na nuvem.
  *Sugestão:* a AVX é **controladora** do que ela trata (cadastro, suporte, cópia, nuvem); o que fica só na Central é
  do morador. Escrever isso na Política no PR do site que trouxer o produto.
- **Q-030** (visao) Quais dados são sensíveis no produto: voz, imagem, biometria de fechadura, presença, rotina, quem
  dorme onde?
  *Sugestão:* tratar todos como sensíveis: ficam na casa; o que sair dela pede consentimento específico, um por
  finalidade.
- **Q-031** (visao) Quem é o encarregado de dados (DPO)? O canal público já é `privacidade@avxautomacao.com.br`.
  *Sugestão:* o Jean, até a AVX ter alguém dedicado.
- **Q-032** (visao) O que acontece com os dados quando o cliente cancela, muda ou vende o imóvel?
  *Sugestão:* um passo "entregar a casa": apaga contas, histórico, vozes e o gêmeo pessoal, desfaz o acesso da AVX e
  deixa a Central pronta para o novo dono; a cópia na AVX some no mesmo dia.
- **Q-033** (visao) Hóspedes e funcionários são percebidos pelo radar e pelos sensores. Como eles ficam sabendo?
  *Sugestão:* o titular recebe um texto pronto de aviso para hóspedes e funcionários; o produto não identifica pessoas,
  só presença no ambiente.
- **Q-034** (visao) Se a conversa do mordomo usar IA na nuvem (Q-015), de qual empresa, e em que país?
  *Sugestão:* escolher na pesquisa técnica, preferindo quem não treina com os dados e tem contrato de tratamento; se
  for fora do Brasil, dizer na Política (transferência internacional).
- **Q-035** (visao) Crianças em casa: o mordomo fala com elas? Guarda a voz delas?
  *Sugestão:* criança é morador com limites (Q-002); a voz não é guardada de ninguém, só o texto do pedido, e só pelo
  tempo de cumprir.

## 8. O método do fluxo

- **Q-036** (fluxo/LEIA-ME) A meta de toques. No Boora, o que é de todo dia fica a 1 ou 2 toques e o resto a até 3.
  *Sugestão:* na AVX, mais rígida, porque acender a luz não pode dar trabalho: o que é de **todo dia** (luz, cena,
  clima, cortina) a **1 toque ou 1 frase**; o de toda semana, a até 2; o resto, a até 3.

## Respondidas

Cada questão respondida fica aqui, com a decisão que a respondeu (`- Q-NNN → DEC-NNN`), para o número nunca ser
reusado. Nenhuma ainda.
