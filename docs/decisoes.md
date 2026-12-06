# Decisões

Toda decisão do produto AVX, da mais nova para a mais antiga. O próximo número entra **no topo**. Decisão que muda
outra marca a antiga como "substituída por DEC-NNN". PRs e Issues citam o número. Decisão transversal (que vale para
vários SaaS) é ADR no `saas-standards`, e o ADR vence a DEC.

Próximo número livre: **DEC-221**.

## DEC-220 — A Evolution da AVX não grava as conversas

Resposta do Jean de 06/12/2026, registrada em 06/12/2026. Responde à Q-213. Em vez de apagar depois, a Evolution da AVX
**não grava** as conversas do WhatsApp. Substitui em parte a DEC-036, a DEC-043, a DEC-052, a DEC-061, a DEC-164 e a
DEC-169 no que elas dizem da Evolution guardar a conversa, as fotos e os avisos. Conferido no código da Evolution v2.3.8
em 06/12/2026 (a página de variáveis da documentação estava fora do ar nesse dia):

- **as variáveis da Evolution da AVX** (no projeto `avx` do Dokploy): `DATABASE_SAVE_DATA_NEW_MESSAGE`,
  `DATABASE_SAVE_MESSAGE_UPDATE`, `DATABASE_SAVE_DATA_CHATS`, `DATABASE_SAVE_DATA_CONTACTS`,
  `DATABASE_SAVE_DATA_HISTORIC`, `DATABASE_SAVE_DATA_LABELS`, `DATABASE_SAVE_IS_ON_WHATSAPP` e `DATABASE_DELETE_MESSAGE`
  em `false`; só `DATABASE_SAVE_DATA_INSTANCE` em `true`, porque sem ela a Evolution perde a ligação com o WhatsApp a
  cada reinício. No código, a variável que não está escrita vale `false`, e o modelo da Evolution traz todas em `true`:
  por isso todas ficam escritas;
- **o que mais grava ou recebe o conteúdo** fica desligado: o Chatwoot, o S3, as integrações de robô da própria
  Evolution (OpenAI, Typebot, Dify, n8n e EvoAI), a telemetria e o `LOG_LEVEL` só com `ERROR,WARN,INFO,LOG`. A Evolution
  escreve cada mensagem recebida na saída do contêiner, qualquer que seja o `LOG_LEVEL`: por isso o contêiner dela fica
  **sem registro** (o `logging` do Compose em `none`), e, para investigar uma falha, o Jean liga por um tempo e desliga
  de novo;
- **o áudio** chega no próprio aviso da mensagem (`base64: true` no webhook da instância), sem passar pelo banco da
  Evolution, e o n8n não guarda as execuções (DEC-056). A resposta sai pelo `sendText` e pelo `sendMedia`, que funcionam
  sem gravar;
- **o que o mordomo perde:** nada do que ele usa. A conversa dele fica na Central (`avx.falas`, DEC-216), e a Evolution
  só entrega. Saem as buscas da própria Evolution (mensagens, conversas e contatos antigos), o histórico de "entregue" e
  "lido", as etiquetas e o cache de "este número tem WhatsApp", que nada da AVX usa. Risco aceito: quando o celular de
  quem recebe pede que uma mensagem seja mandada de novo, a Evolution não a tem guardada, e a pessoa pode ver, às vezes,
  "Aguardando mensagem"; o mordomo responde de novo se ela perguntar de novo;
- **o que fica:** a conversa no WhatsApp do celular da pessoa, que é dela, e o que a Meta guarda para entregar as
  mensagens. Pelo WhatsApp, a foto pedida fica na conversa do celular de quem pediu, não na Evolution;
- **a rede de segurança:** o workflow que apaga no banco da Evolution o que tenha sido gravado antes das variáveis (o
  "entregar a casa", quem sai, quem retira o consentimento e, uma vez por semana, a conferência) entra junto com o
  workflow do WhatsApp, quando o n8n estiver no túnel. O passo do Jean está em
  [`planos/projeto-proprio.md`](planos/projeto-proprio.md), seção 3.

## DEC-219 — O mordomo pelo WhatsApp na Central: o número conhecido, os dois consentimentos e o sim por texto

Decisão técnica da sessão, de 06/12/2026, o PR 6 do [plano do mordomo](planos/mordomo.md), com o
[`mordomo.md`](fluxo/mordomo.md) (seções 2 e 8) e a [`arquitetura.md`](fluxo/arquitetura.md):

- **a Central atende o WhatsApp** pelo caminho do servidor (`POST /avx/v1/servidor/whatsapp`, só pelo túnel e com a
  chave do servidor): o n8n repassa o número, o texto ou a voz (até 2 MB, como no App AVX) e devolve à Evolution a
  resposta em texto e, quando a pessoa pediu, a foto, que pelo WhatsApp fica na conversa (DEC-052);
- **só o titular e o morador adulto** com o consentimento das mensagens e o do mordomo (DEC-039, DEC-166) são
  atendidos; o número desconhecido, a criança e quem não consentiu voltam como "desconhecido", e o n8n manda a frase
  neutra, sem nada da casa (DEC-028). O número se compara pelo DDD e pelos 8 últimos dígitos (o WhatsApp manda com o
  55 e, nos números antigos, sem o nono dígito); dois iguais na casa contam como desconhecido, e
  sem o 55 o número não é atendido (não é do Brasil). O número não vai à OpenAI. Quem a pessoa é, no WhatsApp, vem do
  celular escrito no convite ou na entrega, que o link do código não confirma: basta porque só o dono daquele WhatsApp
  manda mensagem dele, e os consentimentos são dados no App AVX;
- **pelo WhatsApp**, as ferramentas são as do canal: nunca a porta, o alarme, o nome de um ambiente, o convite nem as
  regras (DEC-018, DEC-081, DEC-082). O sim de uma cena nova vem por texto ("sim", "pode", "não"), e só vale o sim
  perguntado pelo próprio WhatsApp; um "sim" sem nada esperando vai ao mordomo como pedido. Com a OpenAI fora do ar,
  ele responde a frase pronta da DEC-088;
- **o que falta, no n8n**, entra quando o n8n estiver no túnel: o workflow que recebe da Evolution, o resumo de cada
  número para as frases prontas da casa que caiu (DEC-091), o aviso ao titular da tentativa de um número desconhecido
  (com os avisos) e o apagar da conversa na Evolution, que espera a Q-213.

## DEC-218 — A chave do mordomo chega à Central pelo caminho do servidor e fica no `.storage`

Decisão técnica da sessão, de 06/12/2026, o PR 5 do [plano do mordomo](planos/mordomo.md), com a DEC-146:

- **a Central recebe a chave** pelo caminho do servidor (`POST /avx/v1/servidor/chave-mordomo`, só pelo túnel e com a
  chave do servidor, como a mensalidade): `{"chave": "..."}` liga ou troca o mordomo na hora, e `{"chave": null}` apaga
  e desliga. A resposta diz só se ele ficou ligado; a chave nunca volta, nunca vai a log e só passa se tiver o formato
  de uma chave da OpenAI;
- **a chave fica no `.storage` do Home Assistant** (`avx_mordomo`, só legível pelo próprio Home Assistant), fora do
  banco da casa, do App AVX e de qualquer tela, e volta sozinha quando a Central reinicia; o apagar também fica
  guardado, e a Central reiniciada segue desligada. A do `secrets.yaml` (`chave_mordomo`) vale só na bancada, quando o
  servidor nunca mandou nada;
- **quem manda é o n8n**, que cria a conta de serviço do projeto do mordomo com o nome feito do código da Central
  (`central-AVX-1234`, nunca o do cliente) e apaga quando a mensalidade para, a casa é entregue ou a Central é roubada.
  Esse workflow (da faixa 20) entra quando o n8n estiver no túnel e a credencial da API de administração existir no n8n:
  sem a credencial, a Action "Publicar no banco e no n8n" pararia sem publicar nada.

## DEC-217 — A voz e a foto do mordomo: 60 segundos, nada guardado e ninguém reconhecido

Decisão técnica da sessão, de 06/12/2026, o PR 4 do [plano do mordomo](planos/mordomo.md), com as escolhas da DEC-215:

- **a voz** é gravada no celular só depois do toque em "Falar" (o iPhone só abre o microfone num toque), no formato que
  ele sabe (MP4 no iPhone, WebM no Android), a 64 kbps, até 60 segundos; vai à Central no "Enviar", em base64, e de lá
  ao `gpt-transcribe`, com um pedido de português. O áudio vive só na memória: o "Cancelar" e o sair da tela jogam fora
  e fecham o microfone, e nem o App AVX nem a Central guardam. Na conversa fica só o texto (DEC-020);
- **o tamanho:** a Central aceita até 2 MB no pedido ao mordomo (60 segundos passam longe disso) e 64 KB nos outros; o
  portão segue a mesma conta, só nesse caminho, e espera a resposta até 2 minutos (a voz, a conversa e a foto num pedido
  só); o que passa disso volta recusado antes de chegar à OpenAI;
- **a foto** sai da câmera pelo Home Assistant só quando a pessoa pede (em Segurança ou na conversa), só das câmeras que
  ela vê, com o consentimento do mordomo e a mensalidade; vai à OpenAI com `detail: low` e volta ao App AVX só na
  resposta, em JPEG, PNG ou WebP, até 3 MB. Nem a Central nem o App AVX guardam: ao sair da tela, ela some (DEC-070);
- **ninguém é reconhecido:** a instrução da foto manda dizer só "uma pessoa", nunca quem é, e não inventar o que não dá
  para ver (DEC-012, DEC-014);
- **o App AVX só mostra imagem** quando a Central manda uma imagem em base64; qualquer outra coisa vira o lugar vazio da
  foto. Sem o microfone (sem permissão ou sem HTTPS), o "Enviar" responde que o microfone não gravou nada, e o pedido
  escrito segue funcionando.

## DEC-216 — O mordomo por texto na Central: o contexto, as ferramentas, o sim, a conversa e "A casa agiu"

Decisão técnica da sessão, de 06/12/2026, o PR 3 do [plano do mordomo](planos/mordomo.md), com as escolhas da DEC-215:

- **o que vai à OpenAI** é montado pela Central, só com o que a pessoa que pede vê e só com o da lista fechada (o
  [`dados.md`](fluxo/dados.md), seção 9): os ambientes, os aparelhos e as cenas; para os adultos, as portas, o alarme,
  as regras, as últimas 10 linhas de "A casa agiu" (sem quem pediu), as pessoas, a lista do que o mordomo lembra de
  quem pede e as últimas 20 falas dela. Quem não deu o consentimento do mordomo e a criança vão como "um morador",
  também dentro do nome de um ambiente (DEC-166, DEC-176); o pedido da criança vai sem nome, sem lista e sem histórico,
  e ela vê só os ambientes liberados (DEC-173). O celular de ninguém vai;
- **as ferramentas** são só as do papel e do canal: ligar uma cena, mexer num aparelho, lembrar e mostrar o caminho
  (todos); desfazer e criar uma cena (titular e morador); a porta e o alarme (titular e morador, só no App AVX);
  renomear um ambiente (o titular, só no App AVX). Cada uma passa pela mesma trava de um toque no App AVX;
- **o sim** (a porta, o alarme, o nome de um ambiente e a cena nova) é perguntado com a frase escrita pela Central, e
  o botão faz o que a Central guardou, nunca o que o texto do modelo disse; vale 5 minutos e uma vez; um pedido por vez
  espera o sim;
- **a conversa** fica no `avx.falas` (o `006_conversa.sql`), de cada pessoa, até ela apagar, sair da casa ou o
  entregar a casa; **"A casa agiu"** fica no `avx.agiu`, com como os aparelhos estavam, para desfazer em 1 toque. A
  porta, o alarme e o nome de um ambiente não se desfazem em 1 toque: o desfazer é o mesmo pedido de novo, com o sim;
- **a OpenAI fora do ar** (ou a chave apagada) vira a frase pronta e as 3 cenas mais próximas, a 1 toque; sem a chave
  da casa, o mordomo diz que ainda não está ligado nesta Central;
- **por enquanto**, convidar alguém e mexer nas regras pela conversa mostram o caminho no App AVX: o convite precisa
  mandar o código sem deixá-lo na conversa guardada, e a regra montada pela família chega com "Montar uma regra";
- a chave da casa entra no bloco `avx:` (`chave_mordomo`, do `secrets.yaml`) até o PR da chave trazê-la pelo túnel.

## DEC-215 — O mordomo de ponta a ponta: a pesquisa e as escolhas técnicas

Decisão técnica da sessão, de 06/12/2026, que abre a linha 17 do [plano](planos/projeto-inteiro.md), com a pesquisa
e as fontes em [`planos/mordomo.md`](planos/mordomo.md) (ADR 0004):

- a Central fala com a OpenAI pela Responses API, com `store: false` (nada guardado lá além dos registros de abuso de
  até 30 dias), e manda só as últimas 20 falas da própria pessoa;
- o modelo é um ajuste da Central, começando pelo `gpt-6-luna`; a voz vira texto no `gpt-transcribe`, em português, com
  até 60 segundos gravados no celular; a foto vai com `detail: low`, só quando a pessoa pede;
- as ferramentas do mordomo são só as do papel e do canal de quem pede, a Central confere a permissão como num toque, e
  a pergunta do sim é escrita pela Central (OWASP LLM01 e LLM06 de 2025);
- os dados continuam nos EUA (o Brasil não é uma região da OpenAI), como o consentimento já diz;
- a chave de cada casa segue a DEC-146, e o teto de gasto do projeto é ligado no painel da OpenAI;
- o WhatsApp passa pela Evolution da AVX e pelo n8n, e o PR dele desenha como apagar a conversa de quem sai, que a
  Evolution não tem rota para apagar.

## DEC-214 — A regra sem resposta e a regra sem descrição

Decisão técnica da sessão, de 06/12/2026, com as duas sugestões do revisor que ficaram do PR das regras (#91):

- a regra que a Central não acha agora (a automação desativada ou com erro no Home Assistant, o `responde` falso)
  aparece em J2 com "Sem resposta", no lugar do interruptor, e em J2a com o aviso e sem "Salvar"; a Central recusa
  ligar ou desligar essa regra com "A Central não acha esta regra agora. Tente de novo daqui a pouco.";
- a regra sem descrição mostra "Sem descrição: o instalador escreve na Central" no "Quando", em vez de uma linha
  vazia; o "Faça" vazio não aparece.

Não muda a árvore nem os toques: J2 e J2a continuam no mesmo lugar, com 2 toques de Ajustes até a regra.

## DEC-213 — O painel técnico em código, uma seção por PR, começando pelo Início e pelas Centrais

Decisão técnica da sessão, de 06/12/2026, que começa a linha 16 do [plano](planos/projeto-inteiro.md): o painel
técnico em código, na pasta [`painel/`](../painel/LEIA-ME.md), a partir da prancheta aprovada (variante A, DEC-160),
sem mudar o [fluxo](fluxo/frota.md):

- **como o App AVX** (DEC-120): uma seção por PR; o design é a cópia fixa dos tokens e dos componentes do
  `avxautomacao`; a frota é simulada, com Centrais inventadas e sem nome de morador nem endereço, até o servidor da
  AVX mandar a de verdade. A Action "Conferir o painel" roda os testes só no PR que mexe nele, sem rotina agendada
  (ADR 0016);
- **este primeiro PR:** o Início (P), com a Central sem sinal há 24 horas e a frota em números, e as Centrais (P1 e
  P1a), com o achar pelo código, os sinais e a história, entrar para consertar e, só para o administrador, voltar à
  versão anterior, com a confirmação. O suporte encontra só Início e Centrais;
- **as seções que faltam aparecem quando chegam:** cada papel vê só as seções que já existem; o pedido de entregar a
  casa e a versão esperando liberar entram no Início com P6 e P2;
- **a ordem das próximas:** Atualizações (P2), Casas vendidas (P4), Instaladores (P5), Equipe (P7), Entregar a casa
  (P6), Clientes (P3); depois, a entrada da equipe (DEC-130) e a frota de verdade. Aí a prancheta sai do site.

## DEC-212 — Os sinais técnicos de verdade da Central, com os limites do alerta

Decisão técnica da sessão, de 06/12/2026, que liga a tela J7 da [árvore](fluxo/arvore.md) aos `sinais_tecnicos` do
[dicionário](fluxo/dados.md) medidos na própria Central, no lugar do "Sem a medida", sem mudar o fluxo e sem
biblioteca nova ([`sinais.py`](../central/integracao/custom_components/avx/sinais.py)):

- **o que se mede:** há quantos dias a máquina está ligada (o `/proc/uptime`), o espaço livre da pasta do Home
  Assistant, a temperatura do processador (o `/sys/class/thermal`, a zona do Raspberry) e a versão (a da integração da
  AVX e a do Home Assistant). O que a máquina não tem (a temperatura numa máquina virtual, como a do teste no Dokploy)
  continua "Sem a medida", nunca inventado;
- **os limites, na Central** (leitura da sessão, que o Jean pode mudar): espaço "com folga" com pelo menos 2 GB e 10%
  livres, porque abaixo de uns 2 GB o Home Assistant avisa e recusa atualizar; temperatura "normal" abaixo de 80 °C,
  onde o Raspberry começa a reduzir a velocidade (e corta mais a 85 °C). Fora deles, o titular vê "Precisa de
  atenção", com "Pouco espaço" ou "Quente", e o código para pedir ajuda; o instalador vê os números e o mesmo alerta;
- **"em dia" só quando a Central sabe:** comparar a versão com a liberada chega com as atualizações (PR 21 do
  [plano](planos/projeto-inteiro.md)); até lá, a versão do titular fica "Sem a medida";
- **sem internet desde quando:** a Central guarda a hora em que o servidor avisou que ela ficou sem, e o titular vê
  há quantas horas. Limite conhecido: o aviso vem pelo túnel, que cai junto com a internet; a Central perceber a
  queda sozinha (o túnel caído ou o servidor mudo por alguns minutos) chega com o túnel de verdade (o Headscale);
- só o titular (o resumo) e o instalador (os números, até a entrega) veem J7 (DEC-034). Mandar os sinais ao painel
  técnico, pelo túnel, chega com o painel, sem o "há quantos dias ligada" (DEC-160).

## DEC-211 — O que o mordomo lembra, na Central

Decisão técnica da sessão, de 06/12/2026, que liga a tela J10 e a lista da criança em J1a da
[árvore](fluxo/arvore.md) à Central de verdade, no `lembranca` do [dicionário](fluxo/dados.md) (a tabela
`avx.lembrancas` do Postgres local, o
[`005_lembrancas.sql`](../central/integracao/custom_components/avx/sql/005_lembrancas.sql)), sem mudar o fluxo:

- **cada item com a data**, do mais novo para o mais antigo. A pessoa corrige (até 300 letras) e apaga um item ou
  tudo; a criança vê a dela sem mudar, e a lista dela o titular vê, corrige e apaga por Pessoas (DEC-087). O morador
  adulto, mesmo o responsável pelos consentimentos da criança, não vê a lista dela;
- **quem escreve é o mordomo**, que chega com o PR 17 do [plano](planos/projeto-inteiro.md): até lá, a lista fica vazia.
  Quando ele chegar, a lista vai à OpenAI no contexto só de quem deu o consentimento do mordomo (DEC-166), e fica
  parada sem ele (DEC-090); a da criança nunca vai, nem com o consentimento dado pelo responsável (DEC-173);
- a lista sai com a pessoa e no "entregar a casa"; nada sai da casa por este PR.

## DEC-210 — Os consentimentos na Central, com a prova do último "dar"

Decisão técnica da sessão, de 06/12/2026, que liga a tela J4 e os consentimentos da criança em J1a da
[árvore](fluxo/arvore.md) à Central de verdade, no `consentimentos` do [dicionário](fluxo/dados.md) (a tabela
`avx.consentimentos` do Postgres local, o
[`004_consentimentos.sql`](../central/integracao/custom_components/avx/sql/004_consentimentos.sql)), sem mudar o fluxo:

- **um por finalidade** (o mordomo na nuvem, as mensagens com o mordomo e a localização do celular, DEC-039, DEC-059),
  e sem registro vale "não dado". A pessoa dá e retira os dela; a criança só vê, com o nome de quem é o responsável
  (DEC-072);
- **a prova:** o "dar" guarda a data e a versão do texto (a versão muda na Central quando o texto de J4 muda no App
  AVX); retirar guarda quando retirou e mantém o registro do último "dar". No da criança, fica também quem deu,
  declarando ser o responsável legal, com o nome dela naquela hora (DEC-167);
- **o responsável pela criança** é quem o titular marca entre os adultos da casa (ele mesmo ou o pai ou a mãe que mora
  na casa, DEC-173). Sem ninguém marcado, ninguém dá o da criança: nem o titular, que só dá se for o marcado. Os
  consentimentos da criança só o titular e o responsável marcado veem;
- **quando cai:** se o responsável sai da casa, a criança fica sem responsável e sem os consentimentos (sem pai nem mãe
  na casa, o mordomo não atende a criança, DEC-173); se o titular troca o responsável, o novo dá de novo, declarando
  ele mesmo; e se a pessoa troca de papel (o adulto que vira "com limites" ou a criança que vira adulta), os dela
  caem, e cada um dá de novo pelo caminho certo. Em todos, fica o registro do último "dar" e de quando caiu;
- **o que já usa:** a foto da câmera (o `fotoAutorizada`) e a situação do mordomo leem o consentimento do mordomo de
  cada um. A localização e as mensagens ficam guardadas para a regra de chegar e sair e para o mordomo por mensagem,
  que chegam depois;
- os consentimentos e os registros saem com a pessoa e no "entregar a casa", que é o reset total (DEC-038), de
  propósito; nada sai da casa.

## DEC-209 — As preferências de avisos na Central, com as de começo por papel

Decisão técnica da sessão, de 06/12/2026, que liga a tela J3 da [árvore](fluxo/arvore.md) à Central de verdade, no
`preferencias_avisos` do [dicionário](fluxo/dados.md) (a tabela `avx.preferencias_avisos` do Postgres local, o
[`003_avisos.sql`](../central/integracao/custom_components/avx/sql/003_avisos.sql)):

- **os avisos que cada papel escolhe:** o titular, a cena nova do mordomo (é ele quem dá o sim, DEC-019), o que o
  mordomo fez e a casa vazia, destrancada ou desarmada; o morador adulto, os dois últimos; o morador com limites, só o
  silêncio. O de segurança não se escolhe nem silencia (DEC-051);
- **as de começo** (leitura da sessão, que o Jean pode mudar): todos no App AVX e nenhum por mensagem, porque a
  mensagem pede o consentimento dela (DEC-039); o silêncio das 22h às 7h (DEC-083); o lembrete do titular ligado
  (DEC-168). A pessoa muda e vale na hora;
- as preferências saem com a pessoa e no "entregar a casa"; nada sai da casa.

Mandar os avisos de verdade (no celular e por mensagem) chega com o PR dos avisos; a mensagem por WhatsApp, só com o
consentimento dela.

## DEC-208 — As regras da instalação são as automações do Home Assistant

Decisão técnica da sessão, de 06/12/2026, que liga a tela J2 da [árvore](fluxo/arvore.md) à Central de verdade, sem
mudar o fluxo e sem tabela nova:

- **as regras da instalação** (DEC-046) são as automações que o instalador monta no Home Assistant da Central (o
  `automations.yaml`); a integração da AVX as lê e mostra, e o ligar e desligar do titular liga e desliga a própria
  automação. Assim a regra roda no Home Assistant, sem internet, e não existe uma segunda cópia dela no Postgres local;
- **as três partes que o App AVX mostra** ("quando", "se" e "faça") vêm da descrição da automação, uma por linha, que o
  instalador escreve ([`central/integracao/LEIA-ME.md`](../central/integracao/LEIA-ME.md)); uma descrição sem as partes
  aparece inteira no "quando";
- quem pode, como na árvore: o titular liga e desliga, o morador lê, o morador com limites não vê, e o instalador vê
  as que monta.

As regras que a família monta pelo App AVX (J2a, DEC-045) chegam num PR próprio, com o fluxo de montar.

## DEC-207 — A entrada do broker do teste: primeiro pela 443; sem o SNI, numa porta em que o broker termina o TLS

Decisão técnica da sessão, de 06/12/2026, depois de o orquestrador deixar a entrada do broker MQTT para quando o Jean
montar o Headscale, com o passo a passo dele (ADR 0011). **Substitui em parte a DEC-205** (a 8883 com a rota de
qualquer nome e o TLS no Traefik): sem o nome do servidor na ligação, o Traefik entrega o certificado padrão dele, e o
Shelly, que confere pela lista de fábrica, recusa. O que o passo precisa está na seção 4 do
[`teste-no-dokploy.md`](../central/teste-no-dokploy.md):

- **plano A, pela 443:** uma rota TCP só para o nome do broker, com o TLS no Traefik; não abre porta nem ponto de
  entrada; o Jean confere com um Shelly se ele manda o nome (o SNI);
- **plano B, se não mandar:** a 8883 só para o broker, com o TLS terminado no próprio broker, com o certificado do nome
  dele renovado sozinho;
- nos dois, o certificado é conferido pelo Shelly (`ca.pem`), nunca desligado, e um usuário e uma senha por aparelho.

## DEC-206 — As pessoas e os convites nos Ajustes, com a Central de verdade

Decisão técnica da sessão, de 06/12/2026, que põe em código as telas J1 e J1a da [árvore](fluxo/arvore.md) na
integração da AVX ([`central/integracao/`](../central/integracao/LEIA-ME.md)), sem mudar o fluxo:

- **o estado leva os Ajustes no formato inteiro do contrato** (`app/js/central.js`): o que ainda não tem tabela (as
  regras, os avisos de cada pessoa, os consentimentos e o que o mordomo lembra) vem vazio, com o horário de silêncio de
  começo (das 22h às 7h, DEC-083), e o App AVX mostra os assuntos sem quebrar;
- **as pessoas vão sem o celular** (DEC-034) e sem o instalador; os convites pendentes, com o final do celular, o
  papel, quem convidou e o prazo; o titular vê todos, e o morador, os que ele mandou (DEC-096); o vencido fica, com "venceu" e o reenviar, até a
  limpeza dos códigos vencidos (na próxima tentativa de entrada);
- **o reenviar é de quem convidou** (o titular também, nos convites que ele mandou), e o convite com limites só pelo
  titular, mesmo para quem já passou a titularidade (DEC-034); **ele gera um código novo**, com mais 7 dias, e o antigo deixa de valer: a Central guarda só o resumo do
  código, nunca o código; o novo sai pelo compartilhar do celular, como o convite (DEC-092, DEC-156);
- **os sinais técnicos da Central** (há quantos dias ligada, o espaço, a temperatura, a versão) vão vazios até o PR
  deles, e o App AVX mostra "Sem a medida", sem inventar "Normal" ou "Em dia";
- **pôr ou tirar os limites e passar a titularidade** valem no próximo pedido da pessoa, sem ela entrar de novo; os
  ambientes liberados são só os que existem na casa.

Ficam para os próximos PRs, com as tabelas deles: o responsável pela criança e os consentimentos (DEC-167, DEC-173), o
código novo de quem trocou de celular (DEC-195), as regras, os avisos e o que o mordomo lembra.

## DEC-205 — No teste do Jean, os Shelly pelo MQTT com TLS na 8883, e não pelo WebSocket de saída (substituída em parte pela DEC-207)

Decisão técnica da sessão, de 06/12/2026, depois da pesquisa pedida pelo orquestrador; completa a DEC-197. O como está
no [`teste-no-dokploy.md`](../central/teste-no-dokploy.md), com as fontes:

- **o WebSocket de saída do Shelly não serve ao teste:** na integração Shelly do Home Assistant, só os aparelhos a pilha
  podem precisar dele; nos de tomada, o Home Assistant chama o endereço do aparelho na rede da casa, que a VPS não alcança, e a
  proposta de comandar o Shelly só pela ligação de saída foi fechada sem entrar no Home Assistant. **O caminho é o MQTT
  com TLS**, saindo da casa, sem porta aberta no roteador;
- **a entrada do broker, de preferência numa porta própria (a 8883)**, com a rota de qualquer nome: a documentação do
  Shelly não diz se o MQTT dele manda o SNI, que a rota pela 443 exigiria. Continua esperando o ok do orquestrador,
  porque mexe no Traefik ou na VPS (ADR 0011);
- **os aparelhos que o script de descoberta não atende** (o H&T Gen3 e o Presence Gen4) entram pela tela da integração
  MQTT, e o relé de uma luz entra como luz; o `configuration.yaml` e a integração da AVX ficam iguais aos de uma
  Central.

## DEC-204 — O portão do App AVX: um nginx que só repassa, e a Central que confere

Decisão técnica da sessão, de 06/12/2026, que põe em código o item 4 do ADR 0013 (o portão, DEC-137) e o caminho de
fora da DEC-201, no texto do item 4 mudado em 06/12/2026 ([saas-standards#42](https://github.com/BlushingMoonlight/saas-standards/pull/42)):
o portão repassa e a Central confere (muda em parte a DEC-137). O código está em [`servidor/`](../servidor/LEIA-ME.md), com o teste `scripts/portao_teste.mjs` (a
Action "Conferir o servidor"):

- **o portão é um nginx** no projeto `avx` do Dokploy, que serve as telas do App AVX (a pasta `app/`) em
  `app.avxautomacao.com.br` e repassa `/portao/<código da Central>/avx/v1/...` pelo túnel à porta da integração da
  Central (a 8124). Só passam os três caminhos do App AVX (`entrar`, `pedido/<pedido>` e `ouvir`), com a chave da
  entrada e o tipo do corpo; o caminho do servidor (`/avx/v1/servidor/...`) nunca passa. Sem registro de acesso, sem
  cache e sem cookie, e o endereço de quem pediu não vai à Central (DEC-042);
- **quem confere a mensalidade e o papel é a Central** (o item 4 do ADR 0013 mudado), que já recusa o pedido de fora sem a mensalidade e o do morador
  com limites, com o porquê (DEC-032, DEC-201). Muda o "o portão confere" do [`arquitetura.md`](fluxo/arquitetura.md) e
  do [`integracao.md`](fluxo/integracao.md): o portão não sabe de que casa é cada celular nem se ela paga, e a regra
  fica num lugar só. A mensalidade chega à Central pelo servidor, no PR da assinatura;
- **o portão está no túnel** pelo cliente do túnel ao lado dele, com a etiqueta `servidor` (DEC-141), e acha cada
  Central pelo DNS do túnel: o nó da Central se chama com o código dela em minúsculas (`avx-1234`), debaixo de
  **`tunel.avx.internal`** (o `.internal` é reservado para redes privadas), e o portão só fala com quem mostra o
  certificado das Centrais (o comum de `casa.avxautomacao.com.br`, DEC-137). O certificado prova que é uma Central da
  AVX; qual Central responde vem do nome do nó no Headscale, que só o administrador muda;
- **as regras do túnel** (ADR 0013, item 2) ficam no [`servidor/headscale/acl.hujson`](../servidor/headscale/acl.hujson).

Nada disto fica no ar antes de o Jean montar o Headscale, o DNS e o Compose do servidor (ADR 0013, item 9), com o
passo a passo do orquestrador.


## DEC-203 — GEO no site da AVX, no mesmo padrão do site do RXSync

Pedido do Jean de 06/12/2026, registrado em 06/12/2026. Os clientes do RXSync chegaram pelo ChatGPT; o site da AVX
passa a ser escrito para ser lido e citado pela busca e pelos assistentes de IA, **no mesmo padrão do site do RXSync**
(que não muda). A pesquisa, com as fontes, está em [`design/pesquisa-geo.md`](design/pesquisa-geo.md); o fluxo, na
seção 7 do [`venda.md`](fluxo/venda.md); as funcionalidades são a F-107, a F-108 (os guias, que saíram um PR por guia, em rascunho, e foram publicados juntos no último) e a F-109.

- **O `robots.txt`** nomeia e libera os buscadores e os robôs de IA (OAI-SearchBot, ChatGPT-User, GPTBot,
  PerplexityBot, Perplexity-User, Claude-SearchBot, Claude-User, ClaudeBot, Google-Extended, Applebot-Extended,
  Bingbot, Applebot, CCBot, Meta-ExternalAgent), barra o Bytespider e deixa fora os protótipos e o material de vendas; a
  demonstração do App AVX (`app.html`) ganha o noindex e sai do sitemap, mas continua liberada no robots, para o robô
  voltar a ela e ler o noindex (com a página barrada, o endereço já indexado podia ficar na busca sem conteúdo);
- **as perguntas frequentes do Início** (com o FAQPage nos dados estruturados, ao lado da Organization e do
  Service/Offer que já existiam, sem preço) saem do conhecimento da Maria, como no RXSync (a decisão 258 do `rxsync-sistema`): as
  respostas com "site: sim" (a Maria e o site dizem o mesmo) e as com "site: só" (só o site; a Maria não as recebe).
  O assunto é a pergunta. O `node scripts/maria_conhecimento.mjs --faq` grava a lista, que o site copia em
  `scripts/faq.json` e monta com o `scripts/faq_montar.mjs`; o `verificar_site.mjs` de lá acusa a diferença. Entram 16
  perguntas: 11 que a Maria já respondia e 5 só do site (o valor, o arquiteto, o que a automação controla, como pedir
  a proposta e a automação comercial);
  o resultado rico de FAQ do Google deixou de aparecer em 2026 (a pesquisa, aviso 1): as perguntas ficam pelo
  visitante e pela IA, e o `FAQPage` fica porque descreve a página;
- **13 guias**, o mesmo número do RXSync, no mesmo formato: a fonte em Markdown em `guias/_fonte/`, montada pelo
  `scripts/guias_montar.mjs` com um molde e 10 peças (a "na-rxsync" vira "na-avx" e o "modelo de mensagem" vira
  "para conferir"), sem JavaScript, com as fontes citadas no fim de cada um. Três temas: para a sua casa, para
  arquitetos e tecnologia. Um PR por guia, como rascunho (noindex, fora do sitemap); o último PR publica todos, com a
  página Guias, o link no menu e o sitemap com a data de revisão de cada um;
- **o texto segue o padrão de marca inteiro** (claims com a redação fechada, nada de número, cliente, projeto ou
  certificação inventados; marca de terceiro só como compatibilidade) e o que a pesquisa do GEO mostrou: citações,
  números com fonte e fontes de referência ajudam; a palavra-chave repetida atrapalha;
- **o sitemap** leva o `lastmod` de cada página; o `verificar_site.mjs` confere.

## DEC-202 — A volta da Maria: quem saiu dela não recebe mais aviso, e o cadastro fica

Pedido do Jean de 05/12/2026, registrado em 05/12/2026, que põe no código o caminho de volta do contrato da Maria
(seção 3.16 do `docs/fluxo/negocios.md` do `marialuisa-sistema`; ADR 0014). O fluxo está no
[`venda.md`](fluxo/venda.md), seção 2:

- **o `pessoa.saiu` chega pelo workflow 12** (`POST /webhook/maria/saida`), com a chave da Maria para a AVX no
  cabeçalho `x-ml-chave`; **a AVX guarda só o SHA-256 dela** na `avx.maria_config`, que o Jean cola no terminal do
  Postgres quando ligar (nunca no repositório). Vazio = desligado: toda chamada recebe 401;
- **o corpo tem exatamente os campos do contrato** (`versao`, `evento_id`, `tipo`, `ocorrido_em`, `ref_externa`,
  `pessoa.telefone_hmac` e `dados.motivo`, `pare` ou `esquecer`), e as respostas são as dele: 202, 200 para o repetido
  com o mesmo conteúdo, 409 para o mesmo `evento_id` com outro, 401, 403, 400 e 429 (60 por minuto). A regra fica no
  banco (`avx.maria_receber_saida`, `sql/004`); o workflow só passa a chave e o corpo;
- **a pessoa é achada pelo número do contato** (`ref_externa`, o que a AVX mandou no `formulario.enviado`). O
  `telefone_hmac` é feito com a chave da Maria, que a AVX não tem: não acha ninguém e não é guardado. O contato que a
  AVX não conhece (ou já apagado) recebe 202 e nada muda;
- **a AVX anota `maria_saiu`** (a hora e o motivo; o "esquecer" fica, se vierem os dois), tira da fila o
  `formulario.enviado` que ainda não foi e não põe mais o de um contato novo da mesma pessoa. **O cadastro fica:**
  apagar é o pedido do titular (o workflow 03, DEC-119), que continua mandando o `pessoa.esquecer`;
- **do recebido fica só o `evento_id` e o SHA-256 do corpo**, 30 dias, para reconhecer o repetido.

Completa a DEC-192. O `sql/004` é este; o SQL do projeto da casa passa a ser o `sql/005`
([plano](planos/projeto-da-casa.md)).

## DEC-201 — A CentralReal: o link, os dois caminhos e o que o celular guarda

Decisão técnica da sessão, de 05/12/2026, que põe em código a entrada aprovada (DEC-199) e a DEC-198. O passo a passo
está no [`integracao.md`](fluxo/integracao.md), seção 2, e o código no [`app/`](../app/LEIA-ME.md) e na
[integração](../central/integracao/LEIA-ME.md):

- **o link** é `https://app.avxautomacao.com.br/#/entrar/<tipo>/<código da Central>/<código>`, com o tipo do código
  (`convite`, `entrega` ou `instalador`) e o código da Central da DEC-132; a integração monta o link do convite quando
  sabe o código da Central dela (o `codigo_central` do bloco `avx:` do Home Assistant);
- **dois caminhos com a mesma conversa:** direto, no nome da Central (DEC-137), e pelo portão
  (`app.avxautomacao.com.br/portao/<código da Central>`), que repassa pelo túnel. O App AVX acha o caminho com a
  pergunta leve (o estado): o que respondeu por último primeiro e, sem resposta em 4 segundos, o outro. **Um comando
  vai só pelo caminho achado, espera até 15 segundos e nunca é mandado duas vezes**: sem resposta, a pessoa vê o erro
  e tenta de novo. O portão é servido no PR do servidor que o liga;
- **a recusa de fora não tira a entrada**: de fora, sem a mensalidade, o estado traz só o nome da casa e da pessoa
  (a tela diz que o acesso de fora precisa da mensalidade), e o morador com limites recebe o porquê; as duas respostas
  vêm marcadas (`por`: `fora`), e o App AVX continua tentando o caminho de dentro de casa;
- **no celular ficam só o código da Central e a chave**; só quando a Central diz que a chave não vale mais (`entrar`)
  ela sai do celular e volta a tela sem o link. O link novo manda: a entrada guardada nem liga enquanto a pessoa entra
  por ele;
- **cada recusa diz ao App AVX que tela mostrar**, no campo `por` (`codigo`, `espera`, `mensalidade` ou `dentro`); sem
  resposta, a tela "sem resposta";
- **a tela C2 passa a mostrar o clima de cada ambiente**, para a cena de entrega guardá-lo, e a Central responde quais
  aparelhos ficaram de fora (`deFora`); a C2 diz qual e por quê, e o botão vira "Salvar de novo".

## DEC-200 — A versão nova da Central roda primeiro numa Central só de teste, na base da AVX

Resposta do Jean de 05/12/2026, registrada em 05/12/2026. Responde à Q-212 (como sugerido). Até a primeira casa de
cliente não há frota para atualizar. **A partir dela, toda versão nova da Central roda primeiro numa Central só de
teste, na base da AVX, por pelo menos 7 dias**, e então vai para todas as Centrais de uma vez, como antes (DEC-010,
DEC-133). A Central de teste é uma Central do produto, igual à dos clientes, sem dado de casa de verdade: nada de
código feito só para ela (DEC-196). Completa a DEC-196 e fecha a parte da DEC-127 que ela substituiu.

## DEC-199 — A prancheta da entrada aprovada, com a variante A na tela sem o link

Resposta do Jean de 05/12/2026, registrada em 05/12/2026. A prancheta da entrada
([`/prototipo/app/entrada/`](https://avxautomacao.com.br/prototipo/app/entrada/)) está **aprovada como está**, com a
**variante A** na tela sem o link: o App AVX aberto direto, sem entrada guardada, **só orienta** a abrir o link da
mensagem, ou a pedir um código novo a quem mandou (ao titular; o único titular, à AVX). **Nenhum campo:** a casa só se
acha pelo link (DEC-195), e o código da Central nunca é escrito à mão. A variante B sai do fluxo e da prancheta. Com a
aprovação, a entrada e o aviso da C2 (o aparelho que fica de fora da cena de entrega, DEC-198) entram no código com a
`CentralReal` ([`app/`](../app/LEIA-ME.md)).

## DEC-198 — A entrada pelo link e o aparelho que fica de fora da cena de entrega

Decisão técnica da sessão, de 05/12/2026, que detalha a DEC-195 para a prancheta da entrada (o Jean muda na aprovação
dela). O passo a passo está no [`integracao.md`](fluxo/integracao.md), seção 2:

- **o link leva o código da Central e o código de entrada depois do "#"**, que o navegador não manda a nenhum
  servidor; o App AVX lê os dois e limpa o endereço na hora (para o link não ficar no histórico do navegador), e
  nenhuma parte de fora da AVX roda nessa tela; a pessoa escreve só o celular e entra: 2 toques depois do link;
- **no iPhone, depois de entrar, o App AVX lembra de pô-lo na Tela de Início**, porque o Safari apaga o que um site
  guarda depois de 7 dias sem uso, menos quando o app está lá;
- **cada recusa da entrada diz o que fazer** (conferir, esperar, entrar de dentro de casa, tentar de novo, abrir o
  link), sem dizer se o celular está na casa (DEC-195);
- **na cena de entrega, o aparelho que o Home Assistant não sabe guardar numa cena** (um clima que não diz o modo)
  fica de fora, e a tela C2 diz qual e por quê, depois de salvar; o resto da cena fica guardado. Entra no código com a
  `CentralReal`.

## DEC-197 — No teste do Jean, o Home Assistant num container no Dokploy, sem Raspberry

Decisão do Jean de 05/12/2026. No teste dele **não entra Raspberry Pi**: ele usa o Home Assistant num container, no
projeto `avx` do Dokploy (Linux). **O produto dos clientes não muda:** a Central fica na casa, com o Home Assistant e
o Postgres local, e funciona sem internet (DEC-004, DEC-006). O como está em
[`central/teste-no-dokploy.md`](../central/teste-no-dokploy.md):

- **as peças da casa saem da casa até a VPS**, sem porta aberta no roteador: os Shelly e o Tasmota pelo MQTT com TLS,
  num broker do projeto `avx`; o que só fala na rede local (o eWeLink no modo LAN, o WiiM, o infravermelho, a
  descoberta local) precisa de um emissor que saia pelo MQTT ou de uma ponte na casa pelo túnel da AVX (ADR 0010), ou
  fica fora do teste;
- **quem monta é o Jean, dentro do projeto `avx`**, com o passo a passo do documento e do orquestrador; a entrada do
  broker pela internet mexe no Traefik ou na VPS, de todos os projetos, e espera o ok do orquestrador (ADR 0011);
- **a integração da AVX roda igual nos dois, sem caminho especial:** a mesma pasta, o mesmo `configuration.yaml`, o
  mesmo bloco `avx:` e um Postgres com o `001_casa.sql`. No teste, o Home Assistant fica num Compose isolado, fora da
  rede que o Dokploy divide entre os projetos, com o cliente do túnel no modo do kernel, e a porta da integração (a
  8124) e a tela (a 8123) só pelo túnel, nunca pelo Traefik nem publicadas na VPS: senão, pedidos da internet ou de
  outros containers pareceriam a rede da casa. "Dentro de casa" e a casa sem internet só se conferem numa Central na
  casa.

O Postgres do teste é um serviço só dele no projeto `avx`, separado do Postgres do n8n e do banco `avx` do servidor
(leitura da sessão, que o Jean pode mudar): o dado da casa não se mistura com o da AVX (DEC-017).

## DEC-196 — O teste do Jean não é etapa do projeto

Decisão do Jean de 05/12/2026. O teste na casa dele **não é etapa do projeto nem código**. Ele testa naturalmente,
como testa a Maria: quando uma parte fica pronta, a sessão diz no relatório "pode testar X", com um "como testar"
curto; ele usa e traz o retorno, e o retorno vira PR.

- **Saem das etapas, dos planos e das Issues:** a instalação de teste como peça e como PR do
  [plano](planos/projeto-inteiro.md) (as peças 10 e 11 e o PR 23), a compra da Central e dos aparelhos como tarefa,
  "montar a Central e fazer a entrega a si mesmo", e o contrato e o termo de entrega a si mesmo pelo gov.br. A
  assinatura pelo gov.br continua valendo para os clientes (DEC-126).
- **Nada de código, teste automatizado ou workflow feito só para a casa do Jean.** O produto é um só; o que ele testa é
  o que o cliente recebe.
- **A [lista de compras](planos/lista-de-compras.md) fica como registro dos modelos que o Jean escolheu**, marcada como
  "a casa de teste", para quando ele quiser comprar; não é etapa nem ficha do produto (DEC-193).
- **Os "itens 1 a 6 para a casa de teste"** do [`central/integracao/LEIA-ME.md`](../central/integracao/LEIA-ME.md)
  viram um "como testar" curto, para quando o Jean quiser.
- **Os dados da casa do Jean são dados pessoais de verdade** (LGPD): nada deles entra em PR, Issue, commit ou log,
  também no retorno do teste.

Substitui a DEC-107 na parte da meta (o projeto inteiro anda até o produto pronto para a primeira casa de cliente, não
até uma instalação de teste), a DEC-122 na parte da compra como etapa e a DEC-123 (o Jean instalador e titular da
própria casa). Substitui em parte a DEC-127: a casa do Jean deixa de ser a casa de teste das atualizações, porque o
teste dele não tem Central; onde a versão nova roda primeiro é a DEC-200 (a Q-212).

## DEC-195 — A entrada do celular na Central: as respostas às Q-207 a Q-211

Decisão do Jean, de 05/12/2026, que responde às Q-207 a Q-211 da [integração](fluxo/integracao.md) (seção 2):

- **Q-207: a entrada vale enquanto a pessoa morar na casa.** Ela sai quando o titular tira a pessoa (J1a, DEC-033) ou
  na entrega da casa (J8, DEC-029); o instalador sai como antes (DEC-030, DEC-049, DEC-114). **Não há prazo por falta
  de uso:** a sugestão de 1 ano sem uso saiu. Por isso a Central também não anota mais quando cada entrada foi usada:
  a coluna `usou` sai no
  [`002_entrada_sem_prazo.sql`](../central/integracao/custom_components/avx/sql/002_entrada_sem_prazo.sql) da
  integração (guardar menos, LGPD).
- **Q-208: 5 tentativas erradas seguidas no mesmo celular, ou 20 na Central inteira; depois, 15 minutos de espera**,
  com a mesma resposta sempre, sem dizer se o celular está na casa. Quem já entrou não é afetado.
- **Q-209: o código novo de quem trocou de celular ou apagou o App AVX.** Para um morador, o titular gera em Ajustes ›
  Pessoas › a pessoa (J1a), que chega pelo compartilhar do celular dele, como o convite (DEC-092); o morador adulto não
  gera (DEC-033). Para o titular, outro titular da casa gera do mesmo jeito; o titular único pede à AVX, e o
  administrador gera pelo painel, como o código de entrega (DEC-111, P4a).
- **Q-210: o App AVX acha a casa pelo link.** O convite e o código de entrega vão num link que leva também o código da
  Central, que não diz nada (DEC-137); o App AVX guarda esse código junto com a chave. O portão não guarda que celular
  é de que casa.
- **Q-211: o instalador entra com um código que o servidor manda à Central pelo túnel** quando o administrador passa a
  casa ao instalador (P4) ou a reabre para uma visita (P4a); o administrador o manda ao instalador pelo compartilhar do
  próprio celular, como o código de entrega (DEC-111). Vale 7 dias.

Os valores ficam num lugar só, o
[`nucleo/regras.py`](../central/integracao/custom_components/avx/nucleo/regras.py) da integração.

## DEC-194 — A integração da AVX guarda o que é dela no esquema `avx` e cria as próprias tabelas

Decisão técnica da sessão, de 05/12/2026, dentro das DEC-009 e DEC-121 (o Jean pode mudar). O que a integração da AVX
guarda na Central (as pessoas, os códigos e as entradas dos celulares, as tentativas erradas, as cenas da família e do
mordomo e as favoritas) fica em tabelas do esquema `avx` do Postgres local, que já existe pelo
[`001_casa.sql`](../central/postgres/001_casa.sql):

- **a própria integração cria e atualiza as tabelas** ao subir, com os arquivos de
  [`central/integracao/custom_components/avx/sql/`](../central/integracao/custom_components/avx/sql/001_entrada.sql),
  cada um uma vez e anotado em `avx.versoes`, como o `sql/` do servidor (um arquivo aplicado nunca é editado). Assim,
  uma Central nova ou atualizada fica com as tabelas em dia sem ninguém rodar nada à mão, o que serve às atualizações
  da frota (PR 21 do [plano](planos/projeto-inteiro.md));
- **fala com o Postgres pelo asyncpg**, que o Home Assistant instala pelo `manifest.json` da integração; se ele
  instala no Home Assistant OS do Raspberry é um item da casa de teste;
- **nenhum dado dessas tabelas sai da casa** (DEC-017), e o código e a chave do celular ficam só pelo resumo.

## DEC-193 — Cada nome AVX é uma família de produto, não um modelo

Decisão do Jean de 05/12/2026, registrada em 05/12/2026. Responde às Q-192 a Q-197, à Q-205 e à Q-206.

- **Os nomes AVX** (AVX-Touchpad, AVX-Socket, AVX-H&T, AVX-MMWave, AVX-IP, AVX-Curtain e AVX-Pro-Server) **são
  famílias de produto**, não modelos fixos. O nome existe para o cliente e o arquiteto não se perderem; um nome serve
  para vários modelos.
- **O modelo e o fornecedor de cada peça são escolhidos em cada projeto,** conforme o orçamento do cliente. O Jean já
  tem todos os tipos de peça, de instalações anteriores.
- **A ficha técnica** ([`material.md`](fluxo/material.md)) diz, de cada família, o que ela faz e o que a obra costuma
  pedir em termos gerais (o ponto elétrico com o neutro, a caixa na parede, o ponto de rede, a tomada perto, o lugar
  ventilado para a Central), com "o modelo e as medidas são definidos no projeto". Nada de modelo de fornecedor,
  medida em milímetros nem corrente fixa como se fosse do produto. Sai o "Na proposta" campo por campo.
- **A lista de compras** ([`lista-de-compras.md`](planos/lista-de-compras.md)) continua com os modelos que o Jean vai
  comprar, como **a casa de teste**, não como a ficha do produto.
- **O site:** a ficha técnica do material passa a ser por família (PR em par no `avxautomacao`). O catálogo continua
  com a "Tomada inteligente 10A/20A com monitoramento": as duas correntes são da família, e isso não contradiz a
  decisão.

Substitui em parte a DEC-188 (a ficha que saía da peça na mão; a linha continua vindo direto do fornecedor, para a casa
de teste) e a DEC-180 (o "Na proposta" campo por campo e as seis linhas por produto). Completa a DEC-184 (o nome fica; o
modelo por trás é que muda) e a DEC-186 (o modelo do módulo de 20 A fica na casa de teste, não na ficha). As DEC-182,
DEC-185 e DEC-186 continuam valendo como os modelos da casa de teste. O "no forro" e o "na sanca" da ficha, ditos
"conforme o modelo", vêm do que os modelos pesquisados pedem (a seção 4 da lista de compras), e o "ventilado" da
Central, da caixa com ventilação (DEC-181).

## DEC-192 — O contato do site grava primeiro e avisa a Maria (desligado)

05/12/2026. O lado da AVX do passo 13 do plano da Maria (`docs/planos/maria-funcionaria.md` do `marialuisa-sistema`,
seções 7.8, 8 e 14.3; ADR 0014 do `saas-standards`), pedido pelo Jean em 05/12/2026.

- **O workflow 10 grava primeiro** o contato no cadastro e depois manda o e-mail ao `sac@` (antes, era o contrário).
  Se o e-mail não sair, o contato já está guardado e a pessoa vê o ok; se a gravação falhar, o e-mail sai mesmo assim;
  a pessoa vê o erro só quando nenhum dos dois deu certo. O 01 avisa o `sac@` em toda falha
  ([`venda.md`](fluxo/venda.md), seção 2).
- **O contato guarda de onde veio:** só o caminho da página, só o domínio do site que mandou a pessoa e a campanha do
  endereço (`utm_source`, `utm_medium`, `utm_campaign`), e **o aceite** da caixa "Aceito que a AVX fale comigo por
  mensagem no celular, inclusive pela assistente virtual dela" (seção 11.4 do plano), desmarcada e nunca
  obrigatória, com a versão do texto e a hora. Saem com o contato, pelos prazos da DEC-031
  ([`dados.md`](fluxo/dados.md), seção 2: `contato_origem`, `contato_campanha`, `aceite_mensagem`, `aviso_maria`).
- **O aviso à Maria** (`formulario.enviado`, com o `pessoa.cidade` que a ficha da AVX como concierge usa,
  marialuisa-sistema#120): o banco põe o aviso na fila `avx.maria_saida` na mesma transação em que grava o contato,
  e o **workflow 11 "Site - Avisar a Maria"** manda a cada minuto, com o reenvio da seção 8.6 (espera dobrada até 24
  horas, por até 7 dias; o corpo sai da fila quando termina e a linha, 30 dias depois). O plano diz que o negócio
  tenta uma vez na hora; a AVX tenta no minuto seguinte, pelo 11, para o contato nunca esperar a Maria. Recusado ou
  desistido depois de tentar vai ao 01, sem dado pessoal; o que nunca saiu por falta do endereço ou da chave desiste em
  silêncio em 7 dias. O `ref_externa` é o número do contato. O telefone que a Maria não aceitaria (sem o 55 ou com o
  DDD inválido) vai vazio, para ela não recusar o aviso inteiro.
- **O pedido do titular que apaga** (o workflow 03) manda também um `pessoa.esquecer` por contato da pessoa, com o
  telefone de hoje, quando o tipo `pessoa.esquecer` está na lista `tipos` (a Maria procura pelo primeiro contato que
  recebeu ou pelo telefone), e tira da fila o aviso que ainda não saiu.
- **A publicação do conhecimento:** a Action "Publicar na Maria" manda o `maria/conhecimento.md` no Merge, e o
  `scripts/maria_conhecimento.mjs` confere em todo PR (o modelo do `saas-standards`, os claims com a redação fechada
  do site, a revisão em até 6 meses, o modelo de alto risco só com "travado" e as perguntas).
- **Tudo nasce desligado e sem chave no repositório:** nada entra na fila enquanto a lista `tipos` da
  `avx.maria_config` estiver vazia (liga por SQL num PR, depois da Política v6 no site e da ordem de ligar do plano), e
  nada sai sem o endereço e a chave dos eventos, que o Jean cola no terminal do Postgres. A publicação do conhecimento
  só manda com os segredos `MARIA_URL` e `MARIA_CHAVE_CONHECIMENTO` no GitHub.
- **A numeração:** este é o `sql/003`; o SQL do projeto da casa passa a ser o `sql/004` (o plano
  [`projeto-da-casa.md`](planos/projeto-da-casa.md) foi atualizado; as DECs antigas que citam o `sql/003` dele valem
  para o `sql/004`).
- **Fica para depois:** a volta da Maria (`pessoa.saiu`, o webhook `/webhook/maria/saida` da seção 8.4), que nasce
  desligada do lado dela, e o `orcamento.pedido`, quando houver a ficha técnica.

## DEC-191 — A cautela da reclamação e da imprensa fica; o manual da Maria já segue o site

Resposta do Jean de 05/12/2026, registrada em 05/12/2026.

- **Completa a DEC-189:** na reclamação de cliente e no contato de imprensa, a Maria não responde ao mérito, não
  promete prazo e não comenta o caso. Só agradece, diz que o Jean vai falar com a pessoa e avisa o Jean com a frase
  dela. É a R-018 do [`maria/conhecimento.md`](../maria/conhecimento.md), que já dizia isso como cautela da sessão.
- **Fecha a DEC-190:** a sessão da Maria trocou o "litoral de Santa Catarina" do manual dela pelo texto do site
  (marialuisa-sistema#118).

## DEC-190 — Onde a AVX atende: vale o site

Resposta do Jean de 04/12/2026, registrada em 04/12/2026. Quando o manual da Maria e o site divergem sobre onde a AVX
atende, vale o site: "Sediada em Florianópolis (SC) e presente na maioria das cidades do Sul do Brasil". O
[`maria/conhecimento.md`](../maria/conhecimento.md) já segue o site (R-002). O manual `negocio_avx.md` da Maria, que diz
"litoral de Santa Catarina", muda num PR da sessão da Maria, no repositório dela; daqui, nada se mexe lá.

## DEC-189 — Reclamação e imprensa vão direto ao Jean

Resposta do Jean de 04/12/2026, registrada em 04/12/2026. Na AVX, a reclamação de cliente e o contato de imprensa
continuam indo direto ao Jean. A Maria agradece, diz que o Jean vai falar com a pessoa e avisa o Jean com a frase da
pessoa. Está no [`maria/conhecimento.md`](../maria/conhecimento.md) (o jeito, item 8, e a R-018).

## DEC-188 — A linha de interruptores vem direto do fornecedor; a ficha sai da peça na mão (substituída em parte pela DEC-193)

Resposta do Jean de 04/12/2026, registrada em 04/12/2026. Responde à Q-201. Não há link de anúncio: o Jean compra os
interruptores e as tomadas da linha da DEC-182 direto do fornecedor na China. A ficha técnica (Q-192 a Q-197) sai das
peças na mão ou das especificações do fornecedor. O que faltar, a sessão pergunta ao Jean numa lista curta (Q-206).

## DEC-187 — O rádio desligado no chip não quebra o "sem rádio"

Resposta do Jean de 04/12/2026, registrada em 04/12/2026. Responde à Q-204. Os Shelly de quarta geração cabem na regra
da DEC-181: o Zigbee e o Bluetooth que vêm no chip, desligados no uso, não quebram o "sem rádio". A regra é a casa não
usar rádio nem gateway.

## DEC-186 — A tomada de 20 A: o módulo que o Jean já tem (completada pela DEC-193)

Resposta do Jean de 04/12/2026, registrada em 04/12/2026. Responde à Q-203. Na tomada de 20 A, o AVX-Socket usa um
módulo que corta 20 A, que o Jean já tem. A sessão não pesquisa outro; o modelo e o fornecedor, para a ficha, são a
Q-205.

## DEC-185 — Os quatro Shelly da casa de teste

Resposta do Jean de 04/12/2026, registrada em 04/12/2026. Responde à Q-199. O Jean aceita os quatro modelos da seção 2
da [lista de compras](planos/lista-de-compras.md):

- **AVX-Socket:** o Shelly 1PM Gen4, atrás da tomada comum da linha (DEC-182, DEC-184), na tomada de 10 A; a de 20 A
  é a DEC-186;
- **AVX-H&T:** o Shelly H&T Gen3;
- **AVX-MMWave:** o Shelly Presence Gen4;
- **AVX-Curtain:** o Shelly 2PM Gen4, com um motor de trilho.

**Antes de comprar, o Jean pede à 4Tronics o número de homologação da Anatel de cada um.** O passo está na seção 5 da
lista. O nobreak e o AVX-Touchpad continuam os da DEC-182, e o AVX-IP, o WiiM Pro.

## DEC-184 — O nome do produto fica; o modelo por trás é que cumpre a promessa

Resposta do Jean de 04/12/2026, registrada em 04/12/2026. Responde à Q-202.

- **O site continua com a "Tomada inteligente com monitoramento"** do AVX-Socket.
- **Os produtos da AVX mantêm o nome comercial** para o cliente e o arquiteto (os nomes do dicionário,
  [`dados.md`](fluxo/dados.md)), mesmo quando o fornecedor ou o modelo por trás muda. Quem muda é o modelo da lista de
  compras, nunca o nome nem a promessa do site.
- **Por isso, a lista de compras escolhe para o AVX-Socket um modelo Wi-Fi local que meça a energia** (DEC-181), para a
  promessa ser verdade com qualquer fornecedor. A peça de tomada da linha que o Jean compra (DEC-182) não mede. A
  pesquisa não achou tomada de embutir local que meça; a recomendação é um módulo Wi-Fi local atrás da tomada comum.
  As opções e a recomendação estão na seção 2.1 da [lista de compras](planos/lista-de-compras.md); a escolha do modelo é a Q-199, e a tomada de
  20 A, a Q-203.

Completa a DEC-182 (a tomada da casa de teste).

## DEC-183 — "Ignora pets" fica no site, pelo teste do Jean

Resposta do Jean de 04/12/2026, registrada em 04/12/2026. Responde à Q-200. A frase do AVX-MMWave que diz que ele
ignora os animais ("Ignora seus pets.", na página inicial e no catálogo) **fica no site**: o Jean testou, e o radar
mmWave dele ignora os animais. Fica registrado como **teste do Jean**, não como promessa do fabricante: nenhuma página
de fabricante pesquisada promete isso (a da Shelly fala em ajustar a sensibilidade para não pegar animais). A
sessão propõe, na seção 2.3 da [lista de compras](planos/lista-de-compras.md), que o modelo escolhido (Q-199) passe
pelo mesmo teste na casa de teste, com um animal, antes de ir a uma casa de cliente.

## DEC-182 — O nobreak, o interruptor e a tomada da casa de teste

Escolha do Jean de 04/12/2026, nas perguntas da lista de compras (a Q-199, em parte), registrada em 04/12/2026:

- **o nobreak:** o **Intelbras SNB 600VA** (bivolt e senoidal, segundo a loja);
- **o AVX-Touchpad:** o interruptor que o Jean já compra da China, de 1 a 4 teclas, branco ou preto, com o **eWeLink
  no modo LAN** ou com o **Tasmota**, sem a nuvem;
- **a peça de 1 ou 2 teclas mais a tomada**, da mesma linha, branca ou preta, é o AVX-Socket da casa de teste. **Ela
  não mede a energia**, e o site promete a "Tomada inteligente 10A/20A com monitoramento": a Q-202 decide.

O anúncio exato da linha (para a caixa, a profundidade e o neutro da ficha técnica) é a Q-201. O AVX-H&T, o
AVX-MMWave, o AVX-Curtain e o AVX-IP continuam na Q-199, com uma pesquisa nova pela DEC-181. A lista está em
[`docs/planos/lista-de-compras.md`](planos/lista-de-compras.md).

## DEC-181 — Os aparelhos por Wi-Fi local, sem rádio e sem gateway

Decisão do Jean de 04/12/2026, nas perguntas da lista de compras, registrada em 04/12/2026. O Jean não quer rádio:
ele só usa o Tasmota ou o eWeLink local, ou coisas que rodem local no Home Assistant, sem rádio e sem gateways. Para o
AVX-H&T, o AVX-MMWave, o AVX-Curtain e o AVX-IP, respondeu "Sim, tudo Wi-Fi local". Responde à Q-198.

- **Os aparelhos falam com a Central pela rede Wi-Fi da casa**, direto no Home Assistant e sem a nuvem do fabricante:
  o Tasmota ou o eWeLink no modo LAN, ou outro firmware que rode local no Home Assistant (o ESPHome é a leitura da
  sessão para "coisas que rodem local"). Vale para todos os produtos, também o AVX-H&T, o AVX-MMWave, o AVX-Curtain e
  o AVX-IP. A casa de teste confere, em cada aparelho, que nada passa pela nuvem, nem na primeira configuração.
- **Sai o rádio Zigbee** da Central (DEC-006, DEC-122) e não entra nenhum gateway nem hub. A Central fica com a placa,
  o SSD, a fonte oficial, a caixa com ventilação e o nobreak.
- **Sai o "de preferência Zigbee e Matter"** da DEC-006. A ficha técnica do site passa a dizer "Wi-Fi da casa, sem gateway e sem a nuvem".
- Continua: o catálogo fechado, escolhido e testado pela AVX (DEC-006), e a casa que funciona sem internet (DEC-004).

Substitui em parte a DEC-006 (os aparelhos e o rádio), a DEC-122 (o rádio Zigbee) e a DEC-163 (a DEC curta da
integração do rádio).

## DEC-180 — A ficha técnica da AVX para o arquiteto, o terceiro material (substituída em parte pela DEC-193)

Decisão do Jean de 03/12/2026, às 23h (a resposta à Q-190), registrada em 04/12/2026. O Jean quer a ficha técnica já,
pelo método (fluxo, pesquisa, protótipo em HTML, código), como **o terceiro material de vendas**, no mesmo formato e
com a mesma Action da DEC-177:

- **o que diz:** o que cada produto do dicionário (AVX-Touchpad, AVX-H&T, AVX-MMWave, AVX-IP, AVX-Curtain,
  AVX-Socket e AVX-Pro-Server) pede da obra, em uma lista simples por produto: ponto elétrico, caixa, profundidade,
  neutro, rede e alimentação (a Central: o lugar, a rede e a alimentação);
- **nada inventado:** só o que está nos repositórios (o dicionário, as decisões, as pesquisas, o site). O que falta
  vira questão (Q-192 a Q-198), cada uma com uma sugestão, e o campo aparece como **"Na proposta"** até o Jean
  responder;
- **onde fica:** `material/ficha/` no site e o PDF em `material/avx-ficha-tecnica.pdf`, pela Action "Material de
  vendas"; 7 páginas;
- **o material do arquiteto cita a ficha** na página 4, com o link da página dela.

O fluxo está em [`docs/fluxo/material.md`](fluxo/material.md); a funcionalidade é a F-105.

## DEC-179 — O material não fala de comissão nem de reserva técnica

Decisão do Jean de 03/12/2026, às 23h (a resposta à Q-191), registrada em 04/12/2026. Sai a frase "Sem comissão nem
reserva técnica: a sua indicação continua técnica." do material para arquitetos. **O material não fala de comissão nem
de reserva técnica, nem para negar.** A checagem do `verificar_site.mjs` do site que bloqueia essas palavras no
material continua, agora sem exceção. Muda em parte a DEC-177.

## DEC-178 — A reunião do material se marca só pelo formulário do site

Decisão do Jean de 03/12/2026, às 23h (a resposta à Q-189), registrada em 04/12/2026. A chamada única dos materiais, a
reunião com o Jean, se marca **só pelo formulário do site** (o workflow 10 e o cadastro): o `sac@` sai da chamada dos
dois materiais (ele segue só como o suporte depois da entrega, com a garantia). Quando o PDF chega pela Maria, a
reunião se marca na própria conversa, mas **o material não cita o canal**. Muda em parte a DEC-177.

## DEC-177 — O material de vendas da AVX: para arquitetos e para quem vai morar na casa

Em parte mudada pelas DEC-178 (a reunião só pelo formulário), DEC-179 (nada de comissão nem de reserva técnica) e
DEC-180 (a ficha técnica, o terceiro material).

Decisão do Jean de 03/12/2026, às 20h40 (o plano do material de vendas), registrada em 03/12/2026. A AVX tem dois
materiais de vendas, em HTML que vira PDF:

- **AVX para arquitetos** (arquitetos e designers de interiores) e **AVX para a sua casa** (quem vai morar nela), cada
  um com **uma chamada só: uma reunião com o Jean**;
- **o formato:** celular em pé (9:16, 1080 × 1920 px por página), de 6 a 10 páginas (saíram 8 em cada), o corpo de 16
  a 24 pt (saiu a 24 pt); a capa é a prévia na conversa, com a promessa; cada página se entende sozinha; a ordem é a
  capa, a situação de quem lê, como funciona em 3 passos, a prova (só o que se pode conferir) e a chamada;
- **o conteúdo:** o padrão de marca do `avxautomacao` inteiro (os claims com a redação fechada, só ISO 9001 e ISO
  27001 como certificação, "Imagem ilustrativa" nas fotos do banco de imagens, nada inventado); nunca comissão nem
  "reserva técnica" ao arquiteto (o Código de Ética do CAU, Resolução CAU/BR 52/2013), com a revisão jurídica do Jean;
  a valorização fica de fora enquanto o portfólio não está no site; nenhum preço;
- **onde fica:** uma página por material no site (`material/arquiteto/` e `material/cliente/`), com `noindex` e fora do
  sitemap, e o PDF gerado dela pelo Chromium (o Playwright, com `preferCSSPageSize`, `printBackground`, `tagged` e
  `outline`; o título, o autor e o `pt-BR` no PDF) num endereço fixo (`material/avx-para-arquitetos.pdf` e
  `material/avx-para-a-sua-casa.pdf`);
- **a publicação:** a Action "Material de vendas" do site gera os PDFs no artefato de todo PR que mexe no material, e
  no Merge gera e publica o site inteiro no GitHub Pages; o PDF nunca entra no `avxautomacao` (no sistema, fica uma
  cópia para conferir, com as capturas). O Pages do site passa a
  publicar pela Action, e não mais pela branch `main`;
- **depois de pronto:** o Jean manda cada PDF ao número da Maria (a agente de vendas do Jean, no ADR 0009 do
  `saas-standards`), com a legenda ("material da AVX, para arquitetos",
  "material da AVX, para clientes"), e ela manda o PDF com o link da página quando o manual do negócio diz que cabe.

Riscos, do plano: não há dado brasileiro sobre o que o arquiteto espera de um fornecedor de automação (a estrutura é
inferência e se ajusta com o que a Maria ouvir), e o número de páginas e o tamanho do arquivo eram inferência (o
arquivo real tem cerca de 0,8 MB). O material da RXSync (para clínicas) segue o mesmo plano no repositório dela.

Cria o [material.md](fluxo/material.md) do fluxograma e a [pesquisa do material](design/material.md); muda a
[venda.md](fluxo/venda.md) e a [funcionalidades.md](fluxo/funcionalidades.md) (F-103 e F-104). Abre as Q-189 a Q-191.

## DEC-176 — O nome de quem não consentiu, no nome de um ambiente, vira "um morador" na OpenAI

Resposta do Jean à Q-188, em 03/12/2026. No contexto que vai à OpenAI, o nome de uma pessoa que não deu o consentimento
do mordomo (a criança, inclusive) dentro do nome de um ambiente vira "um morador": o "Quarto do Theo" vai como "o
quarto de um morador". No App AVX e na Central, o nome do ambiente fica como está. Completa as DEC-015, DEC-166 e
DEC-173.

Muda o [mordomo.md](fluxo/mordomo.md) (seção 3) e o [dados.md](fluxo/dados.md) (a lista do que sai da casa).

## DEC-175 — O lembrete do mês, nos meses sem o dia da entrega

Resposta do Jean à Q-187, em 03/12/2026. O lembrete de testar a sirene e os sensores sai uma vez por mês, no dia da
entrega, às 10h (DEC-168, DEC-173). Nos meses sem esse dia (uma entrega num dia 29, 30 ou 31), ele sai no **último dia
do mês, às 10h**.

Muda o [dados.md](fluxo/dados.md) (`preferencias_avisos`).

## DEC-174 — Os toques do horário de silêncio e do pôr no lugar seguem a árvore

Resposta do Jean à Q-186, em 03/12/2026. **Vale a árvore, e a tela muda**, sem mexer na
[arvore.md](fluxo/arvore.md):

- **mudar o horário de silêncio** fica a **3 toques** (Ajustes › Avisos › o horário): os horários aparecem direto em
  Avisos, e o escolhido vale na hora (DEC-083), sem o passo do "Mudar" que a prancheta de Ajustes tinha (DEC-159);
- **pôr um aparelho no lugar** (o instalador) fica a **6 toques** (Ajustes › Montar a casa › o ambiente › pôr no
  lugar › o aparelho › o lugar no gêmeo): o ambiente tem um "pôr no lugar" só, que leva à lista dos aparelhos fora do
  lugar, e de lá ao gêmeo.

Muda a seção Ajustes do App AVX em código ([`app/`](../app/LEIA-ME.md)), com as capturas e os testes.

## DEC-173 — As escolhas da sessão nas DEC-165 a DEC-168, aprovadas, e o que faltava nelas

Aprovação do Jean de 03/12/2026, registrada em 03/12/2026. O que a sessão escolheu ao escrever as DEC-165 a DEC-168, e
as três sugestões do revisor do #54, ficam aprovados:

- **o credenciamento guarda o número do documento**, não a imagem: a imagem só é conferida (DEC-165);
- **o lembrete do mês sai no dia da entrega, às 10h** (DEC-168);
- **quando a própria criança pede ao mordomo** (com o consentimento dado pelo responsável, DEC-167), o pedido dela vai
  à OpenAI como o de **"um morador"**: sem o nome, sem o histórico e sem a `lembranca` dela; a resposta volta só para
  ela (completa a DEC-166);
- **quem marca o pai ou a mãe responsável:** o titular, em J1a, quando declara que não é o responsável legal: ele
  escolhe, entre os moradores adultos, quem é o pai ou a mãe da criança; esse adulto dá ou retira os consentimentos
  dela em Ajustes › Pessoas › a criança › o consentimento, a **4 toques** (exceção, como as outras de Pessoas,
  DEC-071). **Sem pai nem mãe morando na casa**, o consentimento fica sem dar e o mordomo não atende a criança; o resto
  do App AVX segue para ela (completa a DEC-167);
- **o lembrete que cai no horário de silêncio** (quando a pessoa mudou o horário e as 10h ficaram dentro dele) espera
  no início, como os outros avisos do silêncio, e não vai ao celular (DEC-083; completa a DEC-168).

Muda a [arvore.md](fluxo/arvore.md) (J1a e os toques), o [mordomo.md](fluxo/mordomo.md) (seção 3) e o
[dados.md](fluxo/dados.md) (`consentimentos`, `preferencias_avisos`).

## DEC-172 — Os avisos do silêncio, o "Ajustar" do ambiente e as palavras do lembrete

Respostas do Jean às Q-183 a Q-185, de 03/12/2026, como sugerido; o que já está no código da seção Casa fica:

- **os avisos do horário de silêncio** (Q-183): o link do início abre uma lista, com a hora de cada aviso e, quando
  houver, o caminho ("Ver"): o que o mordomo fez abre "A casa agiu", e a cena nova abre o aviso dela. **2 toques**:
  I › o link › ver;
- **abrir uma luz e renomear a partir do ambiente** (Q-184): "Ajustar", ao lado de cada luz em A1, abre A2; em A2,
  "Renomear" abre o nome, com "Salvar" e "Agora não". Abrir a luz fica a **3 toques** (I › ambiente › ajustar);
  renomear, a **5 mais o nome** (exceção, como renomear um ambiente, DEC-071);
- **as palavras do lembrete do mês** (Q-185): no início, "Lembrete" e "Hora do teste do mês: a sirene e os sensores de
  segurança.", com "Ver o lembrete"; no aviso, "Para a titular", "Hora de testar a sirene e os sensores", "Uma vez
  por mês, teste a sirene e os sensores de segurança aqui em casa. O App AVX não toca a sirene sozinho.", com "Ver os
  sensores" (a ação principal) e "Dispensar", e embaixo "O lembrete se desliga em Ajustes › Avisos."

Muda a [arvore.md](fluxo/arvore.md) (I, A1 e os toques).

## DEC-171 — Como o código do App AVX é feito

Decisão técnica da sessão, de 03/12/2026, dentro das DEC-120 e DEC-137 e do ADR 0004 (o Jean pode mudar). O código do
App AVX fica na pasta [`app/`](../app/LEIA-ME.md) deste repositório e começa pela seção **Casa** (PR 15 do
[plano](planos/projeto-inteiro.md)):

- **sem framework e sem etapa de montagem:** HTML, CSS e JavaScript em módulos, que o navegador lê como estão, para o
  app ser leve no celular de entrada (DEC-144) e fácil de conferir;
- **o design é uma cópia fixa** dos tokens, dos componentes e da fonte do `avxautomacao`, num commit dito em
  `app/design/ORIGEM.md`; o conferidor cobra que as cópias sejam iguais às de lá, e nenhum valor fora dos tokens;
- **um contrato com a Central** (`app/js/central.js`), com os nomes do dicionário, e uma **Central simulada**, a casa
  inventada das pranchetas, para construir e testar antes de existir uma Central; a integração da AVX no Home
  Assistant (DEC-121), que atende o contrato de verdade, entra num PR próprio;
- **nada da casa no celular:** o estado vive na memória enquanto o app está aberto; o service worker guarda só as
  telas, para o app abrir sem internet (DEC-015);
- **o teste das telas** (Action "Conferir o App AVX") abre cada tela em cada estado, papel, tamanho e modo, confere a
  régua da pesquisa de design e conta os toques da árvore;
- **o botão do gêmeo (G) fica fora do início** até a peça 12, que traz o gêmeo 3D depois do teste num Android de
  entrada (DEC-144): o app não mostra caminho que ainda não leva a lugar nenhum.

## DEC-170 — O mordomo aprovado na variante B (os balões)

Aprovação do Jean de 03/12/2026, registrada em 03/12/2026. A prancheta do mordomo (a tela M) foi **aprovada na
variante B**, sem ajustes: as falas em **balões**, a pessoa de um lado e o mordomo do outro, com quem fala e a hora em
cima de cada fala. A variante A (a lista) saiu, com as capturas dela. O HTML aprovado é o commit `ed8bb75` do
`avxautomacao`, sem o "A confirmar" (o apagar da conversa virou a DEC-169); a conversa em balões entrou na página de
componentes (`.conversa`, `.fala`, `.conversa__entrada`), e a prancheta saiu do site, como as de Casa, Cenas,
Segurança e Ajustes ([pranchetas.md](design/pranchetas.md)). Com ela, **todas as pranchetas do App AVX estão
aprovadas**, menos a do gêmeo 3D, que espera o teste num Android de entrada (DEC-144); o código do App AVX (PR 15 do
[plano](planos/projeto-inteiro.md)) pode começar.

## DEC-169 — Cada pessoa apaga a própria conversa com o mordomo (substituída em parte pela DEC-220)

Resposta do Jean à Q-182, de 03/12/2026, como sugerido. Na tela M, **no fim e separado**, "apagar a conversa", com
confirmação e o que sai escrito antes do sim: os pedidos e as respostas **desta pessoa** na Central (`pedido_texto`,
`resposta`); a lista do que ela contou de si (`lembranca`) fica em J10 (DEC-087). Caminho: o mordomo › apagar ›
confirmar, **3 toques** ([arvore.md](fluxo/arvore.md)). **Só a própria pessoa apaga a dela**, inclusive o morador com
limites; ninguém apaga, **uma a uma**, a conversa de outro. Fica valendo a DEC-037: quando o titular apaga o histórico
da casa, as conversas de todos saem junto, e a confirmação dele diz isso antes do sim. A conversa por mensagem segue a DEC-061 (sai da Evolution ao retirar
aquele consentimento ou sair da casa); o que está no celular fica com a pessoa. O mordomo não apaga a conversa por
pedido de voz (regra 7 da árvore: o que não volta atrás tem caminho no App AVX).

## DEC-168 — O lembrete de testar a sirene e os sensores, todo mês (completada pelas DEC-172 e DEC-173)

Resposta do Jean à Q-181, de 03/12/2026: **sim**, o App AVX lembra o titular, todo mês, de testar a sirene e os
sensores de segurança. É uma funcionalidade nova, desenhada no fluxograma antes da tela ([arvore.md](fluxo/arvore.md)):

- **onde:** um aviso que pede ação no início (AV), **só ao titular**, depois de todos os outros (segurança, casa vazia,
  cena nova, regra parada), com o caminho para S4, onde ele vê os sensores e a sirene; também pela notificação do App
  AVX, se o titular a escolheu em J3;
- **quando:** **uma vez por mês**, no dia da entrega (o dia do termo, DEC-112; nos meses sem esse dia, no último), às
  10h, fora do horário de silêncio; o aviso fica no início até o titular abrir S4 ou dispensar, e volta no mês
  seguinte; sem sensores de segurança na casa, não há lembrete;
- **como desligar:** em **Ajustes › Avisos**, o lembrete se desliga e se liga de novo, a **3 toques**; ele não é um
  aviso de segurança (DEC-051), por isso pode ser desligado; desligado, o App AVX não insiste;
- **o que ele não faz:** o App AVX **não aciona a sirene sozinho** e não testa nada: o teste é do titular, na própria
  casa. O "ninguém testa" das DEC-073 e DEC-075 continua (nem o instalador na entrega nem a casa sozinha); o lembrete
  só avisa.

Toques: do aviso a S4, I › o aviso › ver os sensores, **2**; dispensar, **2**. Funciona sem internet e sem a
mensalidade (é da Central); a notificação no celular precisa de internet. A tela entra no código do App AVX com o
desenho de AV e de S4 já aprovados. Completa as DEC-073 e DEC-075 e muda a seção 9 do rascunho dos
[Termos](juridico/termos-de-uso-produto.md).

## DEC-167 — Quem dá o consentimento da criança (completada pela DEC-173)

Resposta do Jean à Q-180, de 03/12/2026, como sugerido. O consentimento do mordomo (e os outros de J4) do morador com
limites menor de idade é dado pelo titular **só se ele declarar, ao dar, que é o responsável legal da criança**
(LGPD, art. 14, § 1º). Se não for, o consentimento passa ao **pai ou à mãe que mora na casa** (um morador adulto), que
ganha, em Ajustes › Pessoas › a criança (J1a), **só os consentimentos daquela criança**: dar e retirar. O titular
continua cuidando do resto de J1a (papel, ambientes, tirar). A declaração fica guardada com o consentimento (data,
versão do texto e quem declarou, `consentimentos` no [dados.md](fluxo/dados.md)). Completa a DEC-072.

## DEC-166 — O contexto da OpenAI sem quem não consentiu, sem a criança e sem os hóspedes (completada pela DEC-173)

Resposta do Jean à Q-179, de 03/12/2026, como sugerido. O contexto completo que vai à OpenAI com o pedido (DEC-035)
**tira os dados de quem não deu o consentimento do mordomo, da criança e dos hóspedes**: sem nome nem histórico; no
máximo, **"um morador"**. A Central monta o contexto só com os nomes, o histórico e a `lembranca` de quem consentiu;
a criança (o morador com limites menor de idade) nunca vai pelo nome, nem com o consentimento dado pelo responsável, e
os hóspedes, que o produto não identifica (DEC-012), nunca aparecem além da presença ("tem alguém na sala"). Muda o
[mordomo.md](fluxo/mordomo.md) (seção 3), o [dados.md](fluxo/dados.md) (seção 9) e o rascunho da
[Política](juridico/politica-de-privacidade-produto.md) (seção 4.2). Completa a DEC-035.

## DEC-165 — O que o credenciamento do instalador pede

Resposta do Jean à Q-178, de 03/12/2026. Credenciar um instalador (P5, no painel técnico) pede: o **documento com
foto**, o **CNPJ**, quando for empresa, o **certificado da NR-10 válido**, com a validade, e o **contrato assinado com a
AVX** (pelo gov.br, como os outros contratos, DEC-126). O painel guarda o nome, o e-mail, o tipo e o número do
documento, o CNPJ, a validade da NR-10 e a data do contrato; a imagem do documento é só conferida, sem ficar guardada,
e o contrato fica com os outros contratos da AVX. Com a NR-10 vencida, o instalador não recebe casa nova nem visita até
mandar a nova. Credenciar continua a 4 toques, mais os campos ([frota.md](fluxo/frota.md)). Completa a DEC-030.

## DEC-164 — O rascunho da Política e dos Termos do produto, e as decisões de negócio dele (substituída em parte pela DEC-220)

Aprovação do Jean de 03/12/2026, registrada em 03/12/2026. O **rascunho** da
[Política de Privacidade](juridico/politica-de-privacidade-produto.md) e dos [Termos de Uso](juridico/termos-de-uso-produto.md)
do produto (PR 22 do plano do projeto inteiro, feito por uma segunda sessão e mergeado pelo orquestrador no #47)
**saiu**, em `docs/juridico/`, e **espera a revisão jurídica do Jean** (DEC-016) antes de ir ao site. Todas as decisões
de negócio que o rascunho deixou para o Jean foram **aprovadas como sugerido**, e os textos já as seguem:

- **a empresa:** a razão social, o CNPJ e o endereço são os do contrato, preenchidos na publicação;
- **os Termos são uma página pública**, com versão e data, e o contrato de cada venda os cita pela versão;
- **no atraso do restante, só a mensalidade espera:** ela começa depois do pagamento, com a multa e os juros da lei; a
  garantia continua começando na data do termo (DEC-112); os meios de pagamento ficam na cobrança (PR 20);
- **o que fica fora da garantia**, além do aparelho que não é do catálogo (DEC-049): o aparelho do catálogo comprado
  depois e instalado por quem não é credenciado, o mau uso, o surto elétrico, a água fora de aparelho feito para isso, a
  mudança por quem não é credenciado, as pilhas e baterias, e o roteador e a internet do cliente (completa a DEC-011);
- **a mensalidade:** o valor fica na proposta e no App AVX; ela para depois de **10 dias** de atraso, com aviso antes;
  o titular cancela no App AVX (DEC-157), e o cancelamento vale **no fim do mês pago**; o reajuste é anual, com **30
  dias** de aviso;
- **a Central nova é paga pela AVX** quando o SSD morre dentro da garantia (completa a DEC-132);
- **as responsabilidades** da seção 16 dos Termos: a AVX responde pelo projeto, pela instalação e pelos aparelhos do
  catálogo, nos limites do CDC; não responde pela internet e pelo roteador do cliente, pelos serviços de terceiros nem
  pelos aparelhos de fora do catálogo; o cliente cuida do celular e do código de entrada;
- **a mudança nos textos** é avisada com **30 dias**, e quem não aceitar os Termos novos cancela a mensalidade sem custo;
- **os sinais técnicos** ficam **90 dias** no servidor, e todos saem no "entregar a casa" (completa a DEC-134);
- **o serviço do tempo e o prazo de guarda da OpenAI** se conferem na publicação e entram no texto (DEC-020, DEC-089);
- **o aviso a hóspedes e funcionários** (DEC-093): três frases prontas, escritas com a publicação;
- **o arrependimento:** **7 dias** da assinatura, com a **devolução do sinal** (CDC, art. 49).

**No fluxograma**, o [dados.md](fluxo/dados.md) passa a dizer dois pontos que a Política precisou dizer: o
**endereço da Central na rede da casa** (DEC-145) sai da casa e vai ao servidor da AVX, que o escreve num registro
público (seção 9), e os **avisos pelo WhatsApp** ficam guardados na Evolution, como as conversas, e o reset também os
apaga (seções 9 e 10).

**Ficam em aberto**, como questões: o contexto que vai à OpenAI com dados de quem não consentiu, da criança e de
hóspedes (Q-179); quem dá o consentimento da criança (Q-180); o App AVX lembrar todo mês de testar a sirene e os
sensores (Q-181); as três foram respondidas nas DEC-166 a DEC-168. **O que a revisão jurídica pode reabrir** (o acesso sem registro da DEC-041, o acesso que o cliente
não corta da DEC-016, os sensores que ninguém testa das DEC-073 e DEC-075 e o "é da casa" da DEC-012) fica para a
leitura do Jean; se alguma virar questão, ele diz.

## DEC-163 — A pasta central/: o Headscale no endereço automático, e as regras da Central

Aprovação do Jean de 03/12/2026, registrada em 03/12/2026. A pasta [`central/`](../central/LEIA-ME.md) (PR 13 do plano
do projeto inteiro, feita por uma segunda sessão e mergeada pelo orquestrador no #46) fica como está, com:

- **o Headscale no endereço automático do Dokploy**, como o n8n (DEC-054), e **não** em `headscale.avxautomacao.com.br`:
  nada entra no DNS para ele, e o `login_server` do cliente do túnel é esse endereço, escrito quando o Jean montar o
  Headscale.

Aprovadas como **regras da Central**:

- **nunca religar o `default_config`** do Home Assistant, porque ele liga o Nabu Casa (ADR 0010) e os avisos que vêm
  de fora;
- **a câmera fora do histórico** (DEC-035): o histórico nunca guarda a imagem nem o estado da câmera;
- **o histórico guardado por dias** (cerca de 10 anos no `recorder`), e a **limpeza pelo disco cheio** (DEC-047) entra
  com a integração da AVX, no PR 15 ou no PR 17;
- **a porta da integração separada da tela de administração** do Home Assistant, para a regra do túnel (ADR 0013) não
  deixar o servidor chegar à tela de administração; resolvida no PR 15 ou no PR 17;
- **a voz local, o bluetooth e o app do Home Assistant** (`conversation` e `assist_pipeline`, `bluetooth`,
  `mobile_app`) ficam fora e voltam no PR que os usar, com a razão;
- **as regras de acesso do Headscale** (a ACL do ADR 0013) entram num arquivo deste repositório quando o Jean montar o
  Headscale, com o passo a passo do orquestrador.

**O complemento do Postgres e a integração do rádio Zigbee** ganham uma DEC curta depois do teste no primeiro
Raspberry. (Em parte substituído pela DEC-181: o rádio Zigbee saiu.)

## DEC-162 — Aprovado o plano do projeto da casa e do resumo dos números

Aprovação do Jean de 03/12/2026, registrada em 03/12/2026. O [plano do projeto da casa](planos/projeto-da-casa.md)
(PR 14a do plano do projeto inteiro, feito por uma segunda sessão e mergeado pelo orquestrador no #45) está
**aprovado, com todas as sugestões**, como a DEC-106 foi para o cadastro:

- **a planta sai 30 dias depois do termo de entrega**; fica só o gêmeo, que basta para reinstalar;
- **só a última versão do projeto**: uma linha por casa vendida;
- **o "entregar a casa" apaga os resumos dos números daquela casa**, porque o dono antigo não pode receber as frases
  prontas da casa nova; o item entra na lista do reset (muda a DEC-134), no [frota.md](fluxo/frota.md) ("O entregar a
  casa") e no [dados.md](fluxo/dados.md) (seção 10);
- **os resumos da chave velha saem 30 dias depois da troca da chave** (DEC-147), em todas as casas, mesmo nas que
  estavam fora do ar na troca;
- **a casa revendida:** no "entregar a casa", o projeto passa à casa vendida do novo dono, quando houver uma; até lá,
  fica com a do primeiro comprador;
- **o volume dos arquivos** (o gêmeo, a planta e os PDFs da DEC-109) é montado no contêiner do n8n pelo Jean, no
  Compose, com o passo a passo do orquestrador;
- **a leitura da DEC-147:** o "sem saber de que casa" vale para o cálculo do resumo, que é o mesmo em toda a frota;
  para a DEC-139 funcionar, o n8n recebe do banco o `central_no` das casas onde o resumo aparece, e nada mais;
- **o gatilho do `sql/003`** que anota os arquivos a apagar do volume passa a anotar também os **PDFs da proposta e do
  contrato** (`avx.propostas.arquivo` e `avx.vendas.contrato_arquivo`, do `sql/002`), que hoje se perdem quando a
  limpeza apaga em cascata.

**As bases legais** (a execução do contrato e da garantia para o projeto, art. 7º, V; o legítimo interesse para o
resumo, art. 7º, IX) são **tarefa jurídica do Jean** (DEC-016), na leitura da Política do produto (DEC-164).

A ordem é a da seção 6 do plano: o `sql/003`, depois os workflows (dentro do PR 14), o teste só com dados inventados e,
por último, a linha na Política do produto; a gravação de verdade só começa depois dela.

## DEC-161 — O site novo está aprovado, na variante A, com o Início inteiro

Aprovação do Jean de 03/12/2026, registrada em 03/12/2026. A prancheta do site novo (PR 12 do
[plano do projeto inteiro](planos/projeto-inteiro.md), feita por uma segunda sessão e mergeada pelo orquestrador no
`avxautomacao` #20 e #22 e aqui no #42 e #44) foi aprovada na **variante A**: **o simulador é a ação principal do
Início**, e pedir a proposta direto fica ao lado. Também aprovados:

- **"Telefone (opcional)"** no formulário, como o site já diz: o [venda.md](fluxo/venda.md) (seção 2) e o
  [dicionário](fluxo/dados.md) (`cliente_contato`) deixam de dizer "celular";
- **"Recomeçar o projeto"**, separado das ações de pedir, depois da lista, com a pergunta e as respostas
  **"Recomeçar"** e **"Agora não"** (apaga o projeto do navegador; 2 toques);
- **o aviso antes de pedir** quando o resumo passa de 3.000 letras (o limite da mensagem), até o cadastro levar o
  projeto como dado;
- **o aviso de cookies como hoje**, com "Recusar" e "Aceitar" do mesmo peso.

**O Início, com as partes que o Jean pediu de volta**, nesta ordem: a promessa, as frases da marca, a linha AVX, a
demonstração do App AVX, as marcas compatíveis (com a linha de compatibilidade), o portfólio com a valorização (só
"valorização estimada de até 11,3%*", com a fonte na mesma página), como funciona e a chamada final. **Nenhuma é a ação
principal**; o simulador continua no centro. A ordem entra no [venda.md](fluxo/venda.md) ("O caminho inteiro").

**O portfólio** só entra no site publicado com o **primeiro projeto real aprovado** pelo Jean, sem construtora; até lá,
o site em código (PR 18) não mostra a parte do portfólio.

**A prancheta** entra no [índice das pranchetas](design/pranchetas.md), com as capturas de
[`capturas/site/`](design/capturas/site/LEIA-ME.md), e fica no site como referência até o site novo virar código (PR 18),
como a do painel (DEC-160).

## DEC-160 — O painel técnico está aprovado, na variante A

Aprovação do Jean de 03/12/2026, registrada em 03/12/2026. A prancheta do painel técnico (PR 11 do
[plano do projeto inteiro](planos/projeto-inteiro.md), feita por uma segunda sessão e mergeada pelo orquestrador no
`avxautomacao` #21 e #22 e aqui no #43 e #44) foi aprovada na **variante A**: no largo, as seções numa coluna à
esquerda, com "Entregar a casa" separado no fim; no celular, as seções ficam atrás de "Seções". Também aprovados:

- **os nomes das seções** (o [frota.md](fluxo/frota.md) deixava para o design): Início (P), Centrais (P1),
  Atualizações (P2), Clientes (P3), Casas vendidas (P4), Instaladores (P5), Equipe (P7) e Entregar a casa (P6);
- **o código da Central:** "AVX-" e 4 algarismos (como AVX-0142), o mesmo que o titular vê em Ajustes › A Central
  (J7) e manda ao `sac@` (DEC-132); entra no [dicionário](fluxo/dados.md) (`central_codigo`) e no `frota.md` ("O
  suporte");
- **a busca pelo código** no alto de P1;
- **o reset (P6) confirmado escrevendo o código da Central**, porque não tem volta, e "Fazer o reset" com a cara do
  perigo, nunca a da ação principal comum;
- **cada papel só vê o que é dele:** a venda vê só Clientes; o suporte, só Início e Centrais; o administrador, tudo;
- **sem "tempo ligada"** nos sinais técnicos: o `sinais_tecnicos` fica como está.

**Em aberto:** os dados do credenciamento do instalador (documento, CNPJ, a NR-10), na Q-178 (respondida pela DEC-165).

**A prancheta** entra no [índice das pranchetas](design/pranchetas.md), com as capturas de
[`capturas/painel/`](design/capturas/painel/LEIA-ME.md), e sai do site no PR 16 (o painel em código), pela mesma regra
das pranchetas do App AVX; até lá, fica como referência.

## DEC-159 — A seção Ajustes do App AVX está aprovada, na variante A

Em parte mudada pela DEC-174: o horário de silêncio e o pôr no lugar seguem a árvore, e não a prancheta.

Aprovação do Jean de 03/12/2026, registrada em 03/12/2026. O Jean escolheu a **variante A (uma lista só)** da prancheta
da seção Ajustes (J, JC e J1 a J11), **sem ajustes**. Com isso, como na Casa, em Cenas e na Segurança (DEC-149,
DEC-152, DEC-155):

- a variante B (os assuntos em grupos com rótulo) sai, e os assuntos de Ajustes seguem o padrão de lista do App AVX
  (o nome abre o assunto, como está em palavra embaixo), numa lista só, na ordem da [árvore](fluxo/arvore.md);
- o "A confirmar" sai, porque as Q-175 a Q-177 viraram as DEC-156 a DEC-158 como sugerido, e o desenho fica o da
  sugestão;
- a prancheta sai do site: o desenho aprovado fica nas [capturas da variante A](design/capturas/app/ajustes/) e no
  histórico do `avxautomacao` (o commit da prancheta sem o "A confirmar"), e o código da seção (PR 15 do plano) nasce
  dos componentes e das capturas;
- a próxima prancheta é a do **mordomo (M)**, a última seção do App AVX; o gêmeo 3D (G) segue com prancheta própria,
  depois do teste num Android de entrada (DEC-144).

## DEC-158 — Ligar a sirene de novo: no mesmo lugar, sem confirmação

Resposta do Jean de 03/12/2026, registrada em 03/12/2026. Responde à Q-177 (como sugerido). Completa a DEC-154.

- Com a sirene desligada, S4 mostra "desligada" e, no lugar do "desligar a sirene", **"ligar a sirene"**, só para o
  titular.
- **Sem confirmação**, porque ligar não tira proteção. Segurança › Sensores de segurança › ligar, **3 toques**, dentro
  da meta da DEC-013.

## DEC-157 — Cancelar a mensalidade: no fim da tela da mensalidade

Resposta do Jean de 03/12/2026, registrada em 03/12/2026. Responde à Q-176 (como sugerido).

- Em J6, com a mensalidade ativa, **"cancelar a mensalidade"** fica no fim e separado, só para o titular, **com
  confirmação e o que para escrito antes do sim**: o mordomo na nuvem, o acesso de fora e a regra de chegar e sair
  (DEC-011, DEC-032, DEC-060).
- Ajustes › Mensalidade › cancelar › confirmar, **4 toques**, exceção à meta da DEC-013, pelo mesmo motivo das outras
  ações do fim e separadas (regra 7 da árvore).

## DEC-156 — A tela "Convidar alguém" (JC): o celular e o papel

Resposta do Jean de 03/12/2026, registrada em 03/12/2026. Responde à Q-175 (como sugerido). Detalha a DEC-024 e a
DEC-081.

- **JC** tem o celular e o papel: **morador**, já escolhido, ou **morador com limites**, que só o titular vê (regra 8 da
  árvore). O morador adulto convida só como morador.
- A ação principal é **enviar**, que abre o compartilhar do celular (DEC-092).
- Escolher "com limites" soma **1 toque** (5, exceção como os outros convites); os ambientes liberados se escolhem
  depois, na pessoa (J1a).
- A linha JC entra na tabela das telas da [árvore](fluxo/arvore.md).

## DEC-155 — A seção Segurança do App AVX está aprovada, na variante A

Aprovação do Jean de 03/12/2026, registrada em 03/12/2026. O Jean escolheu a **variante A (a lista)** da prancheta da
seção Segurança (S, S1, S2, S3 e S4), **sem ajustes**. Com isso, como na Casa e em Cenas (DEC-149, DEC-152):

- a variante B (um bloco para cada porta e para o alarme) sai, e as portas e o alarme seguem o padrão de lista do App
  AVX (o nome abre o item, o estado em palavra embaixo, a ação à direita);
- o "A confirmar" sai, porque as Q-173 e Q-174 viraram as DEC-153 e DEC-154 como sugerido, e o desenho fica o da
  sugestão;
- a prancheta sai do site: o desenho aprovado fica nas [capturas da variante A](design/capturas/app/seguranca/) e no
  histórico do `avxautomacao` (o commit da prancheta sem o "A confirmar"), e o código da seção (PR 15 do plano) nasce
  dos componentes e das capturas;
- a próxima prancheta é a de **Ajustes**, a pedido do Jean, e a do mordomo (M) vem depois dela.

## DEC-154 — Desligar a sirene: no fim dos sensores, e ela fica desligada (completada pela DEC-158)

Resposta do Jean de 03/12/2026, registrada em 03/12/2026. Responde à Q-174 (como sugerido). Detalha a DEC-062.

- Em S4, a sirene mostra o estado: **ligada, desligada ou tocando**.
- No fim e separado, "desligar a sirene", só para o titular, **com confirmação e o risco escrito antes do sim** (regra 7
  da [árvore](fluxo/arvore.md); o risco da DEC-062).
- **Desligada, ela fica assim até o titular ligar de novo**, e a que estiver tocando para na hora. O aviso aos adultos
  continua sem poder ser desligado (DEC-051, DEC-062), e o mordomo não desliga (DEC-086).
- Segurança › Sensores de segurança › desligar › confirmar, **4 toques**, como exceção à meta da DEC-013, pelo mesmo
  motivo do apagar uma cena (DEC-151).

## DEC-153 — As palavras da porta e do alarme

Resposta do Jean de 03/12/2026, registrada em 03/12/2026. Responde à Q-173 (como sugerido).

- **A porta** mostra o estado da fechadura: **trancada ou destrancada**; a ação é **trancar ou destrancar**, sempre com
  confirmação (DEC-008).
- **O alarme** está **armado, desarmado ou disparado**; a ação é **armar ou desarmar**, sempre com confirmação.
- **A porta aberta de verdade** fica com o sensor de abertura, em S4.
- As linhas S, S1 e S2 da [árvore](fluxo/arvore.md), as jornadas e o [dicionário](fluxo/dados.md) passam a usar essas
  palavras; os toques não mudam.

## DEC-152 — A seção Cenas do App AVX está aprovada, na variante A

Aprovação do Jean de 03/12/2026, registrada em 03/12/2026. O Jean escolheu a **variante A (a lista)** da prancheta da
seção Cenas (C, C1, C2 e C3), **sem ajustes**. Com isso, como na Casa (DEC-149):

- a variante B (os blocos) sai, e a linha C da [árvore](fluxo/arvore.md) fica como está;
- a lista de cenas (o nome que abre a cena, à esquerda, e o "Ligar" à direita) passa a ser o padrão de lista do App AVX
  e entra na página de componentes do `avxautomacao`;
- o "A confirmar" sai da C1, porque as Q-171 e Q-172 viraram as DEC-150 e DEC-151 como sugerido, e o desenho fica o
  da sugestão;
- a prancheta sai do site: o desenho aprovado fica nas [capturas da variante A](design/capturas/app/cenas/) e no
  histórico do `avxautomacao` (o commit da prancheta sem o "A confirmar"), e o código da seção (PR 15 do plano) nasce
  dos componentes e das capturas.

## DEC-151 — Mudar e apagar uma cena, na própria cena

Resposta do Jean de 03/12/2026, registrada em 03/12/2026. Responde à Q-172 (como sugerido). Substitui em parte a DEC-027.

- **Onde:** na própria cena (C1). "Mudar a cena" abre a C2 com os estados dela; "apagar a cena" fica no fim, separado,
  com confirmação (regra 7 da [árvore](fluxo/arvore.md)).
- **Quem muda e apaga cada tipo:**
  - a cena de uma pessoa: o titular e o morador adulto;
  - a cena do mordomo: o titular;
  - a cena de entrega: o titular (o instalador, só até a entrega, DEC-030);
  - o morador com limites: nenhuma (DEC-026).
- **A DEC-027 fica substituída em parte:** o morador adulto continua criando cenas e mudando as das pessoas, mas não muda nem apaga
  a cena do mordomo nem a de entrega.
- **Os toques**, consequência do caminho aprovado: apagar é Cenas › a cena › apagar › confirmar, **4 toques**, e mudar
  é Cenas › a cena › mudar › os estados › salvar, **4, mais 1 por estado**, como montar a cena de entrega (DEC-117).
  Os dois ficam como exceções à meta da DEC-013, pelo mesmo motivo das outras (o apagar não volta atrás e fica no fim e
  separado, como o tirar um morador da DEC-096).

## DEC-150 — As favoritas se escolhem na própria cena

Resposta do Jean de 03/12/2026, registrada em 03/12/2026. Responde à Q-171 (como sugerido).

- Cada pessoa escolhe as suas favoritas do início (até 4, DEC-067) **na própria cena (C1)**: "nas suas favoritas",
  ligado ou desligado. Cenas › a cena › favorita, **3 toques**.
- Com 4 já escolhidas, o App AVX pede para tirar uma antes.
- O "escolher as favoritas" do início vazio leva à lista de Cenas (C).
- O morador com limites também escolhe as dele, entre as cenas dos ambientes liberados (DEC-026).

## DEC-149 — A seção Casa do App AVX está aprovada, na variante A

Aprovação do Jean de 03/12/2026, registrada em 03/12/2026. O Jean escolheu a **variante A (a lista)** da prancheta da
seção Casa (I, AV, H, A1 e A2), **sem ajustes**. Com isso:

- a variante B (o resumo da casa no alto) sai, e a linha I da [árvore](fluxo/arvore.md) fica como está;
- as peças das telas da Casa (o topo com o mordomo, o grupo, a cena favorita, o passo do clima e do brilho, o link
  como alvo de 44 px) passam a ser **componentes** do `avxautomacao` (`assets/design/componentes.css`), e as telas que
  vierem depois são montadas com elas;
- a prancheta sai do site, para não haver duas cópias da mesma tela: o desenho aprovado fica nas
  [capturas da variante A](design/capturas/app/casa/) e no histórico do `avxautomacao` (o commit `c79d374`), e o
  código da seção (PR 15 do plano) nasce dos componentes e das capturas;
- uma correção de texto **da sessão, fora da aprovação do Jean**, porque a DEC-019 manda e não muda o desenho: no aviso da cena nova do mordomo (AV), a frase
  "ela só existe com o seu sim" passa a "ela já está pronta para usar e só roda sozinha com o seu sim".

## DEC-148 — O alerta no modo claro fica como está, sem tom novo

Resposta do Jean de 03/12/2026, registrada em 03/12/2026. O alerta (`--estado-alerta`) continua **como fundo de selo**, com o texto em
`--ink` e a palavra do estado escrita, e, no aviso que pede ação, como a borda da esquerda; **nunca como texto nem como
tom próprio** do modo claro. O perigoso e o erro continuam com o Vermelho AVX como borda,
sempre com a palavra (`assets/design/componentes.css` do `avxautomacao`).

## DEC-147 — A chave do resumo dos números vai a cada Central pelo túnel, a mesma para a frota

Resposta do Jean de 03/12/2026, registrada em 03/12/2026. Responde à Q-170 (como sugerido). O servidor manda a **chave do resumo** (o HMAC da DEC-091 e da DEC-140) a
cada Central **pelo túnel** (ADR 0013), e ela fica só na integração da AVX, fora do App AVX e de qualquer tela, como a do
mordomo. A chave é **a mesma para a frota inteira**, porque o n8n compara o resumo do número que escreve no WhatsApp sem
saber de que casa ele é. Quem abrir uma Central lê a chave; por isso, **se uma Central for aberta ou roubada, a chave é
trocada em todas** (o que decorre disso: cada Central recalcula os resumos dela e os manda de novo). A Central nunca manda o número em si
(DEC-091).

## DEC-146 — Uma chave da OpenAI por Central, criada e apagada pelo n8n

Resposta do Jean de 03/12/2026, registrada em 03/12/2026. Responde à Q-169 (como sugerido). Aprovada a proposta do [arquitetura.md](fluxo/arquitetura.md), seção "A chave do
mordomo em cada Central": **um projeto só do mordomo** na conta da OpenAI da AVX, com os limites de uso; **uma chave por
Central** (uma conta de serviço com o nome feito do código da Central, nunca o do cliente), **criada e apagada pelo n8n**
pela API de administração da OpenAI; a chave vai à Central pelo túnel (ADR 0013) e fica só na integração da AVX; a
**mensalidade** apaga a chave quando para e cria outra quando volta (DEC-135); a **chave de administrador** fica só no
servidor, como credencial do n8n. Se a Central for roubada ou a casa for entregue, a AVX apaga só aquela chave.

## DEC-145 — O App AVX acha a Central pelo registro público e, onde o roteador deixar, pela própria Central

Resposta do Jean de 03/12/2026, registrada em 03/12/2026. Responde à Q-168 (como sugerido). O nome da Central (`<código>.casa.avxautomacao.com.br`, DEC-137) leva a ela
dentro de casa por dois caminhos juntos: **(a) um registro público** com o endereço da Central na rede da casa, escrito
pelo servidor (nunca à mão) quando a Central avisa que o endereço mudou; e **(b) a Central respondendo o próprio nome**,
com o roteador mandando a ela as perguntas de nomes, **onde o roteador deixar**. Onde o roteador não deixar trocar o
servidor de nomes, fica **só o (a)**, e, sem internet, a casa segue pelos keypads, pela voz local e pelas regras. O
**instalador confere o roteador na montagem** (DEC-116). **Antes da prancheta** do App AVX dentro de casa, um teste num
iPhone e num Android de verdade confere a permissão de acessar a rede local que o navegador pode pedir.

## DEC-144 — O gêmeo é sempre 3D, leve, e o "reduzir movimento" tira só as animações

Resposta do Jean de 03/12/2026, registrada em 03/12/2026. Responde à Q-167, **não como sugerido**: o gêmeo (G) é **sempre 3D**, **sem a planta vista de cima** como troca.
Ele é **leve**: uma casa simples, sem sombra, com o estado dos aparelhos marcado. É **testado num Android de entrada
antes de a prancheta do gêmeo ser aprovada**. Quando o celular pede menos movimento, saem **as animações**, não o 3D. O
ambiente continua abrindo também pela lista do início (A1, DEC-068).

## DEC-143 — Claro e escuro: o site só no escuro; o App AVX e o painel nos dois

Resposta do Jean de 03/12/2026, registrada em 03/12/2026. Responde à Q-166 (como sugerido). O **site novo** fica **só no escuro** da marca, como hoje. O **App AVX** tem **os
dois modos, seguindo o celular**, com o claro feito do `--paper` e do `--bone` da paleta, sem cor nova. O **painel
técnico** tem **os dois, começando no claro**, que lê melhor o texto pequeno. Os dois modos saem dos mesmos nomes de
token, só com os valores trocando.

## DEC-142 — O App AVX tem visual próprio, pelo padrão de marca

Resposta do Jean de 03/12/2026, registrada em 03/12/2026. Responde à Q-165 (como sugerido). O App AVX tem **visual próprio, pelo padrão de marca** da AVX (o `CLAUDE.md` do
`avxautomacao`), sem copiar o vidro da Apple nem as cores dinâmicas do Google. Do celular, só o que não muda com a
moda: as bordas seguras, o claro ou o escuro do aparelho (DEC-143) e o pedido de menos movimento.

## DEC-141 — O servidor da AVX entra no túnel, com a etiqueta `servidor`

Resposta do Jean de 03/12/2026, registrada em 03/12/2026. Responde à Q-164 (como sugerido). O servidor da AVX entra no túnel do Headscale como **mais um nó**, com a
etiqueta **`servidor`**, e as regras (ACL) ficam assim: `servidor` → `central` **só na porta da integração da AVX**;
`central` → `servidor` **só na porta de entrada do n8n** (o projeto da casa, o resumo dos números, os sinais técnicos e
os avisos); **Central com Central, nunca**. É por ele que passam o WhatsApp, os avisos, as atualizações, o suporte
(DEC-130) e o acesso de fora (DEC-137). Isso muda os itens 3, 4 e 5 do ADR 0010: a proposta da sessão
([propostas/adr-servidor-no-tunel.md](propostas/adr-servidor-no-tunel.md)), junto com o portão do App AVX e o painel com
HTTPS, **virou o ADR 0013** do `saas-standards` (03/12/2026). Até o Jean montar o DNS, o Headscale e o servidor no
túnel, nada disso está no ar (ADR 0013, item 9).

## DEC-140 — O projeto da casa e o resumo dos números no banco `avx`, por um plano próprio

Resposta do Jean de 03/12/2026, registrada em 03/12/2026. Responde à Q-163 (como sugerido). O servidor guarda o **projeto da casa** (`projetos_casa`, ligada à casa vendida,
em JSON, sem dado de pessoa; o gêmeo e a planta como arquivo no servidor da AVX, ligado à mesma linha) e o **resumo
dos números** (`numeros_resumo`, um HMAC de cada número de titular e morador, DEC-091; a chave secreta fica no n8n, e
como a Central, que calcula o resumo, usa a mesma chave é a DEC-147) no banco `avx` (ADR 0012). Tabela nova é mudança de banco: entra por um **plano próprio**, aprovado pelo
Jean como o do cadastro (DEC-098, DEC-106), com um `sql/` novo e uma **linha nova na Política**. O projeto fica
enquanto existir a casa vendida (DEC-017, DEC-038).

## DEC-139 — A casa caiu: o servidor pergunta ao Headscale

Resposta do Jean de 03/12/2026, registrada em 03/12/2026. Responde à Q-162, **não como sugerido**: sem sinal novo a cada 5 minutos. Para saber se a casa está no ar, o n8n
**pergunta ao Headscale se o nó da Central está ligado** (o estado e a hora em que ele foi visto por último). Se não
está, o n8n responde pelo WhatsApp com a frase pronta da casa sem conexão; se a OpenAI não responde, com a outra
(DEC-088). A mesma hora do Headscale conta as **24 horas sem sinal** do painel e do `sac@` (DEC-131). A chave da API do
Headscale fica só como credencial do n8n.

## DEC-138 — Os avisos no celular: o push cifrado pela Central, e o WhatsApp

Resposta do Jean de 03/12/2026, registrada em 03/12/2026. Responde à Q-161 (como sugerido). Os avisos chegam pelas **notificações do próprio navegador** (o push do app web
instalável, DEC-120): a Central **cifra** o aviso para o navegador de cada pessoa e o manda ao servidor da AVX pelo
túnel, e o servidor **só repassa** ao serviço da Apple ou do Google, sem guardar; nem a AVX nem a Apple ou o Google
leem o texto. A chave do push (VAPID) fica no servidor, como credencial do n8n. Pelo **WhatsApp**, os avisos vão pela
Evolution, onde ficam como conversa (DEC-040, DEC-043).

## DEC-137 — Um endereço só para o App AVX, e um nome que não diz nada para cada Central (muda em parte pela DEC-204)

Resposta do Jean de 03/12/2026, registrada em 03/12/2026. Responde à Q-160, **não como sugerido** em parte. O App AVX tem **um endereço só, `app.avxautomacao.com.br`, para
todas as casas**; o **login diz qual é a casa**. Por baixo, cada Central tem um nome feito **do código dela, que não
diz nada** (`<código>.casa.avxautomacao.com.br`), com **um certificado só para todas** (o de todos os nomes debaixo de
`casa.avxautomacao.com.br`). **Nunca o nome do cliente**: os certificados ficam num registro público. **Nenhuma porta
aberta em roteador.** Fora de casa, o app passa pelo **servidor da AVX** (o portão), que confere a mensalidade
(DEC-032) e o papel (DEC-026) e repassa pelo túnel (DEC-141), sem guardar nada (DEC-042). O **Jean faz o DNS uma vez**,
com o passo a passo do orquestrador; o que entra no DNS está no [plano do projeto inteiro](planos/projeto-inteiro.md),
seção 4. O n8n continua no endereço automático do Dokploy (DEC-054); o app e o painel (DEC-130) ganham nomes debaixo de
`avxautomacao.com.br`. **Quem serve o quê** (muda em parte a DEC-120): o app (as telas) vem de
`app.avxautomacao.com.br` e fica guardado no celular; os dados e os comandos da casa vêm sempre da Central, direto pela
rede da casa ou, fora dela, pelo portão. Como o app acha a Central dentro de casa, com e sem internet, está na DEC-145.

## DEC-136 — O pedido ao mordomo vai da Central direto à OpenAI

Resposta do Jean de 03/12/2026, registrada em 03/12/2026. Responde à Q-159, **não como sugerido**: o pedido ao mordomo vai **da Central direto à OpenAI**, sem passar pelo
servidor da AVX; o servidor não vê o contexto, a voz nem a foto. O item 4 do ADR 0010 não muda por causa disso: o
mordomo não usa o túnel. A chave da OpenAI fica, então, em cada Central; a proposta de como (uma chave por casa, que a
AVX revoga) e de como a mensalidade liga e desliga o mordomo está no [arquitetura.md](fluxo/arquitetura.md), seção "A
chave do mordomo em cada Central", e foi aprovada na DEC-146.

## DEC-135 — A assinatura do Asaas acha a Central pela casa vendida

Resposta do Jean de 03/12/2026, registrada em 03/12/2026. Responde à Q-158 (como sugerido). A assinatura do Asaas guarda o número da **casa vendida** (o `id` dela no
banco `avx`), e a casa vendida guarda o **nó da Central** no túnel (`central_no`). Quando o Asaas avisa que a mensalidade
começou ou parou, o n8n segue esse caminho até a Central e liga ou desliga o mordomo na nuvem e o acesso de fora daquela
casa (DEC-032, DEC-060, DEC-125).

## DEC-134 — O "entregar a casa": até 15 dias, o desistir em J8, e o que sai no reset (completada pelas DEC-162 e DEC-164)

Resposta do Jean de 03/12/2026, registrada em 03/12/2026. Responde à Q-157 (como sugerido). O administrador faz o pedido em **até 15 dias** (como o prazo de acesso da
LGPD, art. 19). Enquanto espera, o titular vê em J8 que o pedido foi feito e **pode desistir ali** (J8 ganha o
"desistir"); o pedido fica no início do painel até ser feito. **No reset**, a assinatura do Asaas daquela casa é
**cancelada** e os **sinais técnicos** guardados daquela Central **saem do servidor**; a casa vendida fica no cadastro
pelo prazo de quem comprou (DEC-031). Completa a DEC-038.

## DEC-133 — A atualização vai para todas as Centrais de uma vez, sem ondas

Resposta do Jean de 03/12/2026, registrada em 03/12/2026. Responde à Q-156, **não como sugerido**: o **administrador libera**, e a versão vai para **todas as Centrais de
uma vez**, depois dos **7 dias na casa de teste** (DEC-127), **sem ondas**. A atualização roda **de madrugada, no
horário de cada casa**. Cada Central guarda a versão anterior e **volta para ela sozinha** se não subir certo; o
administrador também pode mandar voltar, pelo painel. Substitui o "em ondas" da DEC-010 e da DEC-127.

## DEC-132 — O suporte acha a Central pelo código dela; o SSD que morre volta pelo projeto

Resposta do Jean de 03/12/2026, registrada em 03/12/2026. Responde à Q-155 (como sugerido). O suporte acha a Central pelo **código da Central**, que o titular vê em
Ajustes › A Central (J7) e manda no e-mail ao `sac@`; o suporte não lê o cadastro (DEC-029, DEC-034). Se o titular não
souber o código, o administrador acha a casa em P4a e passa ao suporte só o código. **Quando o SSD morre**, o
administrador prepara uma Central nova na base com o projeto da casa (como na DEC-110) e manda um instalador numa
**visita** (DEC-049); em P4a, "reinstalar pelo projeto da casa". O que a família criou depois da entrega se perde
(DEC-017).

## DEC-131 — A Central sem sinal por 24 horas aparece no painel e vai ao `sac@`

Resposta do Jean de 03/12/2026, registrada em 03/12/2026. Responde à Q-154 (como sugerido). Depois de **24 horas sem sinal**, a Central aparece no **início do painel** (P)
e o suporte recebe um **e-mail no `sac@`**, pelo workflow de falhas, sem dado da casa. **O titular não é avisado** pela
AVX: a casa segue funcionando (DEC-004), e o App AVX dentro de casa já mostra a saúde da Central (J7).

## DEC-130 — O painel da AVX num endereço normal, com papéis separados dentro dele

Resposta do Jean de 03/12/2026, registrada em 03/12/2026. Responde à Q-153, **não como sugerido**: o painel da AVX tem um **endereço normal, com HTTPS**, e **não fica só no
túnel**. Cada pessoa da equipe entra com o **e-mail da AVX** e a **verificação em duas etapas**. Os papéis são
separados **dentro do painel** (P7, `acesso_equipe`): a **venda** não chega às casas (só a seção "Clientes", DEC-029);
só o **suporte** e o **administrador** chegam às Centrais, e chegam **pelo servidor da AVX**, que repassa pelo túnel. Enquanto não há equipe, **o Jean faz os três papéis**. As ações de **4 toques**
do painel (liberar uma versão, credenciar, passar a casa, reabrir para visita) ficam como **exceção** à meta da
DEC-013, por serem trabalho de vez em quando, com confirmação nas que não voltam atrás, como as da DEC-071, da DEC-096
e da DEC-117. O que isso muda nas regras do túnel (ADR 0010) está na Q-164.

## DEC-129 — O arquiteto que indicou fica enquanto o indicado estiver no cadastro

Resposta do Jean de 03/12/2026, registrada em 03/12/2026. Responde à Q-152 (como sugerido). O arquiteto que indicou um cliente (DEC-025) e não comprou
**fica no cadastro enquanto o cliente indicado estiver lá** (pelo prazo dele), porque o `indicado_por` é parte da venda;
depois, pelo prazo de quem não comprou (DEC-031). É o que a `avx.limpeza_cadastro` já faz; a `avx.apagar_cliente`, que atende o pedido do titular, segura o arquiteto só quando o indicado comprou
(DEC-118).

## DEC-128 — Na unidade sem morador final, a incorporadora assina o termo

Resposta do Jean de 03/12/2026, registrada em 03/12/2026. Responde à Q-151 (como sugerido). Na unidade **instalada, sem titular** (DEC-114), a
**incorporadora assina o termo de entrega** da unidade, e a **garantia começa nessa data**, como no contrato com ela;
o morador final, quando informado, só recebe o código de entrada (DEC-111). Completa a DEC-112.

## DEC-127 — A casa de teste das atualizações é a casa do Jean (as ondas, substituídas pela DEC-133)

Em parte substituída pela DEC-196 (a casa do Jean deixa de ser a casa de teste das atualizações) e pela DEC-200 (a versão nova roda primeiro numa Central só de teste, na base da AVX).

Resposta do Jean de 03/12/2026, registrada em 03/12/2026. Responde à Q-150 (como sugerido). Toda versão nova roda primeiro na **Central da casa do
Jean**, por **pelo menos 7 dias**, antes de ir ~~em ondas~~ às outras (DEC-010; desde a DEC-133, para todas de uma vez); com mais clientes, entra uma Central só de
teste na base da AVX.

## DEC-126 — O gov.br fora do sistema, no começo

Resposta do Jean de 03/12/2026, registrada em 03/12/2026. Responde à Q-149 (como sugerido). A assinatura pelo gov.br **não é integrada** no começo: o
PDF do contrato (e o do termo de entrega) é gerado pelo painel, assinado pelas partes no portal do gov.br e guardado no
volume do projeto `avx` (DEC-109); o painel anota só a data e o nome do arquivo.

## DEC-125 — A cobrança pelo Asaas, numa conta só da AVX

Resposta do Jean de 03/12/2026, registrada em 03/12/2026. Responde à Q-148, **não como sugerido**: a cobrança é pelo **Asaas**, numa **conta só da
AVX**, como no RXSync (sem dividir a conta, ADR 0011, item 3). Substitui o meio de pagamento da DEC-101 ("sem
plataforma de cobrança"). O sinal e o restante (DEC-101) e a mensalidade (DEC-011, DEC-032) saem por ele; os meios
de pagamento de cada cobrança (Pix, boleto ou cartão) são definidos no PR da cobrança. O n8n da AVX fala com o Asaas pela
API e recebe os avisos de pagamento, que liberam ou param o mordomo na nuvem e o acesso de fora (DEC-032, DEC-060). O
Asaas entra na Política. O que o Jean abre e quando está no [plano do projeto inteiro](planos/projeto-inteiro.md)
(seção 4).

## DEC-124 — As ações de "Montar a casa" são exceção de toques

Resposta do Jean de 03/12/2026, registrada em 03/12/2026. Responde à Q-147 (como sugerido). Todas as ações de **"Montar a casa"** (adicionar um
aparelho, 5 toques; pôr um aparelho no lugar do gêmeo, 6) ficam como **exceção** à meta da DEC-013, como as da
DEC-117: são trabalho do instalador, só na casa em instalação, e a tela some na entrega. **Criar um ambiente pelo
titular** (4 toques, em J9) entra na mesma exceção da DEC-117.

## DEC-123 — Na casa de teste, o Jean é instalador e titular (substituída pela DEC-196)

Substituída pela DEC-196 (o teste do Jean não é etapa: não há entrega a si mesmo).

Resposta do Jean de 03/12/2026, registrada em 03/12/2026. Responde à Q-146 (como sugerido). Só na casa de teste: como administrador (DEC-029), o Jean
se credencia como instalador (DEC-030), monta a casa e depois se entrega a casa pelo código (DEC-111). Fica registrado
que é uma exceção da casa de teste.

## DEC-122 — A lista de compras da casa de teste

Em parte substituída pela DEC-181 (sai o rádio Zigbee) e pela DEC-196 (a compra não é etapa do projeto); os modelos
estão na DEC-182 e na [lista de compras](planos/lista-de-compras.md).

Resposta do Jean de 03/12/2026, registrada em 03/12/2026. Responde à Q-145 (como sugerido). A casa de teste leva a Central (Raspberry Pi 5 de 8 GB, SSD
de 256 GB, fonte oficial, caixa com ventilação, nobreak pequeno e o rádio Zigbee); um AVX-Touchpad, um AVX-H&T, um
AVX-MMWave, um AVX-Socket e um AVX-Curtain, se houver cortina; um sensor de fumaça e um de abertura; a fechadura, se o
Jean quiser testar a porta. A sessão monta a lista com os modelos do catálogo e os preços, num PR, para o Jean aprovar
antes de comprar.

## DEC-121 — A Central: Home Assistant OS, Postgres local, túnel e a integração da AVX

Resposta do Jean de 03/12/2026, registrada em 03/12/2026. Responde à Q-144 (como sugerido). O **Home Assistant OS** no Raspberry, com o **Postgres
local** como complemento dele (o histórico e as tabelas da casa, DEC-009), o **cliente do túnel** apontado para o
Headscale (ADR 0010) e uma **integração própria da AVX**, que serve o App AVX e fala com o mordomo. A configuração fica
numa pasta `central/` deste repositório, com o mesmo cuidado do `n8n/` (nada de segredo no arquivo).

## DEC-120 — O App AVX é um app web instalável, servido pela Central (o endereço, mudado em parte pela DEC-137)

Resposta do Jean de 03/12/2026, registrada em 03/12/2026. Responde à Q-143 (como sugerido). O App AVX é um **app web instalável (PWA)**, **servido pela
própria Central**: dentro de casa, o celular fala direto com a Central, sem internet (DEC-015); de fora, pelo acesso de
fora, desenhado no `arquitetura.md`. Sem loja de apps no começo; o código fica neste repositório, numa pasta própria.

## DEC-119 — O formulário grava no cadastro; a limpeza diária; a Política 2026-12-v5

Registrada em 02/12/2026. Aplica a parte 2 do [plano do cadastro de clientes](planos/cadastro-clientes.md) (DEC-106,
DEC-118).

- **O workflow 10 grava o contato** no cadastro (`avx.gravar_contato`), **depois que o e-mail ao `sac@` sai**: um
  cliente por e-mail, e cada envio. Se o e-mail não sai, nada é gravado e a pessoa tenta de novo. Se só a gravação
  falha, a pessoa vê o ok (o e-mail saiu) e o 01 avisa o `sac@`. A lista dos tipos de projeto do 10 fica só
  residencial (DEC-102).
- **O workflow `02 - Sistema - Limpeza do cadastro`**, todo dia às 3h37, chama a `avx.limpeza_cadastro` (os prazos da
  DEC-031 e da DEC-108).
- **O workflow `03 - Sistema - Pedido do titular`** (LGPD, art. 18): um formulário do n8n que só abre para quem está
  logado no n8n da AVX (o Jean, com a verificação em duas etapas), para ver, corrigir ou apagar o cadastro de uma pessoa
  pelo e-mail, quando ela pede pelo `privacidade@`. A resposta vai sempre ao e-mail do cadastro. Nada da execução fica
  guardado.
- **A Política do site 2026-12-v5** (`avxautomacao`) diz que o contato fica no cadastro, no banco da AVX na Hostinger,
  no Brasil, pelos prazos, e que as cópias de segurança guardam o apagado só até serem substituídas.
- **A ordem:** o PR do `sql/` (DEC-118) entra e aplica os SQL; o id da credencial `Postgres (cadastro AVX)` entra
  neste PR antes do Merge; este PR entra e é publicado; logo depois, no mesmo dia, a Política entra.

## DEC-118 — O banco do cadastro e o pipeline de SQL; sai a DEC-077

Registrada em 02/12/2026. Aplica a parte 1 do [plano do cadastro de clientes](planos/cadastro-clientes.md), aprovado
na DEC-106. **Substitui a DEC-077** (sem banco no servidor, sem `sql/`, sem token de publicação de SQL).

- **O `sql/` volta**, no padrão do `toada-sistema`: o `001_sistema.sql` (o aplicador, `avx.aplicar_sql`, e a
  `avx.sql_aplicados`) e o `002_cadastro.sql` (as 5 tabelas do plano, a `avx.gravar_contato`, a `avx.limpeza_cadastro` e o pedido do titular:
  `avx.ver_cliente`, `avx.corrigir_cliente` e `avx.apagar_cliente`, LGPD, art. 18). A gravação nunca põe dado da pessoa
  na mensagem de erro; a limpeza conta o último contato pelo formulário e pela última proposta, e não apaga quem
  indicou alguém que ainda está no cadastro (DEC-129).
  Tudo no esquema `avx` do banco `avx`, com o `avx_n8n` como dono (ADR 0012).
- **O workflow `00 - Sistema - Aplicar SQL (GitHub)`**, adaptado do 00 do Toada: aplica cada arquivo uma vez só,
  inteiro ou nada, e só com o token de publicação (a credencial `Token do deploy (GitHub)` e o segredo `DEPLOY_TOKEN`)
  e a prova do GitHub (OIDC) de que o pedido vem da Action na `main`. Diferenças da AVX: sem tabela de falhas, o
  pedido recusado responde o motivo e para com erro, e o 01 avisa o `sac@` (DEC-076); sem o `crypto` do Node no n8n
  (`NODE_FUNCTION_ALLOW_BUILTIN=crypto`), o 00 **recusa**, em vez de seguir só com o token.
- **A Action "Publicar no banco e no n8n"** (ADR 0003): no Merge que muda `n8n/` ou `sql/`, publica o 00 e o 01,
  manda os `sql/` novos ao 00 e publica o resto. O `scripts/conferir_n8n.mjs` passa a conferir também os SQL.
- **O que o Jean faz à mão** (o usuário, o banco, o esquema, a variável do n8n, as duas credenciais e o segredo) está
  em [`sql/LEIA-ME.md`](../sql/LEIA-ME.md). O Jean fez tudo em 02/12/2026, e os ids das duas credenciais estão no 00
  (lidos pelo conector `n8n AVX`).
- O workflow 10 continua sem gravar nada até o PR seguinte do plano, que liga a gravação junto com a Política nova.

## DEC-117 — Mais duas exceções de toques: criar um ambiente e montar uma cena de entrega

Resposta do Jean de 02/12/2026, registrada em 02/12/2026. Responde à Q-142 (como sugerido). **Criar um ambiente** (4 toques) e **montar uma cena de
entrega** (4, mais 1 por estado) entram como mais duas **exceções** à meta da DEC-013, como as da DEC-071 e da
DEC-096: digitar o nome é um toque, e as duas são trabalho de montar a casa, de vez em quando.

## DEC-116 — A tela "Montar a casa", só do instalador

Resposta do Jean de 02/12/2026, registrada em 02/12/2026. Responde à Q-141 (como sugerido). Uma tela só do instalador, **"Montar a casa"**, em
**Ajustes**, que existe **só na casa em instalação** e **some na entrega**: os ambientes, cada um com "adicionar
aparelho" (do catálogo ou do cliente) e "pôr no lugar" no gêmeo; as câmeras do cliente; os sensores de segurança.
Entra na árvore como **J11** (`fluxo/arvore.md`), e nenhum outro papel a vê.

## DEC-115 — A equipe da AVX monta o gêmeo pela planta

Resposta do Jean de 02/12/2026, registrada em 02/12/2026. Responde à Q-140 (como sugerido). A **equipe da AVX monta o gêmeo pela planta antes da
instalação** (a planta vem da visita ou do estudo, DEC-099), e o instalador só põe cada aparelho no lugar; o projeto da
casa sai pronto.

## DEC-114 — A unidade pronta sem o morador final fica instalada, sem titular

Resposta do Jean de 02/12/2026, registrada em 02/12/2026. Responde à Q-139 (como sugerido). Na incorporadora, se a unidade fica pronta **sem o
morador final informado**, a Central fica **instalada e testada, sem titular**, só com os sinais técnicos; o **acesso
do instalador fecha ao fim da instalação**; quando a incorporadora informar o morador final (DEC-025), a entrega
acontece como na DEC-111, com o código gerado pelo administrador. **Muda em parte a DEC-030** (nesse caso, o acesso
fecha ao fim da instalação, e não na entrega) e cria o estado **"instalada, sem titular"** no `fluxo/casa.md`
(seção 7).

## DEC-113 — O projeto da casa chega à AVX pelo túnel

Resposta do Jean de 02/12/2026, registrada em 02/12/2026. Responde à Q-138 (como sugerido). **Na entrega**, a Central manda o `projeto_casa` **pelo
túnel da frota** ao servidor da AVX, que o guarda (onde, no `arquitetura.md`); a **cada mudança** feita pela equipe
(DEC-048) ou visita (DEC-049), ele é mandado de novo. O **renomear do titular** (DEC-048) também atualiza os nomes no
projeto. O que a família cria depois (cenas, regras, histórico) **nunca vai** (DEC-017).

## DEC-112 — O termo de entrega pelo gov.br começa a garantia

Resposta do Jean de 02/12/2026, registrada em 02/12/2026. Responde à Q-137 (como sugerido). A entrega tem um **termo de entrega** assinado pelo
**gov.br** (como o contrato, DEC-100), com a lista dos aparelhos, das cenas de entrega e das automações. A **data do
termo** é o começo dos "5 anos de garantia com check-ups anuais inclusos" e do prazo de quem comprou (DEC-031). O
restante do pagamento vence nessa data (DEC-101). (A **DEC-128** diz quem assina na unidade sem morador final.)

## DEC-111 — O código de entrega, na própria casa

Resposta do Jean de 02/12/2026, registrada em 02/12/2026. Responde à Q-136 (como sugerido). O código de entrada do titular é dado **na própria casa,
sem SMS**: o App AVX do instalador mostra um **código de entrega, válido por 1 hora**; o titular instala o App AVX,
digita o celular e o código e vira o titular. Se ele não puder estar na entrega, o **administrador gera um código
novo** pelo painel e o manda pelo **compartilhar do próprio celular**, com a mensagem pronta, ao celular do morador
final que está no cadastro (DEC-025), como no convite (DEC-092).

## DEC-110 — A AVX prepara a Central na base

Resposta do Jean de 02/12/2026, registrada em 02/12/2026. Responde à Q-135 (como sugerido). A **AVX prepara a Central na base**, antes de ir à
casa: instala a **versão testada** do sistema (a mesma da onda de atualizações, DEC-010), gera a **chave própria do
túnel** com a etiqueta `central` (DEC-023) e confere que ela aparece no painel. O instalador só a liga na casa. Quem
faz é o **administrador**, até haver uma equipe de suporte.

## DEC-109 — O PDF da proposta e o contrato num volume do projeto `avx`

Resposta do Jean de 02/12/2026, registrada em 02/12/2026. Responde à Q-134 (como sugerido). O **PDF da proposta** e o **contrato assinado** ficam
**fora do banco**, num **volume do projeto `avx` no Dokploy**, com o mesmo backup da VPS e os mesmos prazos do cadastro
(DEC-031, DEC-108), nunca no GitHub nem em e-mail aberto; o banco guarda só o nome do arquivo.

## DEC-108 — O prazo fiscal: 5 anos depois do fim da garantia

Resposta do Jean de 02/12/2026, registrada em 02/12/2026. Responde à Q-133 (como sugerido). O **prazo fiscal** da DEC-031 é de **5 anos depois do
fim da garantia**, o prazo geral dos tributos (Código Tributário Nacional, art. 173 e 174). **Tarefa jurídica do
Jean:** confirmar antes do primeiro cliente.

## DEC-107 — O projeto inteiro agora, até a instalação de teste

Em parte substituída pela DEC-196 (a meta: o produto pronto para a primeira casa de cliente; o teste do Jean não é etapa).

Resposta do Jean de 02/12/2026, registrada em 02/12/2026. Responde à Q-132, **não como sugerido**. O Jean quer o **projeto inteiro montado agora,
todas as peças, integralmente**, para no fim não sobrar nada e ele fazer uma **instalação de teste na casa dele**.
**Substitui a regra de a Fase 1 ser só documentos** (a parte das fases da DEC-003): o fluxograma continua vindo antes
de cada peça, mas o código, o servidor e o banco não esperam o fluxograma inteiro. As fases são replanejadas em
[planos/projeto-inteiro.md](planos/projeto-inteiro.md), que junta o antigo plano da Fase 2 (DEC-079).

## DEC-106 — O plano do cadastro de clientes está aprovado

Resposta do Jean de 02/12/2026, registrada em 02/12/2026. Aprova o [plano do cadastro de
clientes](planos/cadastro-clientes.md) (DEC-098). O Jean cria o **usuário `avx_n8n`**, o **banco `avx`** e o
**esquema `avx`** no Postgres do modelo do projeto `avx`, e a credencial **`Postgres (cadastro AVX)`** no n8n; os
arquivos a citam sempre pelo nome e pelo id (lido pelo conector `n8n AVX`). A DEC-077 é substituída no PR que aplica a
parte 1 do plano.

## DEC-105 — O endereço da obra entra no cadastro depois do aceite

Resposta do Jean de 02/12/2026, registrada em 02/12/2026. Responde à Q-131 (como sugerido). O **endereço da obra** entra no cadastro de clientes como
um dado novo, o `endereco_obra`, gravado pela venda **só depois do aceite da proposta** (ou para a visita técnica,
DEC-099). Leem: a venda, o administrador e, **até a entrega**, o **instalador daquela casa** (acrescenta isso ao que o
instalador lê pela DEC-034). Fica pelo prazo de quem comprou (DEC-031). Nunca sai em PR, Issue nem log.

## DEC-104 — O administrador passa a casa vendida ao instalador pelo painel da AVX

Resposta do Jean de 02/12/2026, registrada em 02/12/2026. Responde à Q-130 (como sugerido). O **administrador**, ao registrar a venda, escolhe um
**instalador credenciado** e abre o acesso dele **só àquela casa** (DEC-030), pelo **painel da AVX** (desenhado no
`frota.md`). O instalador recebe o nome e o celular do morador final (DEC-034), o endereço da obra (DEC-105) e o que a
instalação precisa, desenhado no `instalacao.md`. O projeto do simulador não vai a ele.

## DEC-103 — Na incorporadora, uma proposta por empreendimento; cada unidade é uma casa

Resposta do Jean de 02/12/2026, registrada em 02/12/2026. Responde à Q-129 (como sugerido). **Uma proposta por empreendimento**, com as unidades
listadas; **cada unidade vira uma casa** no produto, com a **própria Central** e o **próprio `morador_final`**,
informado antes da entrega daquela unidade (DEC-025).

## DEC-102 — O formulário do site é só residencial

Resposta do Jean de 02/12/2026, registrada em 02/12/2026. Responde à Q-128 (como sugerido). Saem do formulário do site as opções **comerciais e
industriais** (loja, escritório, hotel, indústria, galpão, silo); ficam **Projeto Residencial**, **Estudo de
Viabilidade**, **Incorporadora**, **Parceria Arquiteto** e **Outro** (DEC-005). O PR é o `avxautomacao#12`, e o
`verificar_site.mjs` passa a recusar a volta delas. O workflow 10 não depende da lista: ele traduz o código do tipo e
usa "Outro" quando não o conhece, então não muda.

## DEC-101 — O pagamento: sinal na assinatura, o resto na entrega

Resposta do Jean de 02/12/2026, registrada em 02/12/2026. Responde à Q-127 (como sugerido). O projeto e a instalação são pagos com um **sinal na
assinatura** do contrato e o **restante na entrega**, ~~por **Pix ou boleto** na conta da AVX, **sem plataforma de
cobrança** no começo~~ (**o meio de pagamento foi substituído pela DEC-125**: pelo Asaas, numa conta só da AVX; o
sinal na assinatura e o restante na entrega continuam). A mensalidade (DEC-032) é outro assunto, depois da entrega.

## DEC-100 — A proposta em PDF, por 15 dias, e o contrato pelo gov.br

Resposta do Jean de 02/12/2026, registrada em 02/12/2026. Responde à Q-126 (como sugerido). A proposta vai **em PDF, pelo e-mail da AVX**, com a
**versão** e a **validade de 15 dias**. O aceite é o **contrato assinado** pela **assinatura eletrônica grátis do
gov.br**, que vira a `venda`. Na incorporadora, assina o representante dela.

## DEC-099 — A visita técnica antes da proposta

Resposta do Jean de 02/12/2026, registrada em 02/12/2026. Responde à Q-125 (como sugerido). Há **visita técnica antes da proposta**: na **casa
pronta**, uma visita da **própria venda**, sem custo; na **casa em obra**, o **estudo a partir da planta**. A proposta
sai depois. O instalador não visita antes da venda (DEC-034).

## DEC-098 — O cadastro de clientes vai a um banco do projeto `avx`, por plano

Resposta do Jean de 02/12/2026, registrada em 02/12/2026. Responde à Q-124. **Sim:** o cadastro de clientes (DEC-022) vai para um **banco no projeto
`avx` do Dokploy**, no **Postgres do modelo "n8n with Postgres"**, num **banco separado do banco do n8n**, com
**usuário próprio** (ADR 0012). Antes de qualquer coisa, o **plano** em
[planos/cadastro-clientes.md](planos/cadastro-clientes.md): o banco, o usuário, as tabelas, quem lê e quem grava, o que
guarda, por quanto tempo e a Política. **Nada é criado antes de o Jean aprovar o plano.** A DEC-077 continua valendo e
só muda, por DEC nova, quando o plano for aprovado.

## DEC-097 — O aviso da cena que espera confirmação, junto do aviso da casa vazia

Resposta do Jean de 02/12/2026, registrada em 02/12/2026. Responde à Q-123 (como sugerido). O aviso da parte de uma cena que espera confirmação (a
porta ou o alarme, quando a cena foi ligada pelo keypad ou pela assistente de mercado, DEC-094) entra **junto do aviso
da casa vazia**, logo depois do de segurança, na ordem do início (DEC-069, DEC-095). Vai ao **titular e aos moradores
adultos** (o keypad não sabe quem apertou) e **some sozinho** se alguém trancar ou armar antes.

## DEC-096 — O convite vale 7 dias; tirar um morador, a quarta exceção; o alarme na própria Segurança

Resposta do Jean de 02/12/2026, registrada em 02/12/2026. Responde à Q-122 (como sugerido).

- **O convite vale 7 dias.** Depois, quem convidou reenvia em Ajustes › Pessoas, onde o convite pendente aparece; o
  titular pode cancelar.
- **Tirar um morador** fica como está (Ajustes › Pessoas › a pessoa › tirar › confirmar, **5 toques**), como **quarta
  exceção** à meta da DEC-013 (as três primeiras são da DEC-071), porque não volta atrás e fica no fim e separado (regra 7
  da árvore).
- **Armar e desarmar o alarme** vêm para a própria **Segurança**, ali mesmo, como as portas: Segurança › armar ›
  confirmar, **3 toques**. A tela S da árvore muda.

## DEC-095 — A casa avisa quando fica vazia destrancada ou desarmada

Resposta do Jean de 02/12/2026, registrada em 02/12/2026. Responde à Q-121 (como sugerido). Quando a casa fica **vazia** com a **porta destrancada**
ou o **alarme desarmado**, sai um **aviso novo**, na lista da DEC-040, ao **titular** e aos **moradores adultos**, pelo
que cada um escolheu. A partir do aviso, trancar ou armar fica a **2 toques** (com a confirmação). No início, ele entra
**logo depois do de segurança**, na ordem da DEC-069, e passa a ser, com os de segurança, o aviso que o morador vê em
AV. A casa **nunca tranca sozinha** (DEC-008). Usa a "casa vazia" das regras (DEC-045), pela presença dos ambientes
(DEC-012), não a localização do celular.

## DEC-094 — Uma cena pode trancar a porta ou armar o alarme, com confirmação

Resposta do Jean de 02/12/2026, registrada em 02/12/2026. Responde à Q-120 (como sugerido). Uma cena **pode trancar a fechadura ou armar o alarme**,
só nas cenas do **titular** e do **morador adulto**, e a cena **pede o sim antes dessa parte** (DEC-008):

- no **App AVX** e pelo **mordomo**: 1 toque ou 1 frase a mais;
- no **keypad** e pelas **assistentes de mercado**: a cena liga o resto e deixa a porta e o alarme como estão, com um
  **aviso no App AVX para confirmar**;
- **nunca pelo WhatsApp** (DEC-018).

Onde esse aviso entra na ordem do início é a Q-123. (A **DEC-097** responde.)

## DEC-093 — O aviso para hóspedes e funcionários em Ajustes › Pessoas

Resposta do Jean de 02/12/2026, registrada em 02/12/2026. Responde à Q-119 (como sugerido). O texto pronto de aviso para hóspedes e funcionários
(DEC-012) fica em **Ajustes › Pessoas**, no fim da lista: "compartilhar o aviso para hóspedes e funcionários", que abre
o compartilhar do celular com o texto pronto. **Ajustes › Pessoas › compartilhar, 3 toques.** É uma ação de J1, sem
tela nova. Só o **titular** e o **morador adulto** veem.

## DEC-092 — O convite chega pelo compartilhar do celular de quem convida

Resposta do Jean de 02/12/2026, registrada em 02/12/2026. Responde à Q-118 (como sugerido). Ao enviar o convite, o App AVX abre o **compartilhar do
celular de quem convida**, com a **mensagem pronta** (quem convidou e o código de entrada, sem nada da casa), e a pessoa
escolhe por onde manda. **Nada novo sai da casa pela AVX** (DEC-015): sem SMS pelo n8n e sem o celular do convidado na
lista do que sai.

## DEC-091 — O n8n guarda só um resumo de cada número, para as frases prontas

Resposta do Jean de 02/12/2026, registrada em 02/12/2026. Responde à Q-117 (como sugerido). Para as frases prontas pelo WhatsApp (DEC-088), a
Central manda ao **n8n da AVX** só um **resumo de cada número** de titular e morador (**não o número nem o nome**),
sempre que a lista de pessoas muda. Com a casa fora do ar, o n8n confere o resumo do número que escreveu; se não bate,
segue a resposta neutra (DEC-028). A linha entra na lista fechada do que sai da casa (`fluxo/dados.md`, seção 9), e o
caminho é desenhado no `arquitetura.md`.

## DEC-090 — A lista do que a pessoa contou ao mordomo sai com ela

Resposta do Jean de 02/12/2026, registrada em 02/12/2026. Responde à Q-116 (como sugerido). Quando a pessoa **sai da casa**, a lista do que ela
contou ao mordomo (`lembranca`, DEC-087) é **apagada junto**, como as conversas na Evolution (DEC-061); no "entregar a
casa", sai com tudo da Central (DEC-038). Se ela **retira o consentimento** do mordomo na nuvem, a lista **fica parada
na Central** (não vai à OpenAI), e ela pode apagar em Ajustes › O que o mordomo lembra.

## DEC-089 — O tempo lá fora vem de um serviço grátis, só com a cidade

Resposta do Jean de 02/12/2026, registrada em 02/12/2026. Responde à Q-115 (como sugerido). O tempo lá fora que o mordomo usa (DEC-084) vem de um
**serviço de previsão grátis e sem conta**, que o Home Assistant consulta mandando **só a cidade** da casa (nunca o
endereço). A linha entra na lista fechada do que sai da casa (`fluxo/dados.md`, seção 9; DEC-015) e na lista jurídica
da Política ([juridico/politica-e-termos.md](juridico/politica-e-termos.md)). Sem internet, o mordomo diz que não sabe
o tempo agora.

## DEC-088 — O WhatsApp quando a casa está sem internet ou a OpenAI está fora do ar

Resposta do Jean de 02/12/2026, registrada em 02/12/2026. Responde à Q-114 (como sugerido). Quando a casa está sem internet ou a OpenAI está fora
do ar, quem escreve ao mordomo pelo WhatsApp recebe **uma frase pronta**, mandada pelo **n8n da AVX pela Evolution**,
**uma vez por conversa** e **só aos números de titular e morador** (o número desconhecido segue com a resposta neutra,
DEC-028):

- **sem internet na casa:** "a casa está sem conexão agora; os interruptores e o App AVX dentro de casa seguem
  funcionando";
- **a OpenAI fora do ar:** "não consigo entender pedidos agora; tente em alguns minutos ou use o App AVX".

Como o n8n sabe que a casa caiu é desenhado no `arquitetura.md`.

## DEC-087 — O mordomo guarda o que a pessoa conta de si, numa lista dela

Resposta do Jean de 02/12/2026, registrada em 02/12/2026. Responde à Q-113 (como sugerido). O mordomo **guarda o que a pessoa conta de si** ("gosto
da sala a 23 graus") para usar depois, **na Central**, numa **lista da própria pessoa** (o dado novo `lembranca`,
`fluxo/dados.md`). A pessoa **vê, corrige e apaga** a lista a qualquer momento, numa **tela nova de Ajustes** (J10,
"O que o mordomo lembra", `fluxo/arvore.md`). A lista vai à OpenAI **dentro do contexto** (DEC-035). A do **morador com
limites só o titular corrige e apaga** (por analogia com a DEC-072): o morador com limites vê a dele, mas não muda.

## DEC-086 — O que fica fora do mordomo

Resposta do Jean de 02/12/2026, registrada em 02/12/2026. Responde à Q-112 (como sugerido). O mordomo **nunca faz**:

- o "entregar a casa";
- tirar um morador;
- passar a titularidade;
- dar ou retirar consentimentos;
- assinar ou cancelar a mensalidade;
- desligar a sirene.

Para essas, ele diz o caminho no App AVX (como Ajustes › Entregar a casa), porque são ações que não voltam atrás ou que
a pessoa precisa fazer por si (LGPD).

## DEC-085 — A cena da rotina: no máximo uma por semana

Resposta do Jean de 02/12/2026, registrada em 02/12/2026. Responde à Q-111 (como sugerido). O mordomo sugere **no máximo uma cena da rotina por
semana**, e só quando a **mesma rotina se repetir em pelo menos 5 dias em 2 semanas**. Uma sugestão **recusada não
volta antes de 30 dias**.

## DEC-084 — O mordomo cuida só da casa

Resposta do Jean de 02/12/2026, registrada em 02/12/2026. Responde à Q-110 (como sugerido). O mordomo responde **só o que serve à casa** (o tempo lá
fora, para as cortinas e o clima). Para o resto (uma receita, uma conta, uma notícia), ele diz **em uma frase** que
cuida só da casa. Isso evita mandar à OpenAI conversas que não são da casa e mantém o morador com limites longe de
assuntos fora do controle do titular. De onde vem o tempo lá fora, e o que sai da casa para isso, é a Q-115. (A **DEC-089** responde.)

## DEC-083 — O horário de silêncio dos avisos

Resposta do Jean de 02/12/2026, registrada em 02/12/2026. Responde à Q-109 (como sugerido). Os avisos que **não são de segurança** têm um **horário
de silêncio**, **das 22h às 7h**, que **cada pessoa muda** em Ajustes › Avisos (`preferencias_avisos`). O **aviso de
segurança nunca silencia** (DEC-051). O que chegar no silêncio **não vai ao celular e espera no início** do App AVX.

## DEC-082 — As regras pela conversa: só o titular, só no App AVX

Resposta do Jean de 02/12/2026, registrada em 02/12/2026. Responde à Q-108 (como sugerido). O mordomo **liga, muda ou desliga regras pela conversa**,
**só para o titular** (DEC-027) e **só no App AVX**. Ele monta a regra (quando, se, faça), **repete em uma frase** e
liga **com o sim**. A regra aparece em Ajustes › Regras como as outras.

## DEC-081 — O convite e o renomear pelo mordomo, só no App AVX

Resposta do Jean de 02/12/2026, registrada em 02/12/2026. Responde à Q-107 (como sugerido). O **convite** e o **renomear** pelo mordomo (DEC-071)
são feitos **só no App AVX, nunca pelo WhatsApp**, porque o convite dá acesso à casa e o nome muda em todo lugar.
**Quem pediu confirma** na mesma conversa, e o convite **diz o papel** (morador ou morador com limites). O **titular
recebe um aviso de todo convite feito pelo mordomo**: um aviso novo, que entra na lista da DEC-040 (cada titular escolhe
se recebe e por onde, como os outros).

## DEC-080 — O jeito de falar do mordomo

Resposta do Jean de 02/12/2026, registrada em 02/12/2026. Responde à Q-106 (como sugerido). O mordomo trata por **"você"**, em **frases curtas**, em
**português do Brasil** e **sem gíria**. Primeiro diz **o que fez ou vai fazer** e só depois o porquê. **Nunca promete
o que a casa não faz**, e diz **"não sei"** quando não sabe. Usa o **mesmo jeito no App AVX e no WhatsApp**.

## DEC-079 — O bloco v9 e o design em HTML, sem ferramenta de terceiros

Registrada em 02/12/2026, com o pedido do Jean. Aplica o bloco v9 do `saas-standards` (`templates/CLAUDE.md`) e o
ADR 0004 reescrito em 01/12/2026. Substitui a DEC-078 e a parte do design da DEC-003.

- **O design é em HTML.** O site novo, o App AVX e o painel técnico nascem nesta ordem: o fluxograma (`docs/fluxo/`, a
  Fase 1) → uma **pesquisa de design profunda**, com a fonte e a data de cada uma → um **protótipo em HTML**, onde
  acontecem as idas e vindas, com capturas para o Jean aprovar no iPad → **o código**. O padrão de marca do
  `avxautomacao` manda nos valores (tokens), e cada tela do protótipo aponta para o trecho do fluxograma de onde veio.
  A AVX não usa ferramenta de design de terceiros, e nenhum arquivo dos dois repositórios a cita. O plano está em
  [planos/fase-2.md](planos/fase-2.md).
- **O bloco v9** no topo dos dois `CLAUDE.md`: a variante privada aqui e a pública no `avxautomacao`. O
  `scripts/verificar.mjs` confere o v9.
- **O banco:** a linha "Banco" do bloco (o Postgres do projeto no Dokploy, ADR 0012) vale para o servidor da AVX, que
  hoje não tem banco (DEC-077). O dado da casa continua no Postgres local do Raspberry, sem banco na nuvem (DEC-004;
  ADR 0012, item 6).
- **O formulário saiu do RXSync** (a decisão 229 do `rxsync-sistema`): nada da AVX passa pelo workflow 41 nem pelo 02 de lá,
  e os avisos da AVX saíram da Central RXSync. O formulário vai só ao workflow 10 do n8n da AVX (DEC-074), e o
  [plano do projeto próprio](planos/projeto-proprio.md) está concluído nessa parte.

## DEC-078 — A Fase 2 da AVX segue o ADR 0004, sem exceção

**Substituída pela DEC-079** (o design em HTML). Registrada em 01/12/2026. Aplica o ADR 0004 do `saas-standards`, atualizado em 01/12/2026: tudo passa pelo padrão,
inclusive o que já existe. O **site novo**, o **App AVX** e o **painel técnico** nascem nesta ordem: o fluxograma
(`docs/fluxo/`, a Fase 1) → uma **pesquisa de design profunda**, escrita no repositório com as fontes e a data de cada
uma → a ferramenta de design de terceiros (saiu pela DEC-079, que pôs o protótipo em HTML no lugar dela) → **o
código**. Isso é a **Fase 2** da
AVX, e só começa quando o fluxograma da Fase 1 fechar e o Jean aprovar; até lá, a Fase 1 segue pelo índice (#1). O
plano está em [planos/fase-2.md](planos/fase-2.md).

## DEC-077 — Sai o token do deploy

**Substituída pela DEC-118** (o banco do cadastro e o pipeline de SQL).

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde à Q-105. O segredo `DEPLOY_TOKEN` e a credencial
`Token do deploy (GitHub)` **saem da AVX** (o Jean apagou os dois em 01/12/2026): sem banco no servidor, não há SQL para publicar nem o
workflow que o token protegeria. Nenhum script, Action ou documento cita o token, e o `scripts/conferir_n8n.mjs`
**recusa** se ele voltar enquanto não houver `sql/` no repositório. Se um dia houver banco no servidor, ele volta por
decisão nova, junto com o SQL.

A **DEC-098** leva o cadastro de clientes a um banco do projeto `avx`, por plano: esta DEC muda, por DEC nova, só
quando o Jean aprovar o plano ([planos/cadastro-clientes.md](planos/cadastro-clientes.md)).

## DEC-076 — As falhas do n8n por e-mail ao sac@

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde à Q-104. As falhas do n8n da AVX vão **por e-mail
ao `sac@avxautomacao.com.br`**, saindo de **`sistema@avxautomacao.com.br`** (o workflow 01); o formulário sai de
**`site@avxautomacao.com.br`** (o workflow 10). Os dois pelo domínio da AVX no Resend (DEC-063, DEC-065). Nada de
Telegram (DEC-055).

## DEC-075 — A casa não testa sozinha os sensores de segurança (completada pela DEC-168)

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde à Q-103. A casa **não** testa sozinha os sensores de
segurança, a sirene nem o aviso; o instalador também não (DEC-073). Ninguém confere, na entrega nem depois, que eles
funcionam.

**Risco registrado:** a sirene ou o aviso podem não funcionar no dia em que precisar, sem ninguém saber. Um sensor com defeito, uma sirene que não toca ou um aviso que não sai só
aparecem no dia de um incêndio, de um vazamento ou de uma invasão. O risco é aceito pelo Jean e entra na lista do que
os Termos precisam dizer ([juridico/politica-e-termos.md](juridico/politica-e-termos.md)).

## DEC-074 — O pipeline do n8n e o workflow do formulário

Registrada em 01/12/2026, com o pedido do Jean de trocar o formulário (plano em
[planos/projeto-proprio.md](planos/projeto-proprio.md)). Aplica a DEC-056 e a DEC-057.

- **O pipeline do ADR 0003**, adaptado do `toada-sistema` sem a parte do SQL (a AVX não tem banco no servidor): a
  Action "Publicar no n8n" publica, no Merge, os arquivos de `n8n/` que mudaram (o 01 antes dos outros); a "Cópia
  diária do n8n" grava o que está no n8n em `n8n/` todo dia e quando o `.github/backup-agora` muda; a "Conferir n8n"
  confere o padrão em todo PR que mexe em `n8n/`. A publicação **para** se um nó usa uma credencial sem o id no arquivo.
- **`01 - Sistema - Falhas`**: o workflow de erro de todos. Avisa por e-mail ao `sac@` só com o workflow, o nó e o tipo
  do erro (e-mails e números aparecem mascarados). O destino e os endereços estão na DEC-076.
- **`10 - Site - Formulário de contato`**: recebe o formulário com o mesmo endereço final (`/webhook/formulario-avx`),
  o mesmo cabeçalho e as mesmas conferências do workflow 41 do RXSync; manda o aviso por e-mail ao `sac@`, pelo Resend,
  com o e-mail da pessoa no "responder para"; **não guarda o contato**. Acrescenta um **limite de 30 contatos por
  hora**, contado só pelos horários dos envios nos dados do próprio workflow. Se o e-mail não sair, a pessoa vê o erro e
  tenta de novo, e o 01 avisa.
  **Risco registrado:** o limite vale para o formulário inteiro, não por pessoa; um robô que mande contatos válidos
  pode ocupar os 30 da hora e barrar contatos de verdade por até uma hora. Se acontecer, o limite passa a contar por
  endereço de origem (só um resumo dele, sem guardar o endereço).
- Os e-mails saem de `site@avxautomacao.com.br` (o formulário) e `sistema@avxautomacao.com.br` (as falhas), pelo
  domínio verificado no Resend (DEC-063, DEC-065, DEC-076).
- A credencial do Resend no n8n se chama **`Resend (envio AVX)`** (Header Auth, `Authorization: Bearer` + a chave só
  de envio). Sem banco no servidor, não há token do deploy (DEC-077).

## DEC-073 — O instalador não testa os sensores de segurança (completada pela DEC-168)

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde à Q-102. O instalador **não testa** os sensores de
segurança (fumaça, gás, inundação, sirene); testa só porta, fechadura e alarme (DEC-030).

**Risco registrado:** a sirene e o aviso dos sensores podem não funcionar no primeiro dia, sem ninguém saber. A casa
também não confere sozinha (DEC-075).

## DEC-072 — Os consentimentos do morador com limites são do titular (completada pela DEC-167)

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde à Q-101. O **titular**, como responsável, **dá e
retira** os consentimentos do morador com limites (a criança; LGPD, art. 14), em **Ajustes › Pessoas**. A criança
**vê** o que está autorizado, mas **não muda**.

## DEC-071 — As três exceções de 4 toques, e o mordomo faz pela voz

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde à Q-100. Ficam aceitas as **três exceções** à meta
de toques (DEC-013), todas com 4: **convidar** um morador, **renomear** um ambiente e o **"entregar a casa"**. O
**mordomo pode fazer o convite e o renomear pela voz** (entra no `fluxo/mordomo.md`). (A **DEC-096** acrescenta a
quarta exceção: tirar um morador, a 5 toques; a **DEC-117**, mais duas: criar um ambiente e montar uma cena de
entrega.)

## DEC-070 — A foto da câmera também pela Segurança

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde à Q-099. A foto da câmera também é pedida pela
**Segurança › Câmeras**, a **3 toques**, além da conversa com o mordomo (DEC-035).

## DEC-069 — Os avisos no início e o morador com limites

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde à Q-098.

- O aviso que pede ação vem **primeiro no início, um por vez**, nesta ordem: **segurança**, **cena nova do mordomo**
  para aprovar, **regra parada** por falta da mensalidade. (A **DEC-095** põe o aviso da casa vazia destrancada ou
  desarmada logo depois do de segurança.)
- O **morador com limites vê na tela o alerta de segurança que está acontecendo**, **sem aviso no celular** e **sem
  mexer na sirene**.

## DEC-068 — O gêmeo 3D é uma tela à parte; o início é a lista dos ambientes

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde à Q-096. O **gêmeo 3D é uma tela à parte**, não o
início. O **início (Casa)** é a **lista dos ambientes**, com as **cenas favoritas** e os **avisos**; o **gêmeo abre a 1
toque**. A árvore e a conta dos toques foram refeitas com isso (`fluxo/arvore.md`).

## DEC-067 — As cenas favoritas no início

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde à Q-095. **Até 4 cenas favoritas** no início;
**cada pessoa escolhe as suas**; até escolher, aparecem as **cenas de entrega mais usadas**.

## DEC-066 — As quatro seções do App AVX, o mordomo a 1 toque e as regras em Ajustes

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde às Q-094 e Q-097.

- **Quatro seções** no primeiro nível: **Casa** (o início), **Cenas**, **Segurança** e **Ajustes** (Q-094).
- O **mordomo** fica a **1 toque de qualquer tela** (Q-094).
- As **regras** (as do titular e as automações da instalação) ficam em **Ajustes** (Q-097).

As regras da árvore que vêm do método (uma ação principal por tela, no máximo 2 níveis, o que pede ação primeiro, o
perigoso no fim) foram aprovadas junto (`fluxo/arvore.md`).

## DEC-065 — Os e-mails recebidos no Resend: quem lê, o prazo e onde ficam

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde à Q-093 (a sugestão).

- **Quem lê** os e-mails recebidos no `sac@` e no `privacidade@` é o **Jean** (o encarregado, DEC-012), no **painel do
  Resend**.
- **O prazo** é o do plano do Resend: **30 dias** para os e-mails e os registros (planos Free, Pro e Scale; conferido na
  página de preços do Resend em 01/12/2026).
- **Onde ficam** (conferido na documentação do Resend em 01/12/2026): a região **São Paulo (`sa-east-1`)** define só
  **por onde os e-mails saem**; os **dados** (e-mails, metadados e registros) ficam **nos Estados Unidos**, qualquer que
  seja a região. Isso corrige a consequência da DEC-063.
- A **Política** diz o prazo, a saída por São Paulo, a guarda nos Estados Unidos e quem lê: versão **2026-12-v2** do
  `avxautomacao`.

## DEC-064 — O consentimento da localização é de cada pessoa localizada

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde à Q-091. O consentimento da localização (DEC-059)
é de **cada pessoa cujo celular a regra de chegar e sair usa**, pedido a ela. **Sem ele, a regra ignora o celular
daquela pessoa** e segue com os outros. Completa a DEC-039 e a DEC-059.

## DEC-063 — O domínio da AVX no Resend: São Paulo, envio e recebimento

Resposta do Jean de 01/12/2026 à Q-090, registrada em 01/12/2026 com o que já está feito nesse dia. Responde também à
Q-092 (a região), pelo fato.

- **Feito em 01/12/2026:** o domínio **`avxautomacao.com.br` foi criado e verificado no Resend**, na **conta única do
  Jean**, na região **São Paulo (`sa-east-1`)**, com **envio e recebimento** de qualquer endereço
  `@avxautomacao.com.br`, igual ao RXSync. É a **exceção do Resend** no ADR 0011 (item 3): uma conta só, **um domínio e
  uma chave por projeto**; nenhum projeto usa a chave nem o domínio de outro. Não existe conta do Resend só da AVX.
- O **aviso do formulário** ao `sac@` (DEC-055) sai por esse domínio.
- A **chave da API do Resend da AVX** é **só de envio, restrita ao domínio** `avxautomacao.com.br`. Quem cria é o
  **orquestrador**, quando o n8n da AVX existir, e ela vai numa **credencial do n8n da AVX**; nunca no repositório.

**Achado de 01/12/2026:** até esse dia, o domínio **não tinha MX**: o `sac@` e o `privacidade@`, publicados no site e
na Política, **não recebiam e-mail**. Agora recebem no Resend. Por quanto tempo os e-mails recebidos ficam no Resend e
quem os lê é a Q-093.

~~Consequência: a Política do site diz, no PR 2 do [plano](planos/projeto-proprio.md), que os e-mails da AVX passam
pelo Resend na região São Paulo, com o prazo de guarda da Q-093.~~ (**Substituída em parte pela DEC-065**: a região
São Paulo só define por onde os e-mails saem; os dados ficam nos Estados Unidos; e a Política já foi corrigida, versão
2026-12-v2.)

## DEC-062 — O titular pode desligar a sirene; o aviso não se desliga (detalhada pela DEC-154)

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde à Q-089. O **titular pode desligar a sirene** dos
sensores de segurança (DEC-051). O **aviso** a todos os moradores adultos **continua sem poder ser desligado**.

**Risco registrado:** com a sirene desligada, numa emergência (fumaça, gás, inundação) ninguém dentro da casa ouve o
alerta, e o aviso no celular depende de internet. Entra nos Termos antes do primeiro cliente.

## DEC-061 — Quem sai da casa leva as conversas embora (substituída em parte pela DEC-220)

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde à Q-088. Quando um morador **sai da casa** (o titular
o tira, DEC-033) ou **retira o consentimento do WhatsApp** (DEC-039), as **conversas e as fotos dele na Evolution são
apagadas**. Completa a DEC-043, que só apagava no "entregar a casa". O que já está no WhatsApp do próprio celular fica
com ele.

## DEC-060 — A regra de chegar e sair depende da mensalidade

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde à Q-087. A regra de chegar e sair usa o **acesso de
fora** (DEC-032, DEC-042): **sem a mensalidade, ela não funciona**. A pessoa vê isso **na própria regra**, no App AVX:
sem mensalidade, a regra de chegar e sair fica parada, com o motivo escrito ("precisa da mensalidade") e, para o
titular, o caminho para assinar (`fluxo/casa.md`, seção 4). As outras regras funcionam sem mensalidade.

## DEC-059 — A localização do celular tem consentimento próprio

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde à Q-086. A localização do celular (DEC-045) tem um
**consentimento próprio**, o terceiro da DEC-039, pedido **na primeira regra de chegar e sair** (a quem, a DEC-064:
a cada pessoa cujo celular a regra usa). Sem ele, as outras
regras funcionam. ~~De quem é o consentimento, já que a regra é do titular e o celular pode ser de outro morador, é a
Q-091.~~ (Decidido na DEC-064: de cada pessoa cujo celular a regra usa.)

## DEC-058 — A Política do site corrigida já; os avisos da AVX na Central RXSync saem no fim da troca

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde à Q-085.

- **A Política foi corrigida já**, sem esperar o plano: a versão 2026-12-v1 do `avxautomacao` diz o que acontece hoje
  (o contato vai ao sistema da RXSync e fica na área de administração dela por 90 dias, com o telefone só com os 4
  últimos dígitos), com a versão e a data novas no próprio documento.
- **No fim da troca do formulário** (o PR 3 do [plano](planos/projeto-proprio.md)), os avisos de assunto AVX da
  Central RXSync são apagados, **com o ok do Jean** antes do Merge (apaga dado em produção).

## DEC-057 — As faixas de número dos workflows da AVX

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde à Q-084. Os workflows da AVX seguem
`NN - Área - Nome`, nas faixas **00 Sistema**, **10 Site e venda**, **20 Mordomo**, **30 Casa e frota**, **40 Avisos** e
**50 Assinatura**. O formulário é o **`10 - Site - Formulário de contato`**.

## DEC-056 — O pipeline do ADR 0003 desde o primeiro workflow

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde à Q-083. O repositório segue o **ADR 0003** desde o
primeiro workflow: a **cópia diária** do n8n para o git e o **publicar no Merge**, pelas Actions. O git é a única via
de escrita no n8n da AVX.

## DEC-055 — O aviso do formulário vai por e-mail; nada de Telegram

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde à Q-082.

- O aviso do formulário chega **por e-mail ao `sac@avxautomacao.com.br`**, **sem guardar o contato em tabela**.
- **Nada de Telegram em nenhum lugar** (ADR 0011, item 5, aceito em 01/12/2026): a AVX não manda aviso, não recebe
  comando e não guarda token do Telegram. Os documentos dos dois repositórios da AVX não citam mais o Telegram como
  canal.
- ~~O e-mail de envio é uma conta própria da AVX, que ainda não existe: é pendência do Jean; qual serviço é a
  Q-090.~~ (**Substituída pela DEC-063**: o domínio `avxautomacao.com.br` no Resend, na conta única do Jean, região São
  Paulo, criado e verificado em 01/12/2026.)

## DEC-054 — O n8n da AVX no endereço automático do Dokploy

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde à Q-081. O n8n da AVX usa o **endereço automático
do Dokploy** (`sslip.io`), como o do RXSync, **sem subdomínio nem mudança de DNS**.

## DEC-053 — Projeto próprio da AVX: n8n e Evolution dela (ADR 0011)

01/12/2026. Aplica o ADR 0011 do `saas-standards` (projetos independentes, aceito em 01/12/2026):

- a AVX tem **n8n** (com o Postgres dele) e **Evolution próprios**, num **projeto próprio do Dokploy**, junto do
  Headscale do ADR 0010. **Nada da AVX usa o RXSync**: nenhum workflow, instância, banco ou credencial de lá;
- o mordomo pelo WhatsApp nasce na **Evolution da AVX** (substitui a parte da VPS compartilhada da DEC-018 e o texto do
  risco da DEC-036);
- o formulário do site **sai do workflow 41 do RXSync** e passa para o n8n da AVX, pelo plano em
  [planos/projeto-proprio.md](planos/projeto-proprio.md) (substitui a parte da troca da DEC-022). Até a troca terminar,
  o formulário segue pelo 41 (a troca terminou: DEC-079);
- a **VPS da Hostinger e o Dokploy** continuam sendo de todos: mexer neles fora do projeto da AVX é recurso
  compartilhado (pare e pergunte). Quem monta o projeto é o Jean, pelo painel, com o passo a passo do orquestrador;
- contas de fora (OpenAI, e-mail, domínio): a AVX usa as suas quando existirem; onde ainda não existem, é pendência no
  `BACKLOG.md` do `saas-standards`.

## DEC-052 — A foto da câmera: o morador com limites e o WhatsApp (substituída em parte pela DEC-220)

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde à Q-080.

- O **morador com limites** pede foto **só das câmeras dos ambientes liberados**.
- **Pelo WhatsApp, a imagem vai na conversa** e fica guardada na Evolution, **para sempre** (DEC-043). **Substitui o
  "não guarda a foto" da DEC-035 no canal WhatsApp**; pelo App AVX, a foto continua não guardada.

**Risco registrado:** uma imagem de dentro da casa fica guardada fora dela, sem prazo. Entra no consentimento (DEC-039)
e na Política antes do primeiro cliente.

## DEC-051 — Os sensores de segurança (substituída em parte pela DEC-062)

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde à Q-079. Fumaça, gás, inundação, abertura, sirene e
alarme disparado:

- a Central **dispara a sirene local na hora**, sem depender de internet nem do mordomo (**substituída em parte pela
  DEC-062**: o titular pode desligar a sirene);
- avisa **todos os moradores adultos** pelos canais da DEC-040 assim que houver internet, e esse aviso **não pode ser
  desligado** na configuração (exceção à escolha da DEC-040);
- a regra **vem pronta da instalação e roda desde a entrega**, em linha com a DEC-046.

## DEC-050 — A Central zerada volta para o novo titular

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde à Q-078. Depois do "entregar a casa" (DEC-038), a
Central entra de novo no túnel da frota com **uma chave nova** (DEC-023), a AVX **recarrega o projeto da casa**
(DEC-017) e o novo titular entra como numa entrega (DEC-024). Se a casa mudou, vai um instalador, com o acesso reaberto
pelo administrador (DEC-049).

## DEC-049 — Aparelhos do cliente e aparelhos comprados depois

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde à Q-077.

- Os aparelhos que o cliente já tem e **não são do catálogo** entram como **aparelho do cliente**, se o Home Assistant
  os aceitar, **sem garantia** da AVX (a garantia cobre só o catálogo, DEC-006, DEC-011).
- Os do catálogo **comprados depois da entrega** são instalados por um **instalador credenciado**, com o acesso
  **reaberto pelo administrador só para aquela visita** (substitui em parte o "nada depois da entrega" da DEC-030).

## DEC-048 — Quem mexe no gêmeo

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde à Q-076. O **titular renomeia** ambientes e
aparelhos. Mudar a **planta** ou o **lugar dos aparelhos** é só com a **equipe da AVX, a pedido dele**, e atualiza o
projeto da casa (DEC-017).

## DEC-047 — Quando o disco enche, a Central apaga o histórico mais antigo

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde à Q-075. Quando o disco enche, a Central **apaga
sozinha o histórico mais antigo**. **Substitui o "para sempre" da DEC-037**: o histórico fica **até o disco encher**.

**Risco registrado:** o titular perde o histórico antigo sem escolher. Entra nos Termos antes do primeiro cliente.

## DEC-046 — As automações da instalação rodam desde a entrega

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde à Q-074. As automações montadas na instalação (como
"a luz que segue o sol" e as cortinas pelo sol) **já rodam sozinhas desde a entrega**; o **titular desliga** as que não
quiser.

**Substitui em parte a DEC-008:** o mordomo e a casa agem sozinhos nas regras que o titular ligou **e** nas automações
da instalação, até o titular desligá-las. **A DEC-019 não muda:** a cena que o **mordomo** cria da rotina continua
rodando sozinha só com o sim do titular.

## DEC-045 — Os "quando" de uma regra, com a localização do celular

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde à Q-073. Uma regra entende: **horário**; **nascer e
pôr do sol**; **presença ou ausência** num ambiente; o **valor de um sensor**; o **estado de outro aparelho**; a **casa
vazia**; e a **localização do celular** (chegar e sair), **já na primeira entrega**.

**Risco registrado:** mais um dado pessoal sai do aparelho (onde a pessoa está). Entra no consentimento (DEC-039) e na
Política antes do primeiro cliente.

## DEC-044 — O morador vê "A casa agiu"

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde à Q-072. O **morador** vê o que o mordomo fez ("A
casa agiu") e pode escolher **receber o aviso** (DEC-040), **sem mostrar quem pediu**. O morador com limites continua
sem ver (o histórico, DEC-034).

## DEC-043 — As conversas do mordomo na Evolution: só texto, para sempre (substituída em parte pela DEC-061 e pela DEC-220)

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde às Q-070 e Q-071.

- As conversas do mordomo pelo WhatsApp ficam guardadas na Evolution **para sempre** (Q-070). O "entregar a casa"
  (reset total, DEC-038) **apaga as daquela casa**. ~~Só o "entregar a casa" apaga.~~ (**Substituída em parte pela
  DEC-061**: apaga também as de um morador que sai da casa ou retira o consentimento do WhatsApp.)
- A Evolution guarda **só o texto** (Q-071): o **áudio é apagado logo depois de virar texto** (em linha com a DEC-012 e
  a DEC-020). A imagem da câmera pelo WhatsApp é a exceção da DEC-052.

**Risco registrado:** conversas guardadas sem prazo, fora da casa (LGPD: prazo e finalidade). Entra na Política antes
do primeiro cliente.

## DEC-042 — O acesso de fora passa o mesmo que o App AVX dentro de casa

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde à Q-069. Pelo acesso de fora (DEC-032) passa **o
mesmo que o App AVX mostra e comanda dentro de casa**, a quem pode, **só na hora do uso**, sem guardar nada fora da
casa. O caminho é desenhado no `fluxo/arquitetura.md`.

## DEC-041 — Não existe registro de quem da AVX entrou numa Central

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde à Q-067. Decisão do Jean. Entrar numa Central para
suporte **não deixa registro**. **Substitui a parte do registro da DEC-029 e da DEC-023**; o item 6 do ADR 0010 do
`saas-standards` já foi atualizado.

**Risco registrado** (o mesmo do ADR 0010): o titular não fica sabendo quando a AVX entra, e a AVX não tem como provar
o que fez numa disputa. Entra nos Termos e na Política antes do primeiro cliente (DEC-015, DEC-016).

## DEC-040 — Os avisos: notificação do App AVX e WhatsApp, à escolha de cada um

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde à Q-066. Os avisos (a tentativa de número
desconhecido, o que o mordomo fez, uma cena nova para aprovar) chegam pelos **dois canais**: a **notificação do App
AVX** e o **WhatsApp**. **Cada usuário escolhe**, numa configuração, quais avisos recebe e por onde. (**Exceção da
DEC-051**: o aviso dos sensores de segurança não pode ser desligado. A **DEC-081** acrescenta o aviso ao titular do
**convite feito pelo mordomo**, e a **DEC-083**, o horário de silêncio dos avisos que não são de segurança. A **DEC-095** acrescenta o aviso da
**casa vazia destrancada ou desarmada**.)

Consequência técnica: a notificação passa pelo serviço de notificações da Apple ou do Google e entra na lista do que
sai da casa (`fluxo/dados.md`, seção 9).

## DEC-039 — Os consentimentos: um por finalidade, no primeiro uso

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde à Q-065. Cada pessoa dá um consentimento **por
finalidade**, pedido **no primeiro uso**:

- **o mordomo na nuvem**: a OpenAI, com a voz, o contexto completo (DEC-035) e as fotos das câmeras (DEC-035);
- **o WhatsApp** (DEC-018, DEC-036).

Sem o consentimento, a casa funciona e o mordomo fica desligado para aquela pessoa. (A DEC-059 acrescenta um terceiro,
o da **localização do celular**, e a DEC-064 diz de quem é: de **cada pessoa cujo celular a regra de chegar e sair
usa**; sem ele, a regra ignora o celular daquela pessoa.)

## DEC-038 — "Entregar a casa" é reset total

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde à Q-064. O "entregar a casa" (DEC-012) **apaga
tudo** da Central, **inclusive as cenas de entrega**. O **projeto da casa** guardado pela AVX (DEC-017) **continua na
AVX**, para reinstalar se precisar. ~~O que acontece com as conversas guardadas na Evolution é a Q-070.~~ (Decidido
na DEC-043: o "entregar a casa" apaga as conversas daquela casa.)

## DEC-037 — A Central guarda o histórico para sempre (substituída em parte pela DEC-047)

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde à Q-062. Decisão do Jean. A Central guarda o
histórico (estados, presença, o que o mordomo fez, o consumo de energia, os pedidos, as respostas e as tentativas)
~~**para sempre, enquanto o SSD aguentar**~~ (**substituída pela DEC-047**: até o disco encher; aí a Central apaga sozinha
o mais antigo). O titular continua podendo apagar.

**Risco registrado:** a LGPD pede um prazo para cada dado (sem prazo, é mais difícil justificar a guarda), e o disco
enche com o tempo; o que acontece quando ele enche foi decidido na DEC-047.

## DEC-036 — A Evolution guarda as conversas do mordomo pelo WhatsApp (substituída em parte pela DEC-220)

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde à Q-061. Decisão do Jean. A Evolution **guarda** as
conversas do mordomo pelo WhatsApp.

**Risco registrado:** as conversas ficam ~~na **VPS compartilhada com o RXSync**~~ na **Evolution própria da AVX**
(substituída pela DEC-053, ADR 0011), fora da casa. ~~O prazo de guarda é a
Q-070, e se os áudios entram nessas conversas (a DEC-012 diz que a voz não é guardada de ninguém) é a Q-071. Mexer na
Evolution é recurso compartilhado: pare e pergunte.~~ (Decidido na DEC-043: para sempre, só o texto, apagadas no
"entregar a casa". Pela DEC-053, a Evolution é da AVX; o Dokploy em que ela roda continua sendo de todos.)

## DEC-035 — À OpenAI vai o contexto completo; as câmeras, por foto na hora (completada pela DEC-166)

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde às Q-060 e Q-063.

- **O contexto completo (Q-060):** junto com o pedido vai à OpenAI o contexto completo, **inclusive nomes e
  histórico**, para respostas mais pessoais. Decisão do Jean. **Risco registrado:** mais dado pessoal sai da casa;
  entra no consentimento (DEC-039) e na Política (DEC-015).
- **As câmeras (Q-063):** **sem vídeo ao vivo** no produto. Quando o morador pergunta sobre uma câmera, o mordomo **tira
  uma foto na hora** e a OpenAI analisa a imagem. A imagem sai da casa **só nesse momento**, entra no consentimento
  (DEC-039) e na Política, e o produto **não guarda a foto** depois de responder. (**Substituída em parte pela
  DEC-052**: pelo WhatsApp, a imagem vai na conversa e fica guardada na Evolution.)

## DEC-034 — Quem vê e grava o quê: as células que faltavam

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde às Q-059 e Q-068 (as sugestões).

- **O instalador** não fala com o mordomo nem dá nome a ele; vê os sinais técnicos **só da Central que instala, até a
  entrega**. Lê do cadastro só o nome e o celular do morador final (a **DEC-105** acrescenta o endereço da
  obra da casa que ele instala, até a entrega).
- **Os sinais técnicos:** o titular vê um **resumo simples** da saúde da Central; o morador não; o administrador vê o
  que o suporte vê.
- **O morador com limites** vê o gêmeo **só dos ambientes liberados**; não lê as regras, o consumo nem o histórico.
- **O administrador** lê o cadastro de clientes.
- **O titular marca** quem é morador com limites, e **todo morador sem limites conta como adulto**.
- **Depois da entrega,** o titular cria e muda ambientes (a equipe da AVX, a pedido dele).
- **O morador lê as regras.**
- **Cada pessoa vê só a própria conversa** com o mordomo; o titular vê o que o mordomo **fez**.

(O item da Q-059 sobre o registro de quem entrou foi respondido na Q-067: não existe registro, DEC-041.)

## DEC-033 — Quem tira moradores e quem passa a titularidade

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde à Q-058. **Só o titular** tira moradores (e outro
titular). O morador com limites **não convida**. Quem passa a titularidade **continua como morador**, até o novo
titular tirá-lo.

## DEC-032 — A mensalidade e o acesso de fora de casa

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde à Q-057. O **titular** assina e paga a
mensalidade (DEC-011). O **acesso de fora de casa** vale para o titular e os **moradores adultos**; não vale para o
morador com limites (DEC-026).

## DEC-031 — Por quanto tempo o cadastro de clientes guarda cada registro

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde à Q-056.

- **Quem não comprou:** até 2 anos depois do último contato.
- **Quem comprou:** enquanto houver contrato e garantia, mais o prazo fiscal.

Entra na Política de Privacidade antes do primeiro cliente (DEC-015).

## DEC-030 — O instalador (completada pela DEC-165)

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde à Q-053. O instalador **vê e comanda só a casa que
está instalando**, monta as **cenas de entrega** e **testa porta, fechadura e alarme**. Não vê nada depois da entrega
(**substituída em parte pela DEC-049**: o administrador reabre o acesso só para a visita de um aparelho comprado
depois, ou de uma casa mudada, DEC-050; e **em parte pela DEC-114**: na unidade sem morador final, o acesso fecha ao
fim da instalação).
É **credenciado pelo administrador** da AVX (DEC-029). O que as respostas não cobriram (o mordomo, o nome do mordomo,
os sinais técnicos) é a Q-059.

## DEC-029 — A equipe da AVX: venda, suporte e administrador

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde à Q-052.

- **Venda:** as propostas e o cadastro de clientes; nada das casas.
- **Suporte:** os sinais técnicos e entrar na Central para consertar, ~~com registro~~ (**substituída pela DEC-041**:
  não há registro), **sem comandar a casa nem falar com o mordomo**.
- **Administrador** (o Jean): credencia instaladores, dá e tira acesso à frota e faz o "entregar a casa", **a pedido
  do titular**.
- ~~**O titular vê o registro** de quem da AVX entrou na Central.~~ **Substituída pela DEC-041**: não existe esse
  registro.

## DEC-028 — Número desconhecido no WhatsApp

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde à Q-051. Quem manda mensagem de um número que não
é de titular nem de morador recebe uma **resposta neutra, sem nada da casa**, e **o titular é avisado da tentativa**.

## DEC-027 — Porta, fechadura, alarme e cenas: titular e morador adulto (substituída em parte pela DEC-151)

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde às Q-054 e Q-055.

- **Porta, fechadura e alarme (Q-054):** o titular e o morador adulto, **sempre com confirmação** (DEC-008) e **nunca
  pelo WhatsApp** (DEC-018).
- **Cenas (Q-055):** o titular e o morador criam e mudam cenas (o morador com limites não, DEC-026). (**Substituída
  em parte pela DEC-151:** o morador não muda nem apaga a cena do mordomo nem a de entrega.) **Só o titular**
  liga as regras em que o mordomo age sozinho e aprova as cenas criadas pelo mordomo (DEC-008, DEC-019).

## DEC-026 — O morador com limites (criança)

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde à Q-049.

- O **titular libera os ambientes**; o morador com limites comanda as cenas e os aparelhos **desses ambientes** e fala
  com o mordomo **no App AVX**.
- **Sem** WhatsApp, **sem** acesso de fora, **sem** porta, fechadura e alarme, **sem** criar cenas.

Se ele vê o gêmeo da casa toda ou só dos ambientes liberados é a Q-059.

## DEC-025 — Incorporadora e arquiteto

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde às Q-047 e Q-048.

- **O titular é o morador final** (Q-047): a incorporadora ou o arquiteto informam quem é **antes da entrega**.
- **No caso do arquiteto, quem compra é o cliente dele**; o arquiteto fica no cadastro de clientes como **quem
  indicou**.
- **Depois da venda, a incorporadora e o arquiteto não veem nada** (Q-048): nem o andamento da instalação.

## DEC-024 — Titulares, a entrada pelo celular e os convites

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde às Q-046 e Q-050.

- **Titulares (Q-046):** um ou mais por casa, **sempre pelo menos um**. Dá para passar a titularidade a um morador.
- **Entrada (Q-050):** pelo **celular, com um código**. O titular entra **na entrega da casa**.
- **Convites:** o **titular e o morador** podem convidar moradores.
- **Quem pode tirar um morador** não foi respondido: é a Q-058.

## DEC-023 — O acesso da AVX às Centrais segue o ADR 0010 (Headscale)

01/12/2026. Aplica o ADR 0010 do `saas-standards`, que fecha o "jeito exato" da DEC-010 (a proposta era
[propostas/adr-acesso-frota.md](propostas/adr-acesso-frota.md)):

- o **Headscale** (servidor de coordenação aberto e grátis) roda no **Dokploy da VPS**, num projeto próprio da AVX.
  É recurso compartilhado: quem monta é o Jean, pelo painel, com o passo a passo do orquestrador; nada daqui mexe na
  VPS;
- **cada Central roda o cliente do Tailscale** apontado para o Headscale da AVX; a Central só disca para fora, nada
  entra pelo roteador do cliente;
- **uma chave por Central**, com a etiqueta `central`; as regras (ACL) deixam só os aparelhos da AVX falarem com as
  Centrais, e uma Central nunca alcança outra; desfazer uma Central (entregar a casa, roubo) é remover o nó dela;
- **a casa não depende do túnel:** sem ele, param só o suporte, o painel técnico e as atualizações;
- o Jean opera pelo iPad; o painel técnico recebe só sinais técnicos; ~~entrar numa Central para suporte fica
  registrado~~ (**substituída pela DEC-041**: entrar não deixa registro; o item 6 do ADR 0010 foi atualizado);
- o acesso entra na Política de Privacidade e nos Termos antes do primeiro cliente (DEC-015);
- se a VPS cair, o suporte remoto para (as casas, não); o Headscale entra no backup da VPS.

## DEC-022 — O cadastro de clientes próprio entra no fluxograma da Fase 1

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde à Q-045. **Substitui a parte do cadastro da
DEC-011 (Q-028).**

- O fluxograma desenha a **proposta**, a **venda** e o **cadastro próprio de clientes** já na Fase 1.
- O formulário do site continua pelo **workflow 41 do RXSync** até a entrega que o substituir (a troca terminou: DEC-079). ~~Essa troca é recurso
  compartilhado: um par de PRs com o `rxsync-sistema`, mais tarde, com a ordem do Merge.~~ (**Substituída pela
  DEC-053**: a troca segue o ADR 0011 e o plano em `planos/projeto-proprio.md`, para o n8n próprio da AVX.)
- Onde o cadastro fica guardado é desenhado no `fluxo/arquitetura.md`, com as questões que aparecerem lá.

## DEC-021 — O "2.500+ dispositivos compatíveis" sai do site

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde à Q-044. A promessa sai das páginas do site e do
padrão de marca do `CLAUDE.md` do `avxautomacao`, num PR em par com este (este entra primeiro). Fica o catálogo
fechado da DEC-006: o que a AVX instala e garante. As câmeras que o cliente já tem continuam integradas (DEC-006).

## DEC-020 — A voz vira texto na OpenAI

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde à Q-043. A voz (do App AVX e os áudios do
WhatsApp) vira texto **sempre na OpenAI**: vai só o áudio do pedido, sem nome. A AVX não guarda a voz de ninguém
(DEC-012); a Política diz por quanto tempo a OpenAI guarda o áudio.

## DEC-019 — A cena que o mordomo cria só roda sozinha com o sim do titular

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde à Q-042. O mordomo cria a cena a partir da rotina
e avisa (DEC-008); ela fica pronta para usar, e **só roda sozinha depois do sim do titular**.

Nota de 01/12/2026: vale **só para a cena criada pelo mordomo**. As automações da instalação rodam desde a entrega
(DEC-046), e a regra dos sensores de segurança também (DEC-051); nenhuma das duas espera o sim do titular.

## DEC-018 — O mordomo pelo WhatsApp usa a Evolution

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde à Q-041.

- O canal é a **Evolution** (não oficial). **Risco de bloqueio aceito** pelo Jean.
- ~~A Evolution roda na VPS compartilhada com o RXSync: **pare e pergunte** antes de mexer nela (recurso
  compartilhado).~~ **Substituída pela DEC-053** (ADR 0011): a Evolution é **própria da AVX**, no projeto dela do
  Dokploy; a VPS e o Dokploy continuam sendo de todos.
- Pelo WhatsApp, o mordomo **não abre porta, fechadura nem alarme**.
- Os áudios viram texto na OpenAI (DEC-020).

## DEC-017 — Se o SSD morrer, a casa volta como foi entregue

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde à Q-040. A AVX guarda o **projeto da casa**
(aparelhos, ambientes, cenas de entrega e o gêmeo) e, com ele, reinstala a casa como foi entregue. O que a família
criou depois e o histórico se perdem (não há cópia do banco fora da casa, DEC-009), e os Termos dizem isso.

## DEC-016 — O acesso da AVX que o cliente não corta: o risco é tarefa jurídica do Jean

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde à Q-039. **Fica como o Jean decidiu na DEC-010**:
o cliente não pode cortar o acesso da AVX, sem a explicação "por contrato".

**Risco registrado:** a cláusula pode ser vista como abusiva pelo CDC, e o titular dos dados pode se opor ao
tratamento pela LGPD. É **tarefa jurídica do Jean**, junto com os Termos, que mudam antes do primeiro cliente (ADR 0010). No "entregar a
casa" (DEC-012), o acesso à casa entregue é desfeito removendo o nó da Central (DEC-023).

## DEC-015 — O que sai da casa: lista fechada no fluxograma

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde à Q-038.

- **Lista fechada** no fluxograma (`fluxo/dados.md`): cada dado que sai, com destino e finalidade.
- **A casa funciona inteira sem internet.** Param só o mordomo e o acesso de fora (o do morador e o da AVX: suporte,
  painel técnico e atualizações, DEC-023). Assim, a promessa "processamento 100% local — a casa funciona com ou sem
  internet" continua verdadeira.
- **A Política de Privacidade muda antes do primeiro cliente.**

## DEC-014 — A biometria fica na fechadura

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde à Q-037. A biometria (digital ou rosto) fica **na
própria fechadura**: o produto só recebe "abriu" ou "não abriu", nunca a digital nem o rosto. A biometria entra na
lista dos dados sensíveis, com a voz e a imagem (DEC-012).

## DEC-013 — A meta de toques é a do Toada

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde à Q-036. O que é de **todo dia** fica a **1 ou 2
toques** (ou frases, na voz); o resto, a **até 3**. Aplicada em `fluxo/LEIA-ME.md`.

## DEC-012 — LGPD: quem controla o quê, o que é sensível e "entregar a casa"

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde às Q-029, Q-030, Q-031, Q-032, Q-033 e Q-035.

- **Controlador (Q-029):** a AVX é controladora do que ela trata (por exemplo, o suporte, a frota e o mordomo na nuvem); o que
  fica só na Central é do morador.
- **Dados sensíveis (Q-030):** voz e imagem. Decisão do Jean. A biometria entrou na lista e fica na fechadura
  (DEC-014).
- **Encarregado de dados (Q-031):** o Jean. O canal público continua `privacidade@avxautomacao.com.br`.
- **"Entregar a casa" (Q-032):** quando o cliente cancela, muda ou vende o imóvel, apagam-se as contas, o histórico, as
  vozes e o gêmeo pessoal, desfaz-se o acesso e a Central fica pronta para o novo dono. O acesso à casa entregue é
  desfeito removendo o nó da Central (DEC-016, DEC-023).
- **Hóspedes e funcionários (Q-033):** o titular recebe um texto pronto de aviso para eles; o produto só percebe
  presença, não identifica pessoas.
- **Crianças (Q-035):** criança é moradora com limites (DEC-005); a voz não é guardada de ninguém. A voz vira texto na
  OpenAI (DEC-020).

Consequência: tudo o que o produto mandar para fora (DEC-009) entra na Política de Privacidade do site antes do
primeiro cliente (DEC-015).

## DEC-011 — Preço, garantia, instalação e venda

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde às Q-024 a Q-028.

- **Preço (Q-024):** projeto e instalação pagos uma vez, mais uma **mensalidade opcional** (o mordomo na nuvem e o
  acesso de fora de casa).
- **Garantia (Q-025):** os "5 anos de garantia com check-ups anuais inclusos" cobrem os aparelhos, a mão de obra da
  instalação, as atualizações testadas e um check-up por ano; o que fica fora vai escrito nos Termos.
- **Quem instala (Q-026):** **parceiros credenciados**, com o papel "instalador", que só acessa a casa em obra.
- **Onde o fluxograma começa (Q-027):** no **simulador do site**: a proposta e a venda entram no fluxograma.
- **Cadastro de clientes (Q-028):** ~~sem cadastro próprio na Fase 1~~ **substituída pela DEC-022** (o cadastro
  próprio entra no fluxograma da Fase 1); o formulário segue pelo workflow 41 do RXSync (recurso compartilhado) até a
  entrega que o substituir (a troca terminou: DEC-079).

## DEC-010 — A frota: túnel que sai da Central, atualização em ondas, painel técnico (as ondas, substituídas pela DEC-133)

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde às Q-020 a Q-023.

- **Acesso da AVX (Q-020):** sem Nabu Casa e sem abrir porta no roteador do cliente; então, **um túnel que sai da
  Central**. O jeito exato virou o **ADR 0010** do `saas-standards` (Headscale), aplicado na DEC-023.
- **Atualizações (Q-021):** a AVX testa numa casa de teste e libera ~~em ondas~~ para todas de uma vez (substituído em parte pela DEC-133).
- **Saúde da frota (Q-022):** um painel da AVX com os sinais técnicos de cada Central.
- **O cliente não pode cortar o acesso da AVX (Q-023).** Decisão do Jean. O risco (CDC e LGPD) ficou como tarefa
  jurídica do Jean na DEC-016.

## DEC-009 — Casa e nuvem: a OpenAI, o que sai da casa e o banco

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde às Q-015, Q-016, Q-018, Q-019 e Q-034.

- **A IA do mordomo (Q-015, Q-034):** por API, na nuvem, da **OpenAI**. É transferência internacional: entra na Política
  antes do primeiro cliente (DEC-015).
- **O que sai da casa (Q-016):** tudo o que for preciso para o produto funcionar. Decisão do Jean. A lista fechada, a
  promessa e a Política ficaram na DEC-015.
- **Sem cópia do banco fora da casa (Q-018).** Se o SSD morrer, a casa volta como foi entregue (DEC-017).
- **Um Postgres só (Q-019):** o histórico do Home Assistant e, em esquema próprio, o mordomo e o gêmeo.

## DEC-008 — O mordomo: o que faz sozinho, o nome e quando erra

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde às Q-010, Q-012, Q-013 e Q-014.

- **Autonomia (Q-010):** o mordomo **avisa**, **sugere** e **age** só nas regras que o titular ligou. Porta, fechadura
  e alarme **sempre** pedem confirmação (exceção da DEC-051: a sirene dispara sozinha com os sensores de segurança;
  armar e desarmar o alarme continuam com confirmação). (**Substituída em parte pela DEC-046**: as automações montadas na instalação
  rodam desde a entrega sem o titular ligar; ele desliga as que não quiser.)
- **Nome (Q-012):** o mordomo é **"a casa"**, sem nome. Os moradores podem dar um nome e trocar quando quiserem.
- **Rotina (Q-013):** o mordomo **cria cenas sozinho** a partir da rotina, avisa e permite desfazer. A cena criada
  só roda sozinha com o sim do titular (DEC-019).
- **Quando erra ou cai (Q-014):** a casa segue normal; ele oferece as cenas mais próximas; toda ação dele se desfaz em
  1 toque.

## DEC-007 — Os jeitos de comandar a casa, com o WhatsApp

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde às Q-009 e Q-011.

- **Interruptor e keypad** (AVX-Touchpad) **sempre funcionam**.
- **O App AVX** tem o gêmeo e o mordomo, por **texto e voz**.
- **As assistentes de mercado** comandam cenas.
- **O mordomo atende também pelo WhatsApp.** Decisão do Jean. O canal é a Evolution, e por lá ele não abre porta,
  fechadura nem alarme (DEC-018). No site, o WhatsApp continua fora (padrão do `avxautomacao`).

## DEC-006 — O que a casa tem

Em parte substituída pela DEC-181: os aparelhos por Wi-Fi local, sem o rádio Zigbee e sem o "de preferência Zigbee
e Matter".

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde às Q-005, Q-006, Q-007, Q-008 e Q-017.

- **Aparelhos (Q-005):** de mercado, escolhidos e testados pela AVX, de preferência **Zigbee e Matter**, num
  **catálogo fechado**. O claim "2.500+ dispositivos compatíveis" saiu do site (DEC-021).
- **A Central (Q-006):** a Central de Controle (AVX-Pro-Server) é o Raspberry com o Home Assistant.
- **Câmeras (Q-007):** a AVX **não projeta nem instala** câmera. Se o cliente já tiver, ou instalar por conta própria,
  o produto se integra a elas.
- **O gêmeo 3D (Q-008):** cada caso é um caso, com prioridade para a planta.
- **Hardware (Q-017):** Raspberry Pi 5 de 8 GB, SSD, nobreak pequeno e rádio Zigbee dedicado.

## DEC-005 — Quem é o cliente e quem usa

Resposta do Jean de 01/12/2026, registrada em 01/12/2026. Responde às Q-001 a Q-004.

- **Quem compra (Q-001):** o **morador**, a **incorporadora** e o **arquiteto**, os três igualmente, são clientes do
  produto.
- **Quem usa dentro da casa (Q-002):** só dois papéis, **titular** e **morador**. Sem convidado nem funcionário no
  produto. (Fora da casa há ainda o instalador parceiro, DEC-011, e o suporte da AVX, DEC-010.)
- **A casa (Q-003):** as duas, pronta e em obra, com a **casa pronta** como caminho principal.
- **Tipos (Q-004):** só **residencial**.

## DEC-004 — A arquitetura de partida: local-first, Home Assistant, mordomo e gêmeo digital

01/12/2026. A visão que o Jean descreveu para o produto, registrada como ponto de partida do fluxograma:

- **Local-first.** A casa funciona com ou sem internet (o claim do site: "processamento 100% local — a casa funciona
  com ou sem internet").
- **Um Raspberry em cada cliente**, com o **Home Assistant** e um **Postgres local** (ADR 0002 do `saas-standards`).
  Não há Supabase nem banco em nuvem para o dado da casa.
- **O mordomo:** uma IA que conversa com o morador e age sobre a casa pelo Home Assistant.
- **O gêmeo digital 3D:** a casa desenhada em 3D, onde o morador vê e comanda o que acontece.

O resto (o que o mordomo faz sozinho, onde roda a IA, o hardware, o acesso à frota, o preço) está em
[questoes-abertas.md](questoes-abertas.md). O acesso remoto à frota de Raspberrys vira ADR no `saas-standards` quando o
fluxograma chegar lá. Decisão do Jean.

## DEC-003 — Primeiro o fluxo, depois o design; a Fase 1 é só documento

01/12/2026. O produto segue o `standards/fluxograma.md` do `saas-standards`: ~~o fluxograma completo (fluxo, dados,
conexões e toques, sem visual) vem antes da pesquisa de design, do desenho das telas e do código~~ (**substituída
pela DEC-107**: o trecho do fluxograma que desenha cada peça vem antes dela; o design, pelo ADR 0004, depois do
fluxograma completo; o desenho é o protótipo em HTML, DEC-079). O método fica em
[fluxo/LEIA-ME.md](fluxo/LEIA-ME.md). ~~Na Fase 1 não se escreve código do produto. A fase vai da estrutura à visão e ao
fluxograma completo, e fecha com a aprovação do Jean (Issue #1).~~ (**Substituída pela DEC-107**: o projeto inteiro
agora, pelo [plano](planos/projeto-inteiro.md); o fluxograma continua vindo antes de cada peça.) Pedido do Jean.

## DEC-002 — O repositório adota o `saas-standards`

01/12/2026. O `CLAUDE.md` começa pelo bloco v6 do `saas-standards` (hoje o v9, DEC-079), na variante privada, e o `.gitignore` é o do
modelo. Tudo entra por PR em português, com revisor independente; o Merge é do orquestrador (a sessão do
`saas-standards`), com a CI verde (ADR 0008); PR que apaga dado em produção precisa antes do ok do Jean. Pedido do Jean.

## DEC-001 — Dois repositórios

01/12/2026. `BlushingMoonlight/avxautomacao-sistema` (este, privado, criado em 01/12/2026): o produto, o fluxograma e,
depois, o banco local, as automações e os scripts; é o único com Issues. `BlushingMoonlight/avxautomacao` (público,
GitHub Pages): o site, a demonstração do App AVX e o padrão de marca; nada interno, nenhuma senha, token ou dado de
cliente. Pedido do Jean.
