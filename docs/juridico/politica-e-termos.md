# Política e Termos: o que precisa estar neles antes do primeiro cliente

A lista do que a Política de Privacidade e os Termos de Uso da AVX precisam dizer **antes do primeiro cliente do
produto** (DEC-015), juntada das decisões. Escrita em 01/12/2026, para o Jean (a parte jurídica é tarefa dele) e para a
sessão que escrever os textos no `avxautomacao`. Os textos de hoje (`privacidade.html` e `termos.html`, versão
2026-10-v1) cobrem só o site e o formulário; nada do produto está neles ainda.

**Os rascunhos dos textos do produto** (03/12/2026, PR 22 do [plano do projeto inteiro](../planos/projeto-inteiro.md))
estão em [politica-de-privacidade-produto.md](politica-de-privacidade-produto.md) e
[termos-de-uso-produto.md](termos-de-uso-produto.md), com cada ponto de revisão jurídica marcado. Eles cobrem toda
esta lista. As decisões de negócio que eles pediam foram tomadas em 03/12/2026 (DEC-164), e as Q-179 a Q-181 viraram
as DEC-166 a DEC-168; os textos esperam a revisão jurídica do Jean antes de ir ao site.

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
| **Risco:** o pedido vai à OpenAI com o **contexto completo, inclusive nomes e histórico** e a lista do que a pessoa contou de si ao mordomo (`lembranca`), que fica na Central e ela vê, corrige e apaga; só de quem deu o consentimento do mordomo: quem não deu, a criança e os hóspedes ficam fora | DEC-035, DEC-087, DEC-166 |
| A voz vira texto na OpenAI (só o áudio do pedido, sem nome), e por quanto tempo a OpenAI guarda o áudio | DEC-020 |
| **Risco:** a foto da câmera vai à OpenAI na hora em que o morador pergunta; pelo App AVX, não é guardada; pelo WhatsApp, fica no celular de quem pediu (e com o WhatsApp, pelas regras da Meta), porque a Evolution não grava | DEC-035, DEC-052, DEC-220 |
| **Risco:** a **localização do celular** (chegar e sair) é usada nas regras e, pelo contexto completo, pode ir à OpenAI; tem consentimento próprio de cada pessoa cujo celular a regra usa; sem ele, a regra ignora o celular dela | DEC-035, DEC-045, DEC-059, DEC-064 |
| A Evolution da AVX **não grava** as conversas do mordomo pelo WhatsApp, nem o texto, nem o áudio, nem a lista de contatos: só entrega (guarda só a ligação do próprio número com o WhatsApp). O texto fica na Central, como o do App AVX; um workflow apaga o que tenha ficado de antes, como rede de segurança | DEC-053, DEC-216, DEC-220 |
| O WhatsApp (Meta) recebe as mensagens; a Evolution não é oficial. As conversas e as fotos também ficam no WhatsApp e no celular de quem conversou, fora do alcance do "entregar a casa" | DEC-018, DEC-043, DEC-052 |
| Quando um morador sai da casa ou retira o consentimento do WhatsApp, o mordomo para de atender por lá; nada dele fica na Evolution, e o que está no WhatsApp do próprio celular fica com ele | DEC-033, DEC-039, DEC-061, DEC-220 |
| Os avisos pela notificação do App AVX (serviço da Apple ou do Google) e pelo WhatsApp, com o horário de silêncio; e as frases prontas pelo WhatsApp, mandadas pelo n8n e pela Evolution da AVX quando a casa está sem internet ou a OpenAI fora do ar | DEC-040, DEC-083, DEC-088 |
| O acesso de fora passa o mesmo que o App AVX dentro de casa, só na hora do uso, sem guardar nada fora | DEC-042 |
| Os sinais técnicos da Central vão ao painel da AVX pelo túnel da frota (Headscale, no Dokploy da AVX) | DEC-010, DEC-023 |
| O projeto da casa (aparelhos, ambientes, cenas de entrega e o gêmeo) fica com a AVX, também depois do "entregar a casa" | DEC-017, DEC-038 |
| A transferência internacional (OpenAI, WhatsApp, Apple ou Google) | DEC-009, DEC-015 |
| Os e-mails `@avxautomacao.com.br` (envio e recebimento, como o `sac@` e o `privacidade@`) passam pelo Resend, no domínio da AVX: saem pela região São Paulo, e os dados ficam nos Estados Unidos (transferência internacional); quem lê os recebidos é o Jean, no painel do Resend (feito na Política 2026-12-v2) | DEC-063, DEC-065 |
| A cobrança (o sinal, o restante e a mensalidade) passa pelo **Asaas**, numa conta só da AVX: o nome, o CPF ou CNPJ, o e-mail e os dados que o Asaas pede para cada meio de pagamento (no cartão, também o telefone, o CEP e o número do endereço); o Asaas avisa o n8n da AVX quando o pagamento entra | DEC-125 |
| Onde ficam os serviços da AVX: o n8n e a Evolution próprios, na Hostinger, no Brasil | DEC-053 |
| O n8n da AVX guarda só um resumo de cada número de titular e morador (não o número nem o nome), para as frases prontas pelo WhatsApp | DEC-091 |
| O tempo lá fora: a cidade da casa (nunca o endereço) vai a um serviço de previsão grátis e sem conta; o nome do serviço, o país e o que ele guarda entram quando ele for escolhido, na construção do mordomo | DEC-089 |
| O convite chega pelo compartilhar do celular de quem convida; a AVX não manda nada ao convidado | DEC-092 |

### Por quanto tempo

| O que dizer | Base |
| --- | --- |
| **Risco:** o histórico da casa fica na Central **até o disco encher**, e aí a Central apaga sozinha o mais antigo; o titular pode apagar antes | DEC-037, DEC-047 |
| As conversas não ficam na Evolution, que só entrega | DEC-220 |
| A lista do que a pessoa contou ao mordomo (`lembranca`) fica na Central até ela apagar, até ela sair da casa ou até o "entregar a casa" | DEC-038, DEC-087, DEC-090 |
| O cadastro de clientes: quem não comprou, até 2 anos depois do último contato; quem comprou, enquanto houver contrato e garantia, mais o prazo fiscal, de 5 anos depois do fim da garantia (DEC-108; **tarefa jurídica do Jean** confirmar). O PDF da proposta e o contrato ficam num volume do projeto `avx`, pelos mesmos prazos (DEC-109). Ele fica num banco do projeto `avx` (Hostinger, Brasil), e a Política do site muda no mesmo par de PRs que liga a gravação ([plano](../planos/cadastro-clientes.md), seção 5) | DEC-031, DEC-098, DEC-108, DEC-109 |
| O endereço da obra entra no cadastro depois do aceite da proposta, ou antes, só para a visita técnica (sem venda, sai pelo prazo de quem não comprou); o instalador o lê só até a entrega | DEC-099, DEC-105 |
| O "entregar a casa" apaga tudo da Central, inclusive as cenas de entrega, e confere que nada daquela casa ficou na Evolution | DEC-038, DEC-220 |
| Os e-mails enviados e recebidos no Resend ficam 30 dias (o prazo do plano, conferido em 01/12/2026) e quem os lê é o Jean (feito na Política 2026-12-v2) | DEC-065 |

## 2. Termos de Uso

| O que dizer | Base |
| --- | --- |
| **Risco:** a AVX mantém um acesso à Central que **o cliente não pode cortar**; o suporte entra para consertar, sem comandar a casa nem falar com o mordomo | DEC-010, DEC-016, DEC-029 |
| **Risco:** entrar numa Central **não deixa registro**: o titular não fica sabendo quando a AVX entra | DEC-041 |
| A garantia ("5 anos de garantia com check-ups anuais inclusos") cobre os aparelhos do catálogo, a mão de obra da instalação, as atualizações testadas e um check-up por ano; o que fica fora. Ela começa na data do termo de entrega, assinado pelo gov.br | DEC-011, DEC-112 |
| Os aparelhos do cliente que não são do catálogo entram **sem garantia** da AVX | DEC-049 |
| Se o SSD morrer, a casa volta como foi entregue; o que a família criou depois e o histórico se perdem | DEC-017 |
| **Risco:** quando o disco enche, a Central apaga sozinha o histórico mais antigo | DEC-047 |
| As automações da instalação rodam desde a entrega, e o titular desliga as que não quiser; os sensores de segurança disparam a sirene e avisam todos os adultos, sem poder desligar o aviso | DEC-046, DEC-051 |
| **Risco:** o titular **pode desligar a sirene** dos sensores de segurança; desligada, ninguém ouve o alerta dentro de casa numa emergência, e o aviso no celular depende de internet | DEC-062 |
| **Risco:** ninguém testa os sensores de segurança, a sirene nem o aviso, nem o instalador na entrega nem a casa sozinha depois; a sirene ou o aviso podem não funcionar no dia em que precisar, sem ninguém saber; o App AVX lembra o titular, todo mês, de testar | DEC-073, DEC-075, DEC-168 |
| A regra de chegar e sair só funciona com a mensalidade (usa o acesso de fora) | DEC-060 |
| O mordomo pelo WhatsApp usa um canal não oficial, que pode ser bloqueado | DEC-018 |
| Os papéis (titular, morador, morador com limites), quem tira moradores e quem passa a titularidade | DEC-024, DEC-033 |
| O "entregar a casa": reset total, a pedido do titular | DEC-029, DEC-038 |
| A mensalidade (o mordomo na nuvem e o acesso de fora), paga pelo titular | DEC-011, DEC-032 |

## 3. Antes, só do site

A Política do site foi corrigida na versão **2026-12-v1** (DEC-058), quando o contato do formulário ia ao sistema da
RXSync. A troca do formulário para o n8n da AVX (DEC-053, [plano](../planos/projeto-proprio.md)) mudou a Política de
novo na versão **2026-12-v3** (avxautomacao#9): sai a RXSync, entra o n8n da AVX e o e-mail ao `sac@` (DEC-055), enviado
pelo domínio da AVX no **Resend** (DEC-063). Os avisos antigos da AVX saíram da Central RXSync em 01/12/2026
(DEC-079), e a Política **2026-12-v4** (avxautomacao, 02/12/2026) diz que eles já foram apagados. A **2026-12-v5** diz que o
contato do formulário fica no cadastro de clientes da AVX, pelos prazos da DEC-031 e da DEC-108 (DEC-119).
A **2026-12-v6** (avxautomacao, o par do PR da DEC-192) diz que o contato é guardado primeiro e o e-mail sai depois,
que o site guarda de onde a pessoa veio (a página e a campanha), a caixa do aceite "por mensagem no celular" e o texto
da seção 11.3 do plano da Maria (a assistente virtual, que é uma IA, os fornecedores dela e o "pare"), sem a palavra
WhatsApp. A **2026-12-v7** (avxautomacao, 05/12/2026) diz por quanto tempo a Maria guarda a cópia do contato que
recebe da AVX: até 6 meses depois da última conversa com ela ou do último contato pelo site, e então tudo sai de uma vez
(a limpeza da missão permanente e o prazo do CRM dela, as decisões 260 e 181 do `marialuisa-sistema`; as cópias de segurança guardam o apagado até serem substituídas). Tem de estar no
ar antes de ligar o aviso à Maria (DEC-192). O parágrafo da prospecção pelo número publicado no Google Maps (pedido numa
decisão do `marialuisa-sistema`) ainda não entrou: espera a revisão jurídica do Jean dos testes de legítimo interesse.

A Política do site vale só para o site; o que o produto trata (o mordomo, o tempo lá fora, o resumo dos números) entra
na Política do produto, antes do primeiro cliente, pela lista acima.

**Achado de 01/12/2026 (DEC-063):** até esse dia, o domínio não tinha MX, e o `sac@` e o `privacidade@`, publicados no
site e na Política, não recebiam e-mail; agora recebem no Resend. A Política **2026-12-v2** diz que os e-mails saem pela
região São Paulo, que os dados ficam nos Estados Unidos por 30 dias e que quem lê os recebidos é o encarregado, no
painel do Resend (DEC-065).
