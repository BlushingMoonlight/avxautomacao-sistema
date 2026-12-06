# O mordomo de ponta a ponta: a pesquisa e os PRs

O plano da linha 17 do [projeto inteiro](projeto-inteiro.md): o mordomo de verdade, da Central à OpenAI e do WhatsApp à
Central, com a pesquisa técnica que o sustenta (ADR 0004: pesquisa antes do código). Para o Jean e para as sessões
do Claude. O fluxo é o de [`mordomo.md`](../fluxo/mordomo.md), e o que sai da casa é só o da lista fechada de
[`dados.md`](../fluxo/dados.md), seção 9 (DEC-015). As escolhas abaixo são a DEC-215.

Pesquisa feita em 06/12/2026; as fontes estão no fim, com a data de acesso.

## 1. O que a pesquisa achou

| Assunto | O que vale hoje | Fonte |
| --- | --- | --- |
| A API da conversa | A Responses API (`POST /v1/responses`), com as ferramentas no formato `function`, estritas (todo campo obrigatório, o que falta vai como `null`); a ferramenta volta como `function_call` e o resultado vai de volta como `function_call_output` | [1] |
| Nada guardado na OpenAI | Com `store: false`, a resposta não fica guardada; o histórico vai inteiro a cada pedido. Os dados da API não treinam modelos; os registros de abuso ficam até 30 dias. O "sem retenção" (ZDR) é só com aprovação do time de vendas | [2], [3] |
| Onde ficam os dados | A OpenAI oferece 10 regiões (EUA, Europa e outras); o **Brasil não está** entre elas, e a região se escolhe ao criar o projeto, com elegibilidade pelo time de vendas | [4] |
| O modelo | A família atual aceita texto, imagem e ferramentas; o mais barato é o `gpt-6-luna` (US$ 0,10 por milhão de tokens de entrada e US$ 0,50 de saída); não há avaliação oficial em português | [5], [6] |
| A voz em texto | `POST /v1/audio/transcriptions` com o `gpt-transcribe` (os anteriores desligam em 26/02/2027), o idioma em `languages: ["pt"]`, até 25 MB, e aceita webm, mp4, m4a e ogg | [7] |
| A foto | A imagem vai como `input_image`, num endereço `data:` em base64, com `detail` (`low` basta para "tem alguém na porta?") | [8] |
| A chave de cada casa | A API de administração cria e apaga a conta de serviço de um projeto; a chave volta **uma vez só**, na criação. Os limites por modelo do projeto mudam pela API; o teto de gasto liga-se só no painel; o uso sai separado por chave | [9], [10], [11], [12] |
| A voz no celular | O Safari grava desde o iOS 14.3 (MP4 com AAC) e, desde o 18.4, também WebM com Opus; o formato se escolhe com `isTypeSupported`; o microfone só funciona em HTTPS; no app instalado no iPhone, a permissão tende a ser pedida de novo | [13], [14], [15], [16] |
| A foto da câmera | No Home Assistant, `camera.async_get_image(hass, entity_id)` devolve a imagem e o tipo | [17] |
| O WhatsApp | A Evolution (v2.3.8) avisa a mensagem recebida (`MESSAGES_UPSERT`), entrega o áudio em base64 no próprio aviso (`base64: true` no webhook; o `getBase64FromMediaMessage` procura a mensagem no banco e não serve sem gravar, DEC-220), manda texto (`sendText`) e imagem (`sendMedia`); por padrão guarda as mensagens no banco dela, o que se desliga (DEC-220), e não há rota para apagar uma conversa inteira | [18] |
| A segurança | Injeção de instrução e agência excessiva (OWASP 2025): ferramentas mínimas, a permissão decidida pelo sistema e nunca pelo modelo, o sim humano no que é sensível e o conteúdo de terceiros marcado como dado | [19], [20], [21] |

O agente de conversa do próprio Home Assistant [22] foi olhado e **não** é o caminho: ele não sabe a lista fechada do
que sai da casa, nem os papéis, os consentimentos e o "um morador" (DEC-166, DEC-176).

## 2. As escolhas (DEC-215)

1. **A Central fala com a OpenAI pela Responses API, com `store: false`**: nada fica guardado lá além dos registros de
   abuso de até 30 dias, que a Política diz. O histórico vai a cada pedido, e só as últimas 20 falas da própria pessoa
   (DEC-035, DEC-173).
2. **O modelo é um ajuste da Central**, começando pelo `gpt-6-luna`; trocar o modelo não muda código.
3. **A voz** é gravada no celular no formato que ele sabe (MP4 no iPhone, WebM no Android), com até 60 segundos, vai à
   Central e de lá ao `gpt-transcribe`, em português; a Central não guarda o áudio (DEC-020).
4. **A foto** sai da câmera pelo Home Assistant, vai à OpenAI só quando a pessoa pede, com `detail: low`, e volta ao App
   AVX só na resposta; a Central não guarda (DEC-035, DEC-070).
5. **A segurança** segue a OWASP: o mordomo só recebe as ferramentas do papel e do canal de quem pede; quem confere a
   permissão é a Central, como num toque; a pergunta do sim (porta, alarme, nome, cena nova) é escrita pela Central, e
   não pelo modelo; o contexto vai marcado como dado.
6. **A região dos dados** continua nos EUA, como o consentimento já diz: o Brasil não é uma opção.
7. **A chave de cada casa** segue a DEC-146: o n8n cria a conta de serviço e manda a chave à Central pelo túnel; a chave
   aparece uma vez só, então nunca passa por log. O teto de gasto do projeto é ligado pelo Jean, no painel da OpenAI.
8. **O WhatsApp** passa pela Evolution da AVX e pelo n8n; o áudio vem em base64, e a Evolution não grava a
   conversa (DEC-220): o texto fica só na Central (DEC-216). O workflow que apaga no banco da Evolution fica como rede
   de segurança, para o que tenha sido gravado antes.

## 3. Os PRs, em ordem de Merge

| # | PR | O que faz | Pode testar sem o Headscale? |
| --- | --- | --- | --- |
| 1 | As regras sem resposta (DEC-214) | As sugestões que ficaram do #91 | Não precisa de teste |
| 2 | Este plano (DEC-215) | A pesquisa e as escolhas | — |
| 3 | A conversa por texto (DEC-216) | A Central entende o pedido escrito, age pelas mesmas travas do App AVX, guarda a conversa e "A casa agiu" e desfaz | Não: no teste do Dokploy, o App AVX chega à integração só pelo portão e pelo túnel |
| 4 | A voz e a foto (DEC-217) | O App AVX grava a voz até 60 segundos, a Central transcreve; a foto de uma câmera pela conversa e por Segurança, sem guardar e sem reconhecer ninguém | Não, pelo mesmo motivo |
| 5 | A chave de cada casa (DEC-218) | A Central recebe a chave pelo caminho do servidor e guarda no `.storage`; o workflow do n8n que cria e apaga a chave entra quando o n8n estiver no túnel | Não: a chave chega pelo túnel |
| 6 | O WhatsApp na Central (DEC-219) | A Central atende a mensagem que o n8n repassa: o número conhecido, os dois consentimentos, o sim por texto e a foto na conversa; os workflows do n8n entram quando o n8n estiver no túnel | Não: precisa do túnel e da Evolution |

## 4. O que fica para quando o n8n estiver no túnel

A Central já recebe a chave (DEC-218) e já atende o WhatsApp (DEC-219). O que falta é do n8n, que ainda não está no
túnel ([`servidor/LEIA-ME.md`](../../servidor/LEIA-ME.md)), e entra num PR depois que o Headscale estiver montado:

- o workflow da faixa 20 que cria a conta de serviço de cada Central (`central-AVX-1234`) e manda a chave, e a apaga
  quando a mensalidade para, a casa é entregue ou a Central é roubada (DEC-146);
- o workflow que recebe da Evolution (`MESSAGES_UPSERT`), pega o áudio em base64, repassa à Central e responde com
  `sendText` ou `sendMedia`; as frases prontas da casa que caiu, pelo resumo de cada número (DEC-088, DEC-091);
- o workflow que apaga no banco da Evolution o que tenha sido gravado antes da DEC-220, só como rede de segurança.

## Fontes

Todas acessadas em 06/12/2026.

1. OpenAI, Function calling: <https://developers.openai.com/api/docs/guides/function-calling>
2. OpenAI, Your data: <https://developers.openai.com/api/docs/guides/your-data>
3. OpenAI, Conversation state: <https://developers.openai.com/api/docs/guides/conversation-state>
4. OpenAI, Data residency: <https://developers.openai.com/api/docs/guides/data-residency>
5. OpenAI, Models: <https://developers.openai.com/api/docs/models>
6. OpenAI, gpt-6-luna: <https://developers.openai.com/api/docs/models/gpt-6-luna>
7. OpenAI, Speech to text: <https://developers.openai.com/api/docs/guides/speech-to-text>
8. OpenAI, Images and vision: <https://developers.openai.com/api/docs/guides/images-vision>
9. OpenAI, Service accounts (API de administração): <https://developers.openai.com/api/reference/resources/organization/subresources/projects/subresources/service_accounts>
10. OpenAI, API keys: <https://developers.openai.com/api/docs/guides/api-keys>
11. OpenAI, Rate limits do projeto: <https://developers.openai.com/api/reference/resources/organization/subresources/projects/subresources/rate_limits>
12. OpenAI, Spend limits e Usage: <https://developers.openai.com/api/docs/guides/spend-limits> e <https://developers.openai.com/api/reference/resources/organization/subresources/usage>
13. WebKit, MediaRecorder API (23/11/2020): <https://webkit.org/blog/11353/mediarecorder-api/>
14. WebKit, Safari 18.4 (31/03/2025): <https://webkit.org/blog/16574/webkit-features-in-safari-18-4/>
15. MDN, MediaRecorder.isTypeSupported e getUserMedia: <https://developer.mozilla.org/en-US/docs/Web/API/MediaRecorder/isTypeSupported_static> e <https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia>
16. WebKit, bug 215884 (a permissão do microfone no app instalado): <https://bugs.webkit.org/show_bug.cgi?id=215884>
17. Home Assistant, a câmera: <https://github.com/home-assistant/core/blob/dev/homeassistant/components/camera/__init__.py>
18. Evolution API, o código (v2.3.8): <https://github.com/EvolutionAPI/evolution-api>
19. OWASP, LLM01:2025 Prompt Injection: <https://genai.owasp.org/llmrisk/llm01-prompt-injection/>
20. OWASP, LLM06:2025 Excessive Agency: <https://genai.owasp.org/llmrisk/llm062025-excessive-agency/>
21. OpenAI, Guardrails and approvals: <https://developers.openai.com/api/docs/guides/agents/guardrails-approvals>
22. Home Assistant, Conversation entity: <https://contributors.home-assistant.io/core/entities/conversation/>

## Questões abertas para o Jean

Nenhuma. A Q-213 virou a DEC-220: a Evolution não grava as conversas.

O que o Jean faz à mão (o projeto do mordomo e o teto de gasto no painel da OpenAI) vem com o workflow da chave (seção 4). Nenhuma parte do mordomo se testa antes do Headscale: no teste do Dokploy, o App AVX só chega à integração pelo portão e pelo túnel ([`teste-no-dokploy.md`](../../central/teste-no-dokploy.md), seção 3).
