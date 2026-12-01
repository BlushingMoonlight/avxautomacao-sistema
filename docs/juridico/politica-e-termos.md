# Política e Termos: o que precisa estar neles antes do primeiro cliente

A lista do que a Política de Privacidade e os Termos de Uso da AVX precisam dizer **antes do primeiro cliente do
produto** (DEC-015), juntada das decisões. Escrita em 01/12/2026, para o Jean (a parte jurídica é tarefa dele) e para a
sessão que escrever os textos no `avxautomacao`. Os textos de hoje (`privacidade.html` e `termos.html`, versão
2026-10-v1) cobrem só o site e o formulário; nada do produto está neles ainda.

Cada item diz a decisão de onde vem. Os marcados com **risco** são decisões do Jean com um risco registrado na DEC: o
texto precisa contar isso com clareza, e o Jean revê como tarefa jurídica.

## 1. Política de Privacidade

### Quem trata e para quê

| O que dizer | Base |
| --- | --- |
| A AVX é controladora do que ela trata (o suporte, a frota, o mordomo na nuvem, o cadastro); o que fica só na Central é do morador | DEC-012 |
| O encarregado de dados é o Jean; o canal é `privacidade@avxautomacao.com.br` | DEC-012 |
| Os dados sensíveis: voz, imagem e biometria; a biometria fica na fechadura e o produto só recebe "abriu" ou "não abriu" | DEC-012, DEC-014 |
| O produto percebe presença, não identifica pessoas; o texto pronto de aviso para hóspedes e funcionários, que também diz que a foto de uma câmera pedida pelo WhatsApp pode mostrá-los e fica guardada (**risco**: imagem de terceiros) | DEC-012, DEC-052 |
| Os consentimentos, um por finalidade, no primeiro uso: o mordomo na nuvem (OpenAI, com a voz, o contexto completo e as fotos das câmeras) e o WhatsApp; sem eles, o mordomo fica desligado para aquela pessoa | DEC-039 |

### O que sai da casa e para onde (a lista fechada do `fluxo/dados.md`, seção 9)

| O que dizer | Base |
| --- | --- |
| **Risco:** o pedido vai à OpenAI com o **contexto completo, inclusive nomes e histórico** | DEC-035 |
| A voz vira texto na OpenAI (só o áudio do pedido, sem nome), e por quanto tempo a OpenAI guarda o áudio | DEC-020 |
| **Risco:** a foto da câmera vai à OpenAI na hora em que o morador pergunta; pelo App AVX, não é guardada; **pelo WhatsApp, a imagem fica guardada na Evolution, para sempre** | DEC-035, DEC-052 |
| **Risco:** a **localização do celular** (chegar e sair) é usada nas regras e, pelo contexto completo, pode ir à OpenAI; qual consentimento a cobre é a Q-086 | DEC-035, DEC-045 |
| **Risco:** as conversas do mordomo pelo WhatsApp ficam na **Evolution da AVX, para sempre** (só o texto; o áudio é apagado depois de virar texto); o "entregar a casa" apaga as daquela casa | DEC-043, DEC-053 |
| O WhatsApp (Meta) recebe as mensagens; a Evolution não é oficial. As conversas e as fotos também ficam no WhatsApp e no celular de quem conversou, fora do alcance do "entregar a casa" | DEC-018, DEC-043, DEC-052 |
| **Risco:** quando um morador sai da casa ou retira o consentimento do WhatsApp, o que acontece com as conversas e as fotos dele na Evolution é a Q-088 (a LGPD dá a ele o direito de pedir que apague) | DEC-033, DEC-039, DEC-043 |
| Os avisos pela notificação do App AVX (serviço da Apple ou do Google) e pelo WhatsApp | DEC-040 |
| O acesso de fora passa o mesmo que o App AVX dentro de casa, só na hora do uso, sem guardar nada fora | DEC-042 |
| Os sinais técnicos da Central vão ao painel da AVX pelo túnel da frota (Headscale, no Dokploy da AVX) | DEC-010, DEC-023 |
| O projeto da casa (aparelhos, ambientes, cenas de entrega e o gêmeo) fica com a AVX, também depois do "entregar a casa" | DEC-017, DEC-038 |
| A transferência internacional (OpenAI, WhatsApp, Apple ou Google) | DEC-009, DEC-015 |
| Onde ficam os serviços da AVX: o n8n e a Evolution próprios, na Hostinger, no Brasil | DEC-053 |

### Por quanto tempo

| O que dizer | Base |
| --- | --- |
| **Risco:** o histórico da casa fica na Central **até o disco encher**, e aí a Central apaga sozinha o mais antigo; o titular pode apagar antes | DEC-037, DEC-047 |
| **Risco:** as conversas na Evolution ficam **para sempre** | DEC-043 |
| O cadastro de clientes: quem não comprou, até 2 anos depois do último contato; quem comprou, enquanto houver contrato e garantia, mais o prazo fiscal | DEC-031 |
| O "entregar a casa" apaga tudo da Central, inclusive as cenas de entrega, e as conversas daquela casa na Evolution | DEC-038, DEC-043 |

## 2. Termos de Uso

| O que dizer | Base |
| --- | --- |
| **Risco:** a AVX mantém um acesso à Central que **o cliente não pode cortar**; o suporte entra para consertar, sem comandar a casa nem falar com o mordomo | DEC-010, DEC-016, DEC-029 |
| **Risco:** entrar numa Central **não deixa registro**: o titular não fica sabendo quando a AVX entra | DEC-041 |
| A garantia ("5 anos de garantia com check-ups anuais inclusos") cobre os aparelhos do catálogo, a mão de obra da instalação, as atualizações testadas e um check-up por ano; o que fica fora | DEC-011 |
| Os aparelhos do cliente que não são do catálogo entram **sem garantia** da AVX | DEC-049 |
| Se o SSD morrer, a casa volta como foi entregue; o que a família criou depois e o histórico se perdem | DEC-017 |
| **Risco:** quando o disco enche, a Central apaga sozinha o histórico mais antigo | DEC-047 |
| As automações da instalação rodam desde a entrega, e o titular desliga as que não quiser; os sensores de segurança disparam a sirene e avisam todos os adultos, sem poder desligar o aviso | DEC-046, DEC-051 |
| O mordomo pelo WhatsApp usa um canal não oficial, que pode ser bloqueado | DEC-018 |
| Os papéis (titular, morador, morador com limites), quem tira moradores e quem passa a titularidade | DEC-024, DEC-033 |
| O "entregar a casa": reset total, a pedido do titular | DEC-029, DEC-038 |
| A mensalidade (o mordomo na nuvem e o acesso de fora), paga pelo titular | DEC-011, DEC-032 |

## 3. Antes, só do site

**Urgente:** a Política publicada (versão 2026-10-v1) não bate com o que acontece hoje: desde o `sql/083` do RXSync,
o contato do formulário fica na Central RXSync, com os dados, por 90 dias, e não vai ao Telegram (Q-085, e a seção 1
do [plano](../planos/projeto-proprio.md)).


A troca do formulário para o n8n da AVX (DEC-053, [plano](../planos/projeto-proprio.md)) muda a Política do site
antes do produto: sai a RXSync como quem recebe o formulário. Esse texto vai no PR 2 do plano, no `avxautomacao`.
