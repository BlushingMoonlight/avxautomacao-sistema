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
  HS --- N8N
  N8N --> OAI
  N8N --> RS
  N8N --- AS
  N8N --> PUSH
  EVO --- WA
  EVO --- N8N
  C -- só a cidade --> TEMPO
```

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
- **Sem internet**, a casa funciona inteira; param só o mordomo, o acesso de fora e o acesso da AVX (DEC-015).

## No servidor da AVX

Tudo no projeto `avx` do Dokploy, na VPS da Hostinger, em São Paulo (DEC-053, ADR 0011), no endereço automático
(DEC-054).

| Peça | O que faz | Base |
| --- | --- | --- |
| **n8n** | Os workflows, nas faixas da DEC-057: 00 Sistema (o SQL, as falhas, a limpeza, o pedido do titular), 10 Site e venda (o formulário), 20 Mordomo, 30 Casa e frota, 40 Avisos, 50 Assinatura | DEC-056, DEC-057, DEC-118, DEC-119 |
| **Banco `avx`** | O cadastro de clientes e o que o servidor precisa guardar da frota (sem dado da casa) | DEC-098, DEC-118, ADR 0012 |
| **Evolution** | O WhatsApp do mordomo; guarda as conversas pelo prazo da DEC-061 | DEC-018, DEC-043, DEC-053 |
| **Headscale** | O túnel da frota: as Centrais e os aparelhos da equipe | DEC-023, ADR 0010 |
| **Painel da AVX** | A frota, os clientes, as casas vendidas, as atualizações ([frota.md](frota.md)) | DEC-010, DEC-029 |

## Fora

| Serviço | Para quê | O que recebe | Base |
| --- | --- | --- | --- |
| **OpenAI** | O mordomo entender, responder e transformar a voz em texto | O pedido com o contexto completo, o áudio, a foto na hora | DEC-009, DEC-020, DEC-035 |
| **Resend** | Os e-mails da AVX | Os e-mails | DEC-063, DEC-065 |
| **Asaas** | A cobrança | Os dados de quem paga | DEC-125 |
| **Notificações da Apple ou do Google** | Os avisos no celular | O aviso | DEC-040 |
| **WhatsApp** | O mordomo pelo WhatsApp | As mensagens | DEC-018 |
| **Previsão do tempo** | O tempo lá fora | Só a cidade | DEC-089 |

## Os caminhos

| Caminho | Por onde passa | Guarda fora da casa? | Base |
| --- | --- | --- | --- |
| **O App AVX dentro de casa** | Celular → Central, pela rede da casa | Não | DEC-015, DEC-120 |
| **O App AVX fora de casa** | Q-160 | Não, só na hora do uso | DEC-032, DEC-042 |
| **Um pedido ao mordomo** | Central → OpenAI, pelo caminho da Q-159 | Não (a OpenAI guarda pelo prazo dela, na Política) | DEC-009, DEC-035 |
| **O mordomo pelo WhatsApp** | WhatsApp → Evolution → n8n → Central (Q-164) → OpenAI, e a volta | A conversa, na Evolution | DEC-018, DEC-043 |
| **As frases prontas** (a casa caiu) | WhatsApp → Evolution → n8n, que confere o resumo do número e responde | O resumo de cada número | DEC-088, DEC-091; Q-162 |
| **Os avisos no celular** | Central → servidor da AVX → Apple ou Google (Q-161) | Não | DEC-040 |
| **A localização (chegar e sair)** | Celular → acesso de fora → Central | Não | DEC-045, DEC-060 |
| **Os sinais técnicos** | Central → túnel → painel | Sim, no servidor (nada da casa) | DEC-010 |
| **O projeto da casa** | Central → túnel → servidor (Q-163) | Sim, na AVX | DEC-017, DEC-113 |
| **As atualizações** | Servidor → túnel → Central, em ondas | Não | DEC-010, DEC-127 |
| **O suporte** | Painel → túnel → Central, sem registro | Não | DEC-029, DEC-041 |
| **O tempo lá fora** | Central → serviço de previsão, só a cidade | Não | DEC-089 |
| **O formulário do site** | Site → n8n (workflow 10) → Resend e banco `avx` | Sim, o cadastro | DEC-074, DEC-119 |
| **A cobrança** | n8n ↔ Asaas; o aviso de pagamento libera ou para o mordomo na nuvem e o acesso de fora | Sim, no Asaas e no banco `avx` | DEC-060, DEC-125 |

## O que o servidor nunca guarda

- **Nada da vida da casa:** quem está, o histórico, as cenas da família, a conversa pelo App AVX, as câmeras. Isso fica
  na Central (DEC-009, DEC-015, DEC-017).
- **Nenhuma senha nem chave da casa.** As chaves de fora (OpenAI, Resend, Asaas) ficam só como credenciais no n8n da
  AVX, nunca nas Centrais nem no GitHub.

## Questões abertas para o Jean

Também em [questoes-abertas.md](../questoes-abertas.md).

- **Q-159** O pedido ao mordomo vai da Central direto à OpenAI, ou passa pelo servidor da AVX?
  *Sugestão:* passa pelo n8n da AVX, pelo túnel: a chave da OpenAI fica só no servidor (nunca em cada Central), o
  servidor confere a mensalidade e o consentimento antes de mandar, e nada do pedido fica guardado no servidor (a
  execução não é salva). Sem internet, o mordomo para, como hoje (DEC-015).
- **Q-160** Por onde o App AVX chega à Central fora de casa?
  *Sugestão:* por um "portão" no servidor da AVX: o celular entra com a conta da pessoa, o portão confere a mensalidade
  (DEC-032) e o papel (o morador com limites não tem acesso de fora, DEC-026) e repassa, pelo túnel, à Central daquela
  casa, sem guardar nada (DEC-042). O celular não entra no túnel da frota, que é só das Centrais e da equipe
  (ADR 0010).
- **Q-161** Como os avisos chegam ao celular?
  *Sugestão:* pelas notificações do próprio navegador (o push do app web instalável, DEC-120): a Central manda o aviso
  ao servidor da AVX pelo túnel, e o servidor o entrega ao serviço da Apple ou do Google, só com o texto do aviso e sem
  guardar. Pelo WhatsApp, pela Evolution (DEC-040).
- **Q-162** Como o servidor sabe que a casa caiu (DEC-088)?
  *Sugestão:* cada Central manda um sinal pelo túnel a cada 5 minutos (junto com os sinais técnicos); sem sinal há
  mais de 10 minutos, o n8n trata a casa como sem conexão e responde pelo WhatsApp com a frase pronta. Quando a OpenAI
  não responde, o n8n usa a outra frase.
- **Q-163** Onde o servidor guarda o projeto da casa e o resumo dos números?
  *Sugestão:* no banco `avx`, em tabelas novas (`projetos_casa`, ligada à casa vendida, e `numeros_resumo`, só o
  resumo de cada número de titular e morador, DEC-091), por um `sql/` novo, como o cadastro (ADR 0012). O projeto da
  casa entra em JSON, sem nenhum dado de pessoa.
- **Q-164** Como o n8n fala com a Central de uma casa (para o WhatsApp, os avisos, as atualizações e o acesso de fora)?
  *Sugestão:* o servidor da AVX entra no túnel do Headscale como mais um nó, com a etiqueta `servidor`, e as regras do
  Headscale deixam o `servidor` falar só com a integração da AVX nas Centrais (uma porta só), nunca o contrário fora
  das respostas. Isso muda as regras (ACL) do ADR 0010, que hoje deixam só os aparelhos da AVX falarem com as Centrais:
  se for aceito, vira uma proposta de ADR para o orquestrador.
