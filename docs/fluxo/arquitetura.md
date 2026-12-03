# Arquitetura: o que roda na casa, no servidor da AVX e fora

O décimo documento do fluxograma (etapa 3, Issue #1; peça 1 do [plano do projeto inteiro](../planos/projeto-inteiro.md)).
Diz **onde** cada parte do produto roda e **por onde** cada dado passa: a Central na casa, o servidor da AVX e os
serviços de fora. Desenha os caminhos que os outros documentos deixaram para cá: o acesso de fora, o mordomo, o
WhatsApp, os avisos, o projeto da casa, os sinais técnicos e como o servidor sabe que uma casa caiu.

Não diz **como** nada aparece (regra de [LEIA-ME.md](LEIA-ME.md)). Os nomes são os de [dados.md](dados.md), e a lista
fechada do que sai da casa é a seção 9 de lá (DEC-015). Para o Jean aprovar e para as sessões do Claude construírem.

As Q-159 a Q-164 foram respondidas pelo Jean em 03/12/2026 (DEC-136 a DEC-141). O que ainda não está decidido vai para
as questões, no fim (Q-168 a Q-170), cada uma com a sugestão.

## O mapa

```mermaid
flowchart LR
  subgraph Casa[A casa: tudo funciona sem internet]
    AP[Aparelhos<br/>Zigbee e Matter, keypads]
    FE[Fechadura e câmeras do cliente]
    C[Central<br/>Home Assistant OS e Postgres local<br/>a integração da AVX e o App AVX]
    CEL[Celular na casa<br/>App AVX]
    AP --- C
    FE --- C
    CEL -- rede da casa --- C
  end
  CF[Celular fora de casa] --> PT
  subgraph SRV[O servidor da AVX: projeto avx do Dokploy, na Hostinger, no Brasil]
    N8N[n8n<br/>workflows 00 a 50]
    DB[(Postgres do modelo<br/>banco do n8n e banco avx)]
    EVO[Evolution<br/>WhatsApp do mordomo]
    HS[Headscale<br/>o túnel da frota]
    PN[Painel da AVX<br/>endereço com HTTPS]
    PT[Portão do App AVX<br/>app.avxautomacao.com.br]
    N8N --- DB
    PN --- N8N
    PT --- N8N
  end
  subgraph Fora[Serviços de fora]
    OAI[OpenAI]
    RS[Resend]
    AS[Asaas]
    PUSH[Notificações<br/>Apple ou Google]
    WA[WhatsApp]
    TEMPO[Previsão do tempo]
  end
  C -- túnel que sai da Central --> HS
  HS -- o servidor, com a etiqueta servidor --- N8N
  C -- direto, com a chave da casa --> OAI
  N8N --> RS
  N8N --- AS
  N8N -- só repassa o aviso cifrado --> PUSH
  EVO --- WA
  EVO --- N8N
  C -- só a cidade --> TEMPO
```

O mordomo vai da Central direto à OpenAI (DEC-136). O resto que liga a casa ao servidor passa pelo túnel, onde o
servidor é mais um nó (DEC-141); o celular fora de casa chega pelo portão (DEC-137). O que muda no ADR 0010 está na
[proposta de ADR](../propostas/adr-servidor-no-tunel.md), que o orquestrador transforma em ADR; até lá, nada disso é
montado.

## Na casa

- **A Central** (AVX-Pro-Server): o Raspberry Pi 5 de 8 GB, com SSD, nobreak pequeno e rádio Zigbee (DEC-006), com o
  **Home Assistant OS** (DEC-121).
- **Um Postgres só**, local (DEC-009): o histórico do Home Assistant e, em esquema próprio, o mordomo e o gêmeo. **Sem
  cópia fora da casa** (DEC-017).
- **A integração da AVX** no Home Assistant (DEC-121): atende o **App AVX** (um app web instalável, DEC-120; as telas vêm de
  `app.avxautomacao.com.br` e ficam no celular, DEC-137) com os dados e os comandos da casa, guarda as
  pessoas, as regras, os avisos e a conversa, e fala com o servidor da AVX pelo túnel. A configuração fica na pasta
  `central/` deste repositório.
- **O cliente do túnel**, apontado para o Headscale da AVX, com a chave própria e a etiqueta `central` (DEC-023,
  ADR 0010). A Central só disca para fora; nada entra pelo roteador.
- **A chave do mordomo**, só daquela casa, para falar direto com a OpenAI (DEC-136; a proposta, Q-169), e a do resumo
  dos números (Q-170).
- **O nome da Central**, `<código>.casa.avxautomacao.com.br`, com o certificado de todos os nomes debaixo de
  `casa.avxautomacao.com.br` (DEC-137).
- **Sem internet**, a casa funciona inteira; param só o mordomo, o acesso de fora, os avisos no celular e pelo
  WhatsApp, a previsão do tempo e o acesso da AVX (DEC-015).

## No servidor da AVX

Tudo no projeto `avx` do Dokploy, na VPS da Hostinger, em São Paulo (DEC-053, ADR 0011, ADR 0012), no endereço automático
(DEC-054).

| Peça | O que faz | Base |
| --- | --- | --- |
| **n8n** | Os workflows, nas faixas da DEC-057: 00 Sistema (o SQL, as falhas, a limpeza, o pedido do titular), 10 Site e venda (o formulário), 20 Mordomo, 30 Casa e frota, 40 Avisos, 50 Assinatura | DEC-056, DEC-057, DEC-118, DEC-119 |
| **Banco `avx`** | O cadastro de clientes e o que o servidor precisa guardar da frota, sem dado da casa; o projeto da casa e o resumo dos números, por um plano próprio | DEC-098, DEC-118, DEC-140, ADR 0012 |
| **Evolution** | O WhatsApp do mordomo; guarda o texto e as fotos da conversa, para sempre, até o entregar a casa ou a pessoa sair ou retirar o consentimento | DEC-018, DEC-043, DEC-052, DEC-053, DEC-061 |
| **Headscale** | O túnel da frota: as Centrais e o servidor da AVX (etiqueta `servidor`); diz ao n8n se cada Central está ligada | DEC-023, DEC-139, DEC-141, ADR 0010 |
| **Painel da AVX** | A frota, os clientes, as casas vendidas, as atualizações ([frota.md](frota.md)), num endereço com HTTPS (`painel.avxautomacao.com.br`), com o e-mail da AVX e a verificação em duas etapas | DEC-010, DEC-029, DEC-130 |
| **O portão do App AVX** | `app.avxautomacao.com.br`: o login diz a casa; fora de casa, confere a mensalidade e o papel e repassa pelo túnel, sem guardar nada | DEC-032, DEC-042, DEC-137 |

## Fora

| Serviço | Para quê | O que recebe | Base |
| --- | --- | --- | --- |
| **OpenAI** | O mordomo entender, responder e transformar a voz em texto | O pedido com o contexto completo, o áudio, a foto na hora, direto da Central, com a chave daquela casa | DEC-009, DEC-020, DEC-035, DEC-136 |
| **Resend** | Os e-mails da AVX | Os e-mails, guardados lá por 30 dias, nos EUA | DEC-063, DEC-065 |
| **Asaas** | A cobrança | Os dados de quem paga | DEC-125 |
| **Notificações da Apple ou do Google** | Os avisos no celular | O aviso cifrado, que não leem | DEC-040, DEC-138 |
| **WhatsApp** | O mordomo pelo WhatsApp | As mensagens | DEC-018 |
| **Previsão do tempo** | O tempo lá fora | Só a cidade | DEC-089 |

## Os caminhos

| Caminho | Por onde passa | Guarda fora da casa? | Base |
| --- | --- | --- | --- |
| **O App AVX dentro de casa** | Celular → `<código>.casa.avxautomacao.com.br`, a Central, pela rede da casa (como o nome chega à Central, Q-168) | Não | DEC-015, DEC-120, DEC-137 |
| **O App AVX fora de casa** | Celular → portão (`app.avxautomacao.com.br`) → túnel → Central | Não, só na hora do uso | DEC-032, DEC-042, DEC-137 |
| **Um pedido ao mordomo** | Central → OpenAI, direto, com a chave da casa (DEC-136) | Não (a OpenAI guarda pelo prazo dela, na Política) | DEC-009, DEC-035 |
| **O mordomo pelo WhatsApp** | WhatsApp → Evolution → n8n → túnel → Central → OpenAI, e a volta (DEC-141) | A conversa e as fotos, na Evolution | DEC-018, DEC-043, DEC-052 |
| **As frases prontas** (a casa caiu) | WhatsApp → Evolution → n8n, que pergunta ao Headscale se a Central está ligada, confere o resumo do número e responde | O resumo de cada número | DEC-088, DEC-091, DEC-139 |
| **Os avisos no celular** | Central (cifra) → túnel → servidor da AVX (só repassa) → Apple ou Google | Não | DEC-040, DEC-138 |
| **Os avisos pelo WhatsApp** | Central → túnel → n8n → Evolution → WhatsApp (DEC-141) | Sim, na Evolution, como conversa | DEC-040, DEC-043 |
| **A localização (chegar e sair)** | Celular → portão → túnel → Central (DEC-137) | Não | DEC-045, DEC-060 |
| **Os sinais técnicos** | Central → túnel → servidor (DEC-141) | Sim, no servidor (nada da casa) | DEC-010 |
| **Se a Central está ligada** | O n8n pergunta ao Headscale, sem sinal novo da Central | Não (o Headscale sabe a hora em que viu o nó) | DEC-088, DEC-131, DEC-139 |
| **O resumo dos números** | Central → túnel → n8n, quando muda um titular ou morador (DEC-140) | O resumo de cada número | DEC-091 |
| **O projeto da casa** | Central → túnel → servidor (DEC-140, DEC-141) | Sim, na AVX, no banco `avx` | DEC-017, DEC-113 |
| **As atualizações** | Servidor → túnel → Central, para todas de uma vez (DEC-133, DEC-141) | Não | DEC-010, DEC-127 |
| **O suporte** | O painel (HTTPS) → servidor da AVX → túnel → Central, sem registro (DEC-141) | Não | DEC-029, DEC-041, DEC-130 |
| **O tempo lá fora** | Central → serviço de previsão, só a cidade | Não | DEC-089 |
| **O formulário do site** | Site → n8n (workflow 10) → Resend e banco `avx` | Sim, o cadastro | DEC-074, DEC-119 |
| **A cobrança** | n8n ↔ Asaas; o aviso de pagamento libera ou para o mordomo na nuvem e o acesso de fora | Sim, no Asaas e no banco `avx`: a assinatura → a casa vendida → `central_no` | DEC-060, DEC-125, DEC-135 |

## O que o servidor nunca guarda

- **Nada da vida da casa:** quem está, o histórico, as cenas da família, a conversa pelo App AVX, as câmeras. Isso fica
  na Central (DEC-009, DEC-015, DEC-017). A exceção é o WhatsApp: as conversas e as fotos pedidas por ele ficam na
  Evolution da AVX (DEC-043, DEC-052, DEC-061).
- **Nada do que o mordomo manda à OpenAI:** o pedido vai da Central direto (DEC-136).
- **Nenhuma senha nem chave da casa.** As chaves de fora do servidor (Resend, Asaas, Headscale, a do push e a de
  administrador da OpenAI) ficam só como credenciais no n8n da AVX, nunca no GitHub. A única chave de fora numa Central
  é a do mordomo, só daquela casa (DEC-136).

## A chave do mordomo em cada Central (proposta, Q-169)

O pedido vai da Central direto à OpenAI (DEC-136), então cada Central precisa de uma chave. A proposta, para o menor
risco:

- **Um projeto só do mordomo** na conta da OpenAI da AVX, sem nada mais dentro, com os limites de uso do projeto.
- **Uma chave por Central**: uma conta de serviço do projeto, com o nome feito do código da Central (nunca o nome do
  cliente). O n8n cria e apaga essas contas pela API de administração da OpenAI, com a chave de administrador guardada
  **só** como credencial do n8n.
- A chave vai à Central **pelo túnel** (DEC-141) e fica só na integração da AVX, fora do App AVX e de qualquer tela; não
  vai a PR, log nem e-mail. **Quem tem a Central na mão consegue ler a chave**: por isso ela vale só para o projeto do
  mordomo, e, se a Central for roubada ou a casa for entregue, a AVX **apaga só aquela chave**, e as outras casas
  seguem.
- **Os limites:** o projeto do mordomo liberado só para os modelos que o mordomo usa, com teto de uso e alerta de gasto;
  o n8n olha o gasto de cada chave (a OpenAI separa o uso por chave) e avisa no painel a chave que gasta fora do normal.
- **A chave de administrador manda na conta inteira da OpenAI da AVX**: fica só no servidor, e a conta da OpenAI da AVX
  não tem nada além do mordomo.
- **A mensalidade liga e desliga:** quando o Asaas avisa que a mensalidade parou, o n8n acha a Central pela casa
  vendida (DEC-135), **apaga a chave na OpenAI** (o mordomo daquela casa para na hora, mesmo que a Central esteja
  fora do ar) e avisa a Central pelo túnel, para ela mostrar que o mordomo está parado. Quando a mensalidade volta, o
  n8n cria uma chave nova e a manda à Central.
- **O consentimento** continua conferido na Central, antes de cada pedido (DEC-039).
- Sem túnel, o mordomo continua com a chave que já tem; só a troca da chave espera o túnel voltar (o mordomo pelo App AVX
  não entra no que para sem o túnel, DEC-136).

```mermaid
sequenceDiagram
  participant AS as Asaas
  participant N as n8n da AVX
  participant O as OpenAI (o projeto do mordomo)
  participant C as Central
  AS->>N: a mensalidade parou
  N->>N: a assinatura → a casa vendida → central_no (DEC-135)
  N->>O: apaga a chave daquela Central
  N->>C: pelo túnel: o mordomo está parado
  AS->>N: a mensalidade voltou
  N->>O: cria uma chave nova para aquela Central
  N->>C: pelo túnel: a chave nova
```

## O endereço do App AVX e da Central (DEC-137)

- **Um endereço só**, `app.avxautomacao.com.br`, para todas as casas; o login diz qual é a casa.
- **Cada Central** tem o nome `<código>.casa.avxautomacao.com.br`, feito do código que não diz nada, e o certificado de
  todos os nomes debaixo de `casa.avxautomacao.com.br`. Nunca o nome do cliente: os certificados ficam num registro
  público.
- **Dentro de casa**, o nome da Central leva à própria Central, pela rede da casa (como, a Q-168); **fora**, o app vai
  pelo portão, que repassa pelo túnel. Nenhuma porta aberta em roteador.
- **O que entra no DNS**, uma vez, pelo Jean, está no [plano do projeto inteiro](../planos/projeto-inteiro.md), seção 4.
- **Os riscos:** o mesmo certificado está em todas as Centrais, e quem abrir uma Central pode usá-lo para se passar
  por outra dentro da rede de outra casa; por isso ele só vale debaixo de `casa.avxautomacao.com.br`, é trocado
  sozinho, de pouco em pouco tempo, pelo servidor, e, **se uma Central for aberta ou roubada, é revogado e um novo vai a
  todas**. A outra saída, para o orquestrador saber, é um certificado por Central, pedido pelo servidor do mesmo jeito,
  que também só mostraria códigos no registro público. Alguns navegadores pedem à pessoa, uma vez, a permissão de
  acessar a rede local: o teste da Q-168 confere isso antes da prancheta.

## Questões abertas para o Jean

Também em [questoes-abertas.md](../questoes-abertas.md). As Q-159 a Q-164 viraram as DEC-136 a DEC-141.

- **Q-168** Como o App AVX acha a Central dentro de casa, com e sem internet?
  O nome da Central (`<código>.casa.avxautomacao.com.br`) precisa levar ao endereço dela na rede da casa. Há dois
  jeitos, e os dois têm um porém:
  - **(a) um registro público** com o endereço da Central na rede da casa, escrito pelo servidor quando a Central avisa
    que o endereço mudou. Porém: muitos roteadores (alguns de operadora, entre outros) bloqueiam resposta pública com
    endereço de rede de casa (a proteção contra "DNS rebinding"), e o endereço de rede da casa fica público (diz pouco,
    mas fica). Sem internet, o nome não se resolve, e é preciso também o (b);
  - **(b) só a Central responde os nomes da casa:** o roteador manda todas as perguntas de nomes à Central, que responde
    o nome dela e repassa as outras para fora. Porém: se a Central parar, a casa fica sem internet no celular até o
    roteador voltar a perguntar a outro (um segundo servidor de nomes não serve de reserva: o celular escolhe entre os
    dois como quiser); e muitos roteadores de operadora não deixam trocar o servidor de nomes.
  *Sugestão:* (a) e (b) juntos, onde o roteador deixar: o registro público para o dia a dia e a Central respondendo o
  próprio nome; onde o roteador não deixar trocar, só o (a), e sem internet a casa segue pelos keypads, pela voz local e
  pelas regras. O instalador confere o roteador na montagem (DEC-116). Antes da prancheta, um teste num iPhone e num
  Android de verdade, porque o navegador pode pedir à pessoa a permissão de acessar a rede local.
- **Q-169** Aprova a proposta da chave do mordomo em cada Central (a seção "A chave do mordomo em cada Central")?
  *Sugestão:* sim: um projeto só do mordomo na OpenAI, uma chave por Central criada e apagada pelo n8n, a mensalidade
  apagando a chave na OpenAI quando para e criando outra quando volta.
- **Q-170** Como a Central calcula o resumo dos números com a mesma chave do n8n (DEC-091, DEC-140)?
  *Sugestão:* o servidor manda a chave do resumo a cada Central pelo túnel, e ela fica só na integração da AVX, como a
  do mordomo; a chave é a mesma para a frota, porque o n8n compara o resumo do número que escreve no WhatsApp sem saber
  de que casa ele é. Risco: quem abrir uma Central lê a chave e, com ela, pode desfazer os resumos testando todos os
  números de celular; por isso, se uma Central for aberta, a chave é trocada em todas. A outra saída, a Central mandar o
  número e o servidor calcular, contraria a DEC-091.
