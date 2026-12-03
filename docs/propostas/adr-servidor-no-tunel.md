# Proposta de ADR: o servidor da AVX no túnel, o portão do App AVX e o painel com HTTPS

> **Virou o ADR 0013 do `saas-standards`** (03/12/2026): "AVX: o servidor no túnel, o portão do App AVX e o painel com
> HTTPS", que troca os itens 3, 4 e 5 do ADR 0010. Os documentos citam o ADR 0013; este arquivo fica como o registro
> da proposta.

Proposta da sessão da AVX para o orquestrador transformar em ADR no `saas-standards`, depois do Merge. Junta as
respostas do Jean de 03/12/2026 que mudam o **ADR 0010** (o acesso da AVX às Centrais pelo Headscale): a DEC-130 (o
painel), a DEC-133 (as atualizações), a DEC-136 (o mordomo), a DEC-137 (o portão), a DEC-139 (a casa caiu) e a DEC-141
(o servidor no túnel). Até o ADR sair, nada disto é montado.

- **Status:** aceito, como o ADR 0013
- **Data:** 2026-12-03

## Contexto

O ADR 0010 deixa só "os aparelhos da AVX" falarem com as Centrais, e o Jean operando pelo iPad com o app do Tailscale.
Desde então, o fluxograma da AVX desenhou o que precisa ir e voltar entre o servidor da AVX (o n8n, no projeto `avx` do
Dokploy) e cada Central: o mordomo pelo WhatsApp, os avisos, o projeto da casa, o resumo dos números, os sinais
técnicos, as atualizações, o suporte e o App AVX fora de casa
([arquitetura.md](../fluxo/arquitetura.md)). E o Jean decidiu:

- o painel da AVX tem um **endereço normal, com HTTPS**, e não fica só no túnel; cada pessoa entra com o e-mail da AVX e
  a verificação em duas etapas, e os papéis ficam dentro do painel; o suporte e o administrador chegam às Centrais
  **pelo servidor** (DEC-130);
- o App AVX tem **um endereço só**, `app.avxautomacao.com.br`; fora de casa, ele passa pelo servidor, que repassa pelo
  túnel; cada Central tem um nome feito do código dela, com um certificado só para todas, e nenhuma porta aberta em
  roteador (DEC-137);
- o pedido ao mordomo vai **da Central direto à OpenAI**, sem passar pelo servidor (DEC-136);
- a atualização vai **para todas as Centrais de uma vez**, sem ondas (DEC-133);
- o servidor sabe se a casa caiu **perguntando ao Headscale** (DEC-139).

## Decisão

1. **O servidor da AVX entra no túnel** como mais um nó, com a etiqueta **`servidor`** e a chave própria (DEC-141).
2. **As regras (ACL)** ficam assim:
   - `servidor` → `central`: só na porta da integração da AVX na Central;
   - `central` → `servidor`: só na porta de entrada do n8n;
   - `central` → `central`: nunca;
   - nenhum outro nó do túnel além das Centrais e do servidor;
   - as etiquetas têm dono (`tagOwners`): só o administrador do Headscale põe `central` ou `servidor` num nó.
   Tudo o que o servidor faz numa Central passa pela porta da integração da AVX: o App AVX fora de casa, os avisos, o
   WhatsApp, as atualizações e o suporte (que entra pela integração, sem porta de acesso direto ao sistema). Se o suporte
   precisar de outra porta, ela entra no ADR com o nome e o motivo.
   Isso **troca o item 3** do ADR 0010 ("só os aparelhos da AVX falam com as Centrais"): quem fala com as Centrais é o
   servidor, e a equipe chega a elas pelo painel.
3. **O painel da AVX** fica num endereço com HTTPS (`painel.avxautomacao.com.br`), fora do túnel, com o e-mail da AVX e a
   verificação em duas etapas. Os papéis (venda, suporte, administrador) ficam dentro do painel: a venda não chega às
   casas; o suporte e o administrador chegam às Centrais **pelo servidor**, que repassa pelo túnel. **Troca o item 5**
   (o Jean não precisa mais do app do Tailscale no iPad). Continua o item 6: entrar numa Central não deixa registro.
4. **O portão do App AVX** (`app.avxautomacao.com.br`) fica no servidor: o login diz qual é a casa; fora de casa, o portão
   confere a mensalidade e o papel e repassa pelo túnel à Central daquela casa, sem guardar nada. O celular **não**
   entra no túnel.
5. **Os nomes das Centrais** ficam debaixo de `casa.avxautomacao.com.br`, feitos do código de cada uma, nunca do nome do
   cliente (os certificados ficam num registro público), com um certificado só para todas, renovado pelo servidor.
6. **O que para sem o túnel** (o **item 4**, que passa a dizer): o suporte, os sinais técnicos no painel, as atualizações, o
   acesso de fora, os avisos no celular e pelo WhatsApp, e o mordomo pelo WhatsApp. **A casa continua funcionando**, e o
   mordomo pelo App AVX também, porque vai direto à OpenAI (DEC-136).
7. **A casa caiu:** o servidor pergunta ao Headscale se o nó da Central está ligado e quando foi visto por último, com a
   chave da API do Headscale só como credencial do n8n; sem sinal novo das Centrais (DEC-139).
8. No **Contexto** do ADR 0010, "as atualizações em ondas" passa a "as atualizações" (DEC-133).

## Consequências

- + Um só caminho entre a casa e o servidor, com as regras mais fechadas que hoje: cada Central só fala com uma porta do
  servidor, e o servidor só com uma porta de cada Central.
- + A equipe não instala nada no aparelho; tirar alguém da equipe é tirar o papel no painel.
- − O servidor passa a ser o caminho do acesso de fora, dos avisos e do WhatsApp de todas as casas: se a VPS ou o
  Headscale caírem, isso para em todas (a casa e o mordomo pelo App AVX, não).
- − O painel com endereço público fica exposto na internet: a verificação em duas etapas e os papéis passam a ser a
  defesa principal, e a chave da API do Headscale e a do DNS ficam só no servidor.
- − Cada Central guarda chaves que quem a tem na mão consegue ler (a do mordomo, só daquela casa; a do resumo dos
  números, DEC-147; o certificado): por isso cada uma é revogável pelo servidor, sem depender da Central.
- − O mesmo certificado em todas as Centrais: quem abrir uma Central pode usá-lo para se passar por outra dentro da rede
  de outra casa; por isso ele só vale debaixo de `casa.avxautomacao.com.br`, é renovado de pouco em pouco tempo e, se
  uma Central for aberta, é revogado e um novo vai a todas. A outra saída é um certificado por Central.
- O que muda no tratamento de dados (o portão, o push repassado, o projeto da casa no banco `avx`) entra na Política
  antes do primeiro cliente (o item 7 continua).
