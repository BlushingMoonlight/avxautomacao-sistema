# Arquitetura: o que roda na casa, no servidor da AVX e fora

O décimo documento do fluxograma (etapa 3, Issue #1; peça 1 do [plano do projeto inteiro](../planos/projeto-inteiro.md)).
Diz **onde** cada parte do produto roda e **por onde** cada dado passa: a Central na casa, o servidor da AVX e os
serviços de fora. Desenha os caminhos que os outros documentos deixaram para cá: o acesso de fora, o mordomo, o
WhatsApp, os avisos, o projeto da casa, os sinais técnicos e como o servidor sabe que uma casa caiu.

Não diz **como** nada aparece (regra de [LEIA-ME.md](LEIA-ME.md)). Os nomes são os de [dados.md](dados.md), e a lista
fechada do que sai da casa é a seção 9 de lá (DEC-015). Para o Jean aprovar e para as sessões do Claude construírem.

O que não está decidido vai para as questões, no fim (Q-159 a Q-164), cada uma com a sugestão. Este documento não trata
nada disso como decidido.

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
  subgraph SRV[O servidor da AVX: projeto avx do Dokploy, na Hostinger, no Brasil]
    N8N[n8n<br/>workflows 00 a 50]
    DB[(Postgres do modelo<br/>banco do n8n e banco avx)]
    EVO[Evolution<br/>WhatsApp do mordomo]
    HS[Headscale<br/>o túnel da frota]
    PN[Painel da AVX]
    N8N --- DB
    PN --- N8N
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
  HS -- Q-164 --- N8N
  C -. Q-159, direto .-> OAI
  N8N -. Q-159, pelo servidor .-> OAI
  N8N --> RS
  N8N --- AS
  N8N -- Q-161 --> PUSH
  EVO --- WA
  EVO --- N8N
  C -- só a cidade --> TEMPO
```

As linhas com o número de uma questão (Q-159, Q-161, Q-164) são caminhos que ainda dependem da resposta do Jean; a
Q-159 está desenhada nas duas opções. Os caminhos das Q-159 a Q-164 só ficam firmes quando elas viram DEC.

## Na casa

- **A Central** (AVX-Pro-Server): o Raspberry Pi 5 de 8 GB, com SSD, nobreak pequeno e rádio Zigbee (DEC-006), com o
  **Home Assistant OS** (DEC-121).
- **Um Postgres só**, local (DEC-009): o histórico do Home Assistant e, em esquema próprio, o mordomo e o gêmeo. **Sem
  cópia fora da casa** (DEC-017).
- **A integração da AVX** no Home Assistant (DEC-121): serve o **App AVX** (um app web instalável, DEC-120), guarda as
  pessoas, as regras, os avisos e a conversa, e fala com o servidor da AVX pelo túnel. A configuração fica na pasta
  `central/` deste repositório.
- **O cliente do túnel**, apontado para o Headscale da AVX, com a chave própria e a etiqueta `central` (DEC-023,
  ADR 0010). A Central só disca para fora; nada entra pelo roteador.
- **Sem internet**, a casa funciona inteira; param só o mordomo, o acesso de fora, os avisos no celular e pelo
  WhatsApp, a previsão do tempo e o acesso da AVX (DEC-015).

## No servidor da AVX

Tudo no projeto `avx` do Dokploy, na VPS da Hostinger, em São Paulo (DEC-053, ADR 0011, ADR 0012), no endereço automático
(DEC-054).

| Peça | O que faz | Base |
| --- | --- | --- |
| **n8n** | Os workflows, nas faixas da DEC-057: 00 Sistema (o SQL, as falhas, a limpeza, o pedido do titular), 10 Site e venda (o formulário), 20 Mordomo, 30 Casa e frota, 40 Avisos, 50 Assinatura | DEC-056, DEC-057, DEC-118, DEC-119 |
| **Banco `avx`** | O cadastro de clientes e o que o servidor precisa guardar da frota, sem dado da casa (Q-163) | DEC-098, DEC-118, ADR 0012 |
| **Evolution** | O WhatsApp do mordomo; guarda o texto e as fotos da conversa, para sempre, até o entregar a casa ou a pessoa sair ou retirar o consentimento | DEC-018, DEC-043, DEC-052, DEC-053, DEC-061 |
| **Headscale** | O túnel da frota: as Centrais e os aparelhos da equipe | DEC-023, ADR 0010 |
| **Painel da AVX** | A frota, os clientes, as casas vendidas, as atualizações ([frota.md](frota.md)) | DEC-010, DEC-029 |

## Fora

| Serviço | Para quê | O que recebe | Base |
| --- | --- | --- | --- |
| **OpenAI** | O mordomo entender, responder e transformar a voz em texto | O pedido com o contexto completo, o áudio, a foto na hora | DEC-009, DEC-020, DEC-035 |
| **Resend** | Os e-mails da AVX | Os e-mails, guardados lá por 30 dias, nos EUA | DEC-063, DEC-065 |
| **Asaas** | A cobrança | Os dados de quem paga | DEC-125 |
| **Notificações da Apple ou do Google** | Os avisos no celular | O aviso | DEC-040 |
| **WhatsApp** | O mordomo pelo WhatsApp | As mensagens | DEC-018 |
| **Previsão do tempo** | O tempo lá fora | Só a cidade | DEC-089 |

## Os caminhos

| Caminho | Por onde passa | Guarda fora da casa? | Base |
| --- | --- | --- | --- |
| **O App AVX dentro de casa** | Celular → Central, pela rede da casa | Não | DEC-015, DEC-120 |
| **O App AVX fora de casa** | Q-160 | Não, só na hora do uso | DEC-032, DEC-042 |
| **Um pedido ao mordomo** | Central → OpenAI, direto ou pelo n8n (Q-159) | Não (a OpenAI guarda pelo prazo dela, na Política) | DEC-009, DEC-035 |
| **O mordomo pelo WhatsApp** | WhatsApp → Evolution → n8n → Central (Q-164) → OpenAI, e a volta | A conversa e as fotos, na Evolution | DEC-018, DEC-043, DEC-052 |
| **As frases prontas** (a casa caiu) | WhatsApp → Evolution → n8n, que confere o resumo do número e responde | O resumo de cada número | DEC-088, DEC-091; Q-162 |
| **Os avisos no celular** | Central → servidor da AVX → Apple ou Google (Q-161) | Não | DEC-040 |
| **Os avisos pelo WhatsApp** | Central → túnel → n8n → Evolution → WhatsApp (Q-164) | Sim, na Evolution, como conversa | DEC-040, DEC-043 |
| **A localização (chegar e sair)** | Celular → acesso de fora (Q-160) → Central | Não | DEC-045, DEC-060 |
| **Os sinais técnicos** | Central → túnel → servidor (Q-164) | Sim, no servidor (nada da casa) | DEC-010 |
| **O sinal de vida** | Central → túnel → servidor (Q-162) | Só a hora do último sinal | DEC-088 |
| **O resumo dos números** | Central → túnel → n8n, quando muda um titular ou morador (Q-163) | O resumo de cada número | DEC-091 |
| **O projeto da casa** | Central → túnel → servidor (Q-163, Q-164) | Sim, na AVX | DEC-017, DEC-113 |
| **As atualizações** | Servidor → túnel → Central, para todas de uma vez (DEC-133; Q-164) | Não | DEC-010, DEC-127 |
| **O suporte** | O painel (HTTPS) → servidor da AVX → túnel → Central, sem registro (Q-164) | Não | DEC-029, DEC-041, DEC-130 |
| **O tempo lá fora** | Central → serviço de previsão, só a cidade | Não | DEC-089 |
| **O formulário do site** | Site → n8n (workflow 10) → Resend e banco `avx` | Sim, o cadastro | DEC-074, DEC-119 |
| **A cobrança** | n8n ↔ Asaas; o aviso de pagamento libera ou para o mordomo na nuvem e o acesso de fora | Sim, no Asaas e no banco `avx`: a assinatura → a casa vendida → `central_no` | DEC-060, DEC-125, DEC-135 |

## O que o servidor nunca guarda

- **Nada da vida da casa:** quem está, o histórico, as cenas da família, a conversa pelo App AVX, as câmeras. Isso fica
  na Central (DEC-009, DEC-015, DEC-017). A exceção é o WhatsApp: as conversas e as fotos pedidas por ele ficam na
  Evolution da AVX (DEC-043, DEC-052, DEC-061).
- **Nenhuma senha nem chave da casa.** As chaves de fora do servidor (Resend, Asaas) ficam só como credenciais no n8n
  da AVX, nunca nas Centrais nem no GitHub. Onde fica a chave da OpenAI depende da Q-159.

## Questões abertas para o Jean

Também em [questoes-abertas.md](../questoes-abertas.md).

- **Q-159** O pedido ao mordomo vai da Central direto à OpenAI, ou passa pelo servidor da AVX?
  *Sugestão:* passa pelo n8n da AVX, pelo túnel: a chave da OpenAI fica só no servidor (nunca em cada Central), o
  servidor confere a mensalidade e o consentimento antes de mandar, e nada do pedido fica guardado no servidor (a
  execução não é salva, nem no sucesso nem no erro, e o workflow 01 não copia o conteúdo). Sem internet, o mordomo
  para, como hoje (DEC-015). O que muda: o servidor passa a ver, em trânsito, o contexto completo (nomes, histórico e
  a foto), e a linha da OpenAI no `dados.md` §9 e a Política passam a dizer "passa pelo n8n da AVX"; e uma queda da
  VPS ou do Headscale para o mordomo de todas as casas. Isso também muda o item 4 do ADR 0010 (pela proposta que virou o ADR, em [propostas/adr-acesso-frota.md](../propostas/adr-acesso-frota.md), o mordomo não
  passa pelo túnel) e entra na proposta de ADR da Q-164.
- **Q-160** Por onde o App AVX chega à Central fora de casa?
  *Sugestão:* por um "portão" no servidor da AVX: o celular entra com a conta da pessoa, o portão confere a mensalidade
  (DEC-032) e o papel (o morador com limites não tem acesso de fora, DEC-026) e repassa, pelo túnel, à Central daquela
  casa, sem guardar nada (DEC-042). O celular não entra no túnel da frota, que é só das Centrais e da equipe
  (ADR 0010). Também: **um endereço só do App AVX, com HTTPS, dentro e fora de casa**, porque o app instalável e o push
  valem por endereço (no iPhone, só com o app na tela inicial) e uma página com HTTPS não chama a Central sem HTTPS na
  rede da casa. *Sugestão:* cada Central com um nome próprio debaixo de um domínio da AVX e um certificado de verdade,
  que dentro de casa aponta para a Central e fora aponta para o portão; sem internet, o app abre pelo que ficou
  guardado no celular. Se for preciso um domínio novo ou mexer no DNS, isso vai ao Jean (hoje o servidor usa o
  endereço automático, DEC-054). Passar pelo túnel também muda o item 4 do ADR 0010 (entra na proposta da Q-164).
- **Q-161** Como os avisos chegam ao celular?
  *Sugestão:* pelas notificações do próprio navegador (o push do app web instalável, DEC-120): a Central manda o aviso
  ao servidor da AVX pelo túnel, e o servidor o entrega ao serviço da Apple ou do Google, só com o texto do aviso e sem
  guardar. O conteúdo vai cifrado pela própria Central até o navegador, e o servidor só repassa: nem a AVX nem a Apple
  ou o Google leem o texto; a chave do push (VAPID) fica no servidor, como credencial do n8n. Pelo WhatsApp, pela
  Evolution, onde o aviso fica guardado como conversa (DEC-040, DEC-043).
- **Q-162** Como o servidor sabe que a casa caiu (DEC-088)?
  *Sugestão:* cada Central manda um sinal pelo túnel a cada 5 minutos (junto com os sinais técnicos); sem sinal há
  mais de 10 minutos, o n8n trata a casa como sem conexão e responde pelo WhatsApp com a frase pronta. Quando a OpenAI
  não responde, o n8n usa a outra frase. Mais simples, sem sinal novo: perguntar ao Headscale se o nó da Central está
  ligado, ou tratar como queda a falha do n8n ao chamar a Central. A queda que avisa o `sac@` (DEC-131) continua sendo
  a de 24 horas; esta, de 10 minutos, só troca a resposta do WhatsApp.
- **Q-163** Onde o servidor guarda o projeto da casa e o resumo dos números?
  *Sugestão:* no banco `avx`, em tabelas novas (`projetos_casa`, ligada à casa vendida, e `numeros_resumo`, só o
  resumo de cada número de titular e morador, DEC-091), por um `sql/` novo, como o cadastro (ADR 0012). O projeto da
  casa entra em JSON, sem nenhum dado de pessoa; o gêmeo e a planta, que são grandes e revelam a casa, como arquivo
  guardado no servidor da AVX, ligado à mesma linha. O resumo de cada número é um HMAC com uma chave secreta guardada
  como credencial do n8n (um resumo simples de celular se desfaz testando todos os números). Tabela nova é mudança de
  banco: precisa de um plano aprovado, como o do cadastro (DEC-098, DEC-106), e de linha nova na Política. O projeto
  fica enquanto existir a casa vendida (DEC-017, DEC-038).
- **Q-164** Como o n8n fala com a Central de uma casa (para o WhatsApp, os avisos, as atualizações e o acesso de fora)?
  *Sugestão:* o servidor da AVX entra no túnel do Headscale como mais um nó, com a etiqueta `servidor`, e as regras do
  Headscale ficam assim: `servidor` → `central` só na porta da integração da AVX; `central` → `servidor` só na porta
  de entrada do n8n (para o projeto da casa, o resumo dos números, os sinais técnicos, o sinal de vida e os avisos);
  Central com Central, nunca. Isso muda as regras (ACL) do ADR 0010, que hoje deixam só os aparelhos da AVX falarem
  com as Centrais, e, se as Q-159 e Q-160 forem pelo túnel, também o item 4 (o que para sem túnel). Se for aceito,
  vira uma proposta de ADR só, junto com a do painel com HTTPS (DEC-130), para o orquestrador.
