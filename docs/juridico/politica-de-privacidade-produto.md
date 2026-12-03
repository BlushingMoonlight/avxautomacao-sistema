# Política de Privacidade do produto AVX (rascunho para a revisão jurídica do Jean)

O rascunho da Política de Privacidade do **produto** AVX: a Central, o App AVX, o mordomo, o acesso da AVX às Centrais,
o painel da equipe, a cobrança pelo Asaas, o projeto da casa e o resumo dos números. Foi escrito em 03/12/2026 a partir
da [lista jurídica](politica-e-termos.md), do fluxograma (`docs/fluxo/`) e dos ADRs 0010 e 0013 do `saas-standards`.
É o PR 22 do [plano do projeto inteiro](../planos/projeto-inteiro.md), como rascunho.

**Para quem:** o Jean, que revisa este texto como tarefa jurídica dele (DEC-016) antes do primeiro cliente. Depois da revisão, o texto vai ao site (`avxautomacao`) como página própria, com versão e
data, ao lado da [Política do site](https://avxautomacao.com.br/privacidade.html), que continua valendo só para o site e o
formulário. Os Termos de Uso estão em [termos-de-uso-produto.md](termos-de-uso-produto.md).

## Como ler este rascunho

- O texto que o cliente vai ler está nas seções numeradas. Entre colchetes, `[Base: …]`, vem a decisão ou o ADR de
  onde a cláusula sai; os colchetes saem na versão publicada.
- Três marcas, que também saem na versão publicada:

> [!WARNING]
> **Risco registrado:** uma decisão do Jean com um risco escrito na DEC. O texto conta o risco com clareza; o Jean
> confere se a forma basta.

> [!IMPORTANT]
> **Decisão do Jean:** um ponto que o fluxograma ainda não decidiu. Vem com a sugestão desta sessão.

> [!NOTE]
> **Revisão jurídica:** um ponto decidido em que a forma ou a base legal precisam da leitura do Jean como advogado.

- O plano do projeto da casa foi aprovado pelo Jean em 03/12/2026 com todas as sugestões; o registro dele como DEC fica
  para a sessão principal. Onde ele entra, a base é "plano do projeto da casa, aprovado em 03/12/2026".

---

## 1. Quem somos e o que esta Política cobre

Esta Política explica como a AVX trata os dados pessoais de quem usa a casa automatizada que ela instalou: o titular, os
moradores, as crianças da casa, os hóspedes e os funcionários. Ela cobre a Central (o computador da casa), o App AVX, o
mordomo, os avisos, o atendimento pelo WhatsApp, o acesso da AVX às Centrais, a cobrança e o projeto da casa. O site e o
formulário de contato têm a [Política do site](https://avxautomacao.com.br/privacidade.html).

> [!IMPORTANT]
> **Decisão do Jean:** a razão social, o CNPJ e o endereço da AVX que aparecem aqui. **Sugestão:** os mesmos do
> contrato, preenchidos na publicação.

## 2. Quem decide sobre os dados

- **A AVX é a controladora** do que ela mesma trata: o cadastro, a cobrança, o suporte, os sinais técnicos da Central, o
  projeto da casa, o resumo dos números, os avisos repassados e o mordomo na nuvem. `[Base: DEC-012]`
- **O que fica só na Central é da casa:** o histórico, as cenas, as regras, as pessoas e o que cada uma contou ao
  mordomo ficam no computador da própria casa, e a AVX não os lê. `[Base: DEC-012, DEC-009, DEC-017]`

> [!NOTE]
> **Revisão jurídica:** o "é da casa" do segundo item. A LGPD não se aplica ao tratamento feito por pessoa natural para
> fins exclusivamente particulares e não econômicos (art. 4º, I). A dúvida é se a AVX, que instala, atualiza e entra na Central para o
> suporte (seção 9), deixa de ser só fornecedora e vira operadora ou controladora conjunta desses dados. **Sugestão:**
> dizer que a AVX não acessa o conteúdo da Central, que a entrada do suporte é para consertar, e tratar a AVX como
> operadora nesse momento.

## 3. O encarregado de dados

O encarregado é o Jean, pelo `privacidade@avxautomacao.com.br`. `[Base: DEC-012]`

## 4. Onde ficam os dados

```mermaid
flowchart LR
  subgraph Casa[Na casa]
    C[Central<br/>histórico, pessoas, cenas,<br/>regras, lembranças]
  end
  subgraph AVX[No servidor da AVX, Hostinger, Brasil]
    B[banco avx<br/>cadastro, projeto da casa,<br/>resumo dos números]
    E[Evolution<br/>conversas do WhatsApp]
    N[n8n<br/>portão, avisos, cobrança]
  end
  C -- pedido, contexto, voz, foto --> O[OpenAI]
  C -- túnel da frota --> N
  N --> B
  N --> E
  E --> W[WhatsApp]
  N -- aviso cifrado --> P[Apple ou Google]
  N --> A[Asaas]
```

### 4.1 Na Central, dentro da casa

Fica na Central, num banco só dela, e não sai da casa, menos o que a seção 4.2 lista: `[Base: DEC-009, DEC-015, DEC-017]`

- **as pessoas:** quem mora na casa, o papel de cada um e os consentimentos;
- **o histórico** do que acontece na casa: a presença percebida nos ambientes, os estados dos aparelhos, o consumo de
  energia, o que o mordomo fez e os pedidos feitos a ele;
- as cenas, as regras e os ajustes da casa;
- **o que cada pessoa contou de si ao mordomo** (as lembranças), que ela vê, corrige e apaga `[Base: DEC-087, DEC-090]`;
- o gêmeo 3D da casa.

A AVX **não guarda cópia** desse banco fora da casa. Se o disco da Central morrer, o histórico e o que a família criou
depois da entrega se perdem (os [Termos](termos-de-uso-produto.md), seção 12). `[Base: DEC-017]`

### 4.2 O que sai da casa, e para onde

**Esta é a lista inteira.** Fora dela, nada sai da Central. `[Base: DEC-015; a lista fechada do fluxo/dados.md, seção 9]`

| O que sai | Para onde | Para quê | Base |
| --- | --- | --- | --- |
| O áudio do pedido falado ao mordomo, sem nome | OpenAI, direto da Central | Virar texto | DEC-020, DEC-136 |
| O pedido escrito ao mordomo, com o **contexto completo da casa, inclusive os nomes, o histórico** e as lembranças de quem pediu | OpenAI, direto da Central | O mordomo entender e responder | DEC-009, DEC-035, DEC-087, DEC-136 |
| A foto de uma câmera, tirada na hora em que alguém pergunta sobre ela | OpenAI; pelo WhatsApp, também a conversa guardada na Evolution | Responder à pergunta | DEC-035, DEC-052 |
| As conversas com o mordomo pelo WhatsApp (o texto e as fotos pedidas por lá) | O WhatsApp e a Evolution da AVX | Atender pelo WhatsApp | DEC-018, DEC-043, DEC-053 |
| A localização do celular, só "chegou" ou "saiu" | Do celular para a Central, pelo portão da AVX; pelo contexto completo, também à OpenAI | As regras de chegar e sair | DEC-045, DEC-059, DEC-137 |
| Os avisos: os que cada pessoa escolheu e os de segurança, que vão a todos os adultos e não se desligam | O celular, pela notificação do App AVX (cifrada) ou pelo WhatsApp; **pelo WhatsApp, o aviso fica guardado na Evolution, como conversa**. Fora os de segurança, os avisos esperam no App AVX durante o horário de silêncio (das 22h às 7h, que cada pessoa muda) | Avisar | DEC-040, DEC-051, DEC-083, DEC-138 |
| O que o App AVX mostra e comanda, fora de casa, só na hora do uso | O portão da AVX, que repassa sem guardar | O acesso de fora | DEC-032, DEC-042, DEC-137 |
| As frases prontas de que o mordomo está parado (sem nada da casa) | O WhatsApp de titulares e moradores | Avisar que a casa está sem internet ou a OpenAI fora do ar | DEC-088 |
| Um resumo de cada número de titular e morador (não o número nem o nome) | O banco da AVX | Saber, com a casa fora do ar, a quem mandar as frases prontas | DEC-091, DEC-140, DEC-147 |
| A cidade da casa, nunca o endereço | Um serviço de previsão do tempo, grátis e sem conta | O tempo lá fora, para o mordomo, as cortinas e o clima | DEC-089 |
| Os sinais técnicos: ligada, espaço, temperatura, versão, internet; nada do que acontece na casa | O painel da AVX, pelo túnel | A saúde da Central e as atualizações | DEC-010, DEC-023, DEC-141 |
| O endereço da Central na rede da casa (um número interno da rede, sem nada da casa), quando ele muda | O servidor da AVX, que o escreve num registro público de nomes, ligado ao código da Central | O App AVX achar a Central dentro de casa | DEC-137, DEC-145 |
| O projeto da casa: aparelhos, ambientes com os nomes dados pelo titular (um nome como "Quarto do Theo" pode revelar quem mora ali), cenas de entrega, o gêmeo e, até 30 dias depois da entrega, a planta | O banco e o servidor da AVX, pelo túnel | Reinstalar a casa como foi entregue | DEC-017, DEC-113, DEC-140 |

Sem internet, a casa continua funcionando; param o mordomo na nuvem, o acesso de fora, os avisos, o WhatsApp e o acesso
da AVX. `[Base: DEC-015; ADR 0013, item 6]`

> [!WARNING]
> **Risco registrado (DEC-035):** junto com cada pedido, vai à OpenAI o contexto completo, **com os nomes e o
> histórico**. Mais dado pessoal sai da casa do que o pedido precisaria. Só vai com o consentimento do mordomo na nuvem
> (seção 7).

> [!NOTE]
> **Revisão jurídica:** o consentimento do mordomo é de **quem pede**, mas o contexto completo leva também os nomes e o
> histórico **dos outros**: de um morador que não consentiu, da criança e a presença de hóspedes (art. 7º, I; art. 11,
> I; art. 14). **Decisão do Jean, com a sugestão desta sessão:** tirar do contexto os dados de quem não deu o
> consentimento do mordomo (a pessoa aparece só como "um morador"), ou escolher outra base legal para os dados dos
> outros.

> [!WARNING]
> **Risco registrado (DEC-035, DEC-045, DEC-064):** a localização do celular ("chegou" ou "saiu") é usada nas regras e,
> pelo contexto completo, pode ir à OpenAI. Cada pessoa cujo celular a regra usa dá o próprio consentimento; sem ele, a
> regra ignora o celular dela.

### 4.3 No servidor da AVX

O servidor da AVX fica na Hostinger, no Brasil, num projeto só da AVX (o n8n, a Evolution, o banco e o Headscale do
túnel). `[Base: DEC-053, ADR 0011, ADR 0012]` Lá ficam:

- **o cadastro de clientes:** nome, contato, o endereço da obra (depois do aceite da proposta, ou antes só para a
  visita técnica), a proposta, o contrato e o termo de entrega `[Base: DEC-031, DEC-099, DEC-105, DEC-108, DEC-109]`;
- **a casa vendida** e o nó da Central no túnel, para achar a Central certa `[Base: DEC-135]`;
- **o projeto da casa** `[Base: DEC-140, plano do projeto da casa]`;
- **o resumo dos números:** um código feito de cada número de titular e morador com uma chave secreta da AVX. A AVX
  não guarda o número nem o nome, mas o código continua sendo dado pessoal `[Base: DEC-091, DEC-140, DEC-147]`;
- **os sinais técnicos** de cada Central `[Base: DEC-010]`;
- **as conversas do mordomo pelo WhatsApp**, na Evolution da AVX `[Base: DEC-043, DEC-053]`;
- **a situação da mensalidade** de cada casa `[Base: DEC-032, DEC-125]`;
- **a equipe da AVX:** quem tem qual papel (venda, suporte, administrador) e os instaladores credenciados
  `[Base: DEC-029, DEC-030, DEC-130]`.

O que passa pelo **portão** do App AVX fora de casa e os **avisos cifrados** passam pelo servidor **sem ser guardados**.
`[Base: DEC-042, DEC-137, DEC-138]`

## 5. Para quê, e com que base legal

> [!NOTE]
> **Revisão jurídica:** a coluna "Base legal" inteira é sugestão desta sessão. As do projeto da casa e do resumo dos
> números foram aprovadas com o plano do projeto da casa em 03/12/2026.

| Para quê | Os dados | Base legal sugerida (LGPD) |
| --- | --- | --- |
| Fazer a proposta, o contrato, a instalação e a entrega | O cadastro, o endereço da obra, a proposta, o contrato e o termo | Execução de contrato e procedimentos preliminares (art. 7º, V) |
| Guardar os documentos fiscais e o contrato pelo prazo da lei | O cadastro de quem comprou | Cumprimento de obrigação legal (art. 7º, II) e exercício regular de direitos (art. 7º, VI) |
| Reinstalar a casa se a Central falhar, e a garantia | O projeto da casa | Execução de contrato (art. 7º, V) |
| Cuidar da saúde da Central, atualizar e consertar | Os sinais técnicos e o acesso do suporte | Execução de contrato (art. 7º, V) |
| O mordomo na nuvem: entender o pedido, a voz, as fotos | O pedido, o contexto completo, o áudio e a foto | **Consentimento** de cada pessoa (art. 7º, I); para a voz e a imagem, consentimento específico e destacado (art. 11, I) |
| O atendimento pelo WhatsApp | As conversas e as fotos | **Consentimento** (art. 7º, I; art. 11, I para a imagem) |
| As regras de chegar e sair | A localização do celular | **Consentimento** de cada pessoa localizada (art. 7º, I) |
| Avisar que o mordomo está parado, com a casa fora do ar | O resumo dos números | Legítimo interesse (art. 7º, IX), com o teste de balanceamento escrito |
| Cobrar o sinal, o restante e a mensalidade | Os dados que o Asaas pede | Execução de contrato (art. 7º, V) |
| Os avisos que a pessoa escolheu | O aviso cifrado | Execução de contrato (art. 7º, V) |
| O tempo lá fora | A cidade | Execução de contrato (art. 7º, V); a cidade sozinha pode nem ser dado pessoal |

## 6. Dados sensíveis

A AVX trata como sensíveis a **voz**, a **imagem** e a **biometria**. `[Base: DEC-012, DEC-014]`

> [!NOTE]
> **Revisão jurídica:** pela LGPD (art. 5º, II), a voz e a imagem só são dados sensíveis quando usadas para
> identificar a pessoa (biometria). Tratá-las como sensíveis é uma escolha mais protetora da AVX (DEC-012); conferir se
> o texto deve dizer que é uma escolha.

- **A voz:** só o áudio do pedido vai à OpenAI, sem nome, para virar texto. A AVX não guarda a voz de ninguém; pelo
  WhatsApp, o áudio é apagado logo depois de virar texto. `[Base: DEC-012, DEC-020, DEC-043]`
- **A imagem:** o produto não tem vídeo ao vivo. A foto de uma câmera só é tirada quando alguém pergunta sobre ela, e
  vai à OpenAI nesse momento. Pelo App AVX, não é guardada. **Pelo WhatsApp, fica na conversa** (seção 10).
  `[Base: DEC-035, DEC-052]`
- **A biometria** (a digital ou o rosto) fica **na própria fechadura**: o produto só recebe "abriu" ou "não abriu".
  `[Base: DEC-014]`
- **A presença:** os sensores percebem que há alguém num ambiente, mas não identificam quem é. `[Base: DEC-012]`

> [!IMPORTANT]
> **Decisão do Jean:** por quanto tempo a OpenAI guarda o áudio, o pedido e a foto (a DEC-020 manda a Política dizer).
> **Sugestão:** conferir os termos da API da OpenAI na data da publicação e escrever o prazo e se ela usa os dados para
> treinar; pelo que esta sessão sabe, até hoje a API guarda por até 30 dias para monitorar abuso e não treina com eles,
> mas isso **não foi conferido** nesta sessão. Conferir também a opção de não guardar nada (a retenção zero da API) e se há ordem judicial de preservação valendo.

## 7. Os consentimentos

Cada pessoa dá um consentimento **por finalidade**, pedido **no primeiro uso**, e pode retirar quando quiser, no App AVX.
`[Base: DEC-039, DEC-059, DEC-064]`

1. **O mordomo na nuvem:** a OpenAI, com a voz, o contexto completo e as fotos das câmeras.
2. **O WhatsApp:** falar com o mordomo por lá.
3. **A localização do celular:** as regras de chegar e sair. Cada pessoa cujo celular a regra usa dá o seu.

Sem o consentimento, a casa funciona; só aquela finalidade fica desligada para aquela pessoa. O mordomo **nunca** dá nem
retira um consentimento por alguém. `[Base: DEC-039, DEC-086]`

Quando alguém retira o consentimento do WhatsApp, as conversas e as fotos dela na Evolution são apagadas; o que está no
WhatsApp do próprio celular fica com ela. `[Base: DEC-061]` Quando retira o consentimento do mordomo, as lembranças
dela ficam paradas na Central, sem ir à OpenAI, e ela pode apagá-las. `[Base: DEC-090]`

> [!NOTE]
> **Revisão jurídica:** o consentimento é pedido dentro do App AVX, no primeiro uso. Conferir se a forma (o texto, o
> registro de quando foi dado e a prova) atende ao art. 8º, e onde fica guardado o registro do consentimento (na
> Central, pelo fluxograma).

## 8. Crianças, hóspedes e funcionários

- **Crianças:** a criança é **moradora com limites**. O **titular**, como responsável, dá e retira os consentimentos
  dela, em Ajustes › Pessoas; ela vê o que está autorizado, mas não muda. A voz de ninguém é guardada. A criança pede
  foto só das câmeras dos ambientes liberados para ela e não usa o acesso de fora. `[Base: DEC-026, DEC-032, DEC-052,
  DEC-072; LGPD, art. 14]`
- **Hóspedes e funcionários:** o produto percebe presença, sem identificar ninguém. O titular e os moradores adultos
  têm um **texto pronto de aviso** para eles, em Ajustes › Pessoas, que diz também que a foto de uma câmera pedida pelo
  WhatsApp pode mostrá-los e fica guardada. `[Base: DEC-012, DEC-052, DEC-093]`

> [!NOTE]
> **Revisão jurídica:** o art. 14, § 1º, pede o consentimento de **um dos pais ou do responsável legal**, e o titular
> nem sempre é (a criança pode ser filha de outro morador). **Sugestão:** o titular declara, ao dar o consentimento, que
> é o responsável legal, ou o consentimento passa a ser do pai ou da mãe que mora na casa.

> [!WARNING]
> **Risco registrado (DEC-052):** a foto de uma câmera pedida pelo WhatsApp pode mostrar um hóspede ou um funcionário,
> que não deu consentimento, e fica guardada na Evolution sem prazo. O aviso pronto conta isso a eles, mas não pede o
> consentimento deles.

> [!NOTE]
> **Revisão jurídica:** o texto pronto de aviso para hóspedes e funcionários ainda não foi escrito. **Sugestão:** três
> frases (a casa percebe presença sem identificar; tem câmeras em tais lugares; uma foto pedida pelo WhatsApp fica
> guardada), escritas junto com a publicação desta Política.

## 9. O acesso da AVX à Central

Cada Central disca para fora, por um túnel só da AVX (o Headscale, no servidor da AVX); nenhuma porta é aberta no
roteador da casa. Pelo túnel passam os sinais técnicos, as atualizações, o suporte, o acesso de fora, os avisos e o
WhatsApp. Uma Central nunca alcança outra. `[Base: DEC-010, DEC-023, DEC-141; ADR 0010; ADR 0013, itens 1 e 2]`

Na equipe da AVX, cada pessoa entra no painel com o e-mail da AVX e a verificação em duas etapas, e cada papel vê só o
que precisa: `[Base: DEC-029, DEC-130; ADR 0013, item 3]`

- **a venda:** o cadastro e as propostas; nada das casas;
- **o suporte:** os sinais técnicos e o projeto da casa, e entra na Central para consertar, **sem comandar a casa nem
  falar com o mordomo**; acha a Central pelo código dela, sem ler o cadastro `[Base: DEC-132]`;
- **o administrador:** credencia instaladores, dá e tira os papéis, libera as atualizações e faz o "entregar a casa",
  a pedido do titular.

**O instalador credenciado**, parceiro de fora da AVX, vê e comanda só a casa que está instalando, até a entrega (na
unidade sem morador final, até o fim da instalação), e de novo só na visita que o administrador abre depois, para um
aparelho novo ou uma casa mudada. Para instalar, recebe o nome e o celular do morador final e o endereço da obra, que
lê só até a entrega. `[Base: DEC-030, DEC-034, DEC-049, DEC-104, DEC-105, DEC-114]`

> [!WARNING]
> **Risco registrado (DEC-010, DEC-016; ADR 0010):** **o titular não pode cortar o acesso da AVX à Central.** A
> cláusula pode ser vista como abusiva pelo Código de Defesa do Consumidor, e o titular dos dados pode se opor ao
> tratamento pela LGPD (art. 18, § 2º). O texto precisa dizer isso com clareza, sem "por contrato" como explicação
> (DEC-016). O único jeito de desfazer o acesso é o "entregar a casa", que remove a Central do túnel.

> [!WARNING]
> **Risco registrado (DEC-041; ADR 0010, item 6):** **entrar numa Central não deixa registro.** O titular não fica
> sabendo quando a AVX entra, e a AVX não tem como provar o que fez numa disputa.

> [!NOTE]
> **Revisão jurídica, sobre o risco acima:** a LGPD pede que o controlador e o operador mantenham registro das
> operações de tratamento (art. 37) e possam demonstrar as medidas que adotam (art. 6º, X). Conferir se "não há
> registro de quem entrou" é compatível com esses dois artigos, ou se, ao menos, o registro de **quem da equipe tem
> acesso** (o papel no painel) cobre o art. 37. Esta sessão não muda a decisão; só aponta o ponto.

## 10. Por quanto tempo

| O quê | Por quanto tempo | Base |
| --- | --- | --- |
| O histórico da casa, na Central | **Até o disco encher**; aí a Central apaga sozinha o mais antigo. O titular pode apagar antes | DEC-037, DEC-047 |
| As lembranças de cada pessoa, na Central | Até ela apagar, sair da casa ou o "entregar a casa" | DEC-038, DEC-087, DEC-090 |
| As conversas do mordomo e os avisos pelo WhatsApp, na Evolution (o texto, os avisos e as fotos pedidas por lá) | **Sem prazo**, até o "entregar a casa", até a pessoa sair da casa ou retirar o consentimento do WhatsApp | DEC-043, DEC-052, DEC-061, DEC-138 |
| O áudio dos pedidos | A AVX não guarda; pelo WhatsApp, é apagado logo depois de virar texto | DEC-020, DEC-043 |
| A foto pedida pelo App AVX | Não é guardada depois da resposta | DEC-035 |
| O cadastro de quem não comprou | Até 2 anos depois do último contato | DEC-031 |
| O cadastro de quem comprou, a proposta, o contrato e o termo de entrega | Enquanto houver contrato e garantia, mais 5 anos depois do fim da garantia (**revisão jurídica**: confirmar o prazo fiscal, DEC-108) | DEC-031, DEC-108, DEC-109 |
| O endereço da obra | Pelos prazos do cadastro; o instalador o lê só até a entrega | DEC-099, DEC-105 |
| O projeto da casa | Enquanto existir a casa vendida no cadastro; fica só a última versão | DEC-017, DEC-038, DEC-140, plano do projeto da casa |
| A planta da casa | Até 30 dias depois da entrega | plano do projeto da casa |
| O resumo dos números | Até a lista de pessoas da casa mudar, até o "entregar a casa" ou até a casa vendida sair do cadastro; o feito com uma chave trocada sai em até 30 dias | DEC-091, DEC-147, plano do projeto da casa |
| Os sinais técnicos | Até o "entregar a casa" | DEC-134 |
| As notificações e o acesso de fora | Não são guardados no servidor | DEC-042, DEC-138 |
| Os e-mails ao `sac@` e ao `privacidade@`, no Resend | 30 dias | DEC-065 |

> [!WARNING]
> **Risco registrado (DEC-043, DEC-052):** as conversas do WhatsApp, e as fotos de dentro da casa pedidas por lá, ficam
> guardadas **sem prazo**, fora da casa. A LGPD pede finalidade e necessidade (art. 6º, I e III), que o titular saiba a duração do tratamento (art. 9º, II) e o fim do tratamento quando a finalidade se cumpre (art. 15). Quem sai da casa
> ou retira o consentimento leva as suas embora (DEC-061).

> [!WARNING]
> **Risco registrado (DEC-037, DEC-047):** o histórico da casa fica **até o disco encher**, sem prazo em dias.

O que é apagado do servidor da AVX continua na cópia de segurança do servidor até essa cópia ser substituída pela
seguinte. `[Base: plano do projeto da casa, seções 4 e 7; plano do cadastro de clientes]`

> [!IMPORTANT]
> **Decisão do Jean:** por quanto tempo os sinais técnicos ficam no servidor enquanto a casa tem titular (hoje, o
> fluxograma só diz que saem no "entregar a casa"). **Sugestão:** 90 dias, o bastante para ver uma falha que volta.

## 11. Com quem os dados são compartilhados

A AVX não vende dados. Usa estes serviços para o produto funcionar:

| Serviço | O que recebe | Onde | Base |
| --- | --- | --- | --- |
| **OpenAI** | O pedido, o contexto completo, o áudio e as fotos, com uma chave só daquela Central | Estados Unidos | DEC-009, DEC-035, DEC-136, DEC-146 |
| **WhatsApp** (Meta) | As mensagens com o mordomo, os avisos e as frases prontas. A Evolution, que liga a AVX ao WhatsApp, **não é oficial** | Exterior | DEC-018, DEC-043, DEC-053 |
| **Apple ou Google** | O aviso **cifrado** para o navegador do celular; nem eles nem a AVX leem o texto | Exterior | DEC-138 |
| **Asaas** | Para cobrar o sinal, o restante e a mensalidade: nome, CPF ou CNPJ, e-mail e o que o meio de pagamento pede (no cartão, também o telefone, o CEP e o número do endereço) | Brasil | DEC-125 |
| **Resend** | Os e-mails de e para a AVX (`sac@`, `privacidade@`); quem lê os recebidos é o encarregado, no painel do Resend | Envio por São Paulo; os dados ficam nos Estados Unidos | DEC-063, DEC-065 |
| **Hostinger** | O servidor da AVX (n8n, Evolution, banco, Headscale) | Brasil | DEC-053, ADR 0011 |
| **O serviço de previsão do tempo** | Só a cidade | A definir | DEC-089 |
| **Os instaladores credenciados** | O nome e o celular do morador final, o endereço da obra e o acesso à casa durante a instalação e as visitas | Brasil | DEC-030, DEC-049, DEC-104, DEC-105 |
| **gov.br** | A assinatura do contrato e do termo de entrega, no portal do governo | Brasil | DEC-100, DEC-112, DEC-126 |

As conversas e as fotos do WhatsApp ficam também no WhatsApp e no celular de quem conversou, fora do alcance do
"entregar a casa". `[Base: DEC-043, DEC-052]`

> [!IMPORTANT]
> **Decisão do Jean:** o nome, o país e o que guarda o serviço de previsão do tempo. **Sugestão:** fica em "a definir"
> até ele ser escolhido, na construção do mordomo (DEC-089), e entra numa versão nova desta Política antes do primeiro
> cliente.

## 12. Transferência para fora do Brasil

A OpenAI, o WhatsApp, a Apple ou o Google e o Resend guardam ou processam dados fora do Brasil, principalmente nos
Estados Unidos. `[Base: DEC-009, DEC-015, DEC-065]`

> [!NOTE]
> **Revisão jurídica:** a base de cada transferência (LGPD, art. 33). **Sugestão:** as cláusulas-padrão da ANPD
> (Resolução CD/ANPD nº 19/2024) onde o contrato do serviço as aceitar; para o mordomo e o WhatsApp, também o
> consentimento específico da seção 7 (art. 33, VIII).

## 13. Seus direitos

O titular dos dados pode pedir, pelo `privacidade@avxautomacao.com.br`: confirmar se a AVX trata dados dele, ver,
corrigir, apagar, levar a outro fornecedor, saber com quem foram compartilhados, retirar o consentimento e se opor a um
tratamento (LGPD, art. 18). A AVX responde a todos os pedidos em até 15 dias; a lei fixa esse prazo para a confirmação e o acesso (art. 19), e a AVX o usa para todos. `[Base: DEC-012, DEC-134]`

Dentro da casa, sem pedir à AVX: `[Base: DEC-037, DEC-087, DEC-039]`

- cada pessoa vê, corrige e apaga as suas lembranças e retira os seus consentimentos, no App AVX;
- o titular apaga o histórico da casa e tira moradores;
- o titular pede o "entregar a casa", que apaga tudo da Central, as conversas daquela casa na Evolution e os resumos
  dos números, apaga a chave da OpenAI daquela Central, cancela a mensalidade no Asaas, tira os sinais técnicos do
  servidor e remove a Central do túnel. O pedido é feito em até 15 dias, e o titular pode desistir enquanto espera.
  `[Base: DEC-012, DEC-038, DEC-043, DEC-134, DEC-146, plano do projeto da casa]`

O que fica na AVX depois do "entregar a casa": o projeto da casa, para reinstalar se precisar, e o cadastro, pelos
prazos da seção 10. `[Base: DEC-017, DEC-031, DEC-038]`

> [!IMPORTANT]
> **Decisão do Jean (do plano do projeto da casa):** o "entregar a casa" também apaga os resumos dos números daquela
> casa. A sugestão foi aprovada com o plano em 03/12/2026; o registro fica para a sessão principal, que muda também o
> fluxo (`frota.md` e a seção 10 do `dados.md`). Este texto já está escrito assim.

> [!IMPORTANT]
> **Decisão do Jean (do plano do projeto da casa):** a casa revendida. O projeto da casa passa à casa vendida do novo
> dono (aprovado com o plano em 03/12/2026). **Sugestão para o texto:** "Quando a casa é vendida, o projeto da casa
> passa ao novo dono, sem os dados do anterior".

## 14. Segurança

`[Base: ADR 0010, ADR 0013, DEC-130, DEC-137, DEC-146, DEC-147]`

- Nenhuma porta é aberta no roteador da casa; a Central só disca para fora, pelo túnel.
- O túnel deixa só o servidor da AVX falar com a Central, e só por uma porta; uma Central nunca alcança outra.
- O painel da equipe pede o e-mail da AVX e a verificação em duas etapas, e cada papel vê só o que precisa.
- O nome de cada Central é feito de um código que não diz nada; nunca o nome do cliente.
- Cada Central tem a própria chave do mordomo, que a AVX apaga se a Central for roubada ou a casa for entregue.
- O resumo dos números é feito com uma chave que nunca vai ao banco; se uma Central for aberta ou roubada, a chave é
  trocada em todas.

> [!WARNING]
> **Risco registrado (ADR 0013, Consequências; DEC-147):** cada Central guarda chaves que quem a tem na mão consegue
> ler (a do mordomo, a do resumo dos números, o certificado). Cada uma é trocada depois que o problema é descoberto,
> não antes.

> [!WARNING]
> **Risco registrado (ADR 0013, Consequências):** o painel da equipe fica na internet; a verificação em duas etapas e
> os papéis são a defesa principal dele.

> [!WARNING]
> **Risco registrado (plano do projeto da casa, seção 7; ADR 0011):** a planta e o gêmeo ficam no servidor da AVX, na
> mesma VPS de outros projetos do Jean. Se a VPS for invadida, saem o cadastro e as plantas juntos; por isso a planta
> sai 30 dias depois da entrega.

> [!NOTE]
> **Revisão jurídica:** a comunicação de incidente à ANPD e aos titulares (art. 48). **Sugestão:** uma frase dizendo
> que a AVX avisa a ANPD e quem foi afetado, no prazo do regulamento da ANPD (a Resolução CD/ANPD nº 15/2024, que dá 3 dias úteis), quando um incidente puder causar risco ou
> dano relevante.

## 15. Mudanças nesta Política

Quando a Política mudar, a AVX avisa o titular no App AVX e por e-mail antes de a versão nova valer. Cada versão tem um
número e uma data no topo.

> [!IMPORTANT]
> **Decisão do Jean:** quanto tempo antes a AVX avisa uma mudança. **Sugestão:** 30 dias, e na hora quando a mudança
> for exigida por lei.

---

## O que falta para publicar

1. A revisão jurídica do Jean, ponto por ponto (as marcas acima).
2. As decisões marcadas como "Decisão do Jean".
3. A página no site (`avxautomacao`), com a versão e a data, e o link a partir do App AVX e dos Termos.
4. A ordem do plano do projeto da casa: a gravação do projeto e dos resumos só começa depois desta Política publicada.
