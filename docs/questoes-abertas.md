# Questões abertas

O que falta o Jean decidir, juntado de todos os documentos. As Q-001 a Q-036 foram respondidas em 01/12/2026
(DEC-005 a DEC-013); as de agora são os pontos de atenção dessas respostas e as dúvidas que elas abriram.

Como funciona:

- cada questão tem um número (`Q-NNN`), o documento de onde veio e uma sugestão;
- a sugestão é só um ponto de partida: o Jean pode responder "sim", "não" ou outra coisa;
- quando o Jean responde, a resposta vira uma decisão (`DEC-NNN` em [decisoes.md](decisoes.md)) e a questão sai
  daqui, no mesmo PR.

Próximo número livre: **Q-046**. As respondidas ficam na seção "Respondidas", no fim, e o número
nunca é reusado.

Entre parênteses, o documento de onde a questão veio.

## Em aberto

### Pontos de atenção das respostas de 01/12/2026

Não mudam as respostas: dizem o que cada uma pede para ficar de pé.

- **Q-037** (decisoes, DEC-012) **Biometria.** A Q-030 diz que os dados sensíveis são voz e imagem, mas a digital ou o
  rosto de uma fechadura são dado biométrico, e biometria é dado sensível pela LGPD (art. 5º, II), qualquer que seja a
  lista do produto.
  *Sugestão:* a biometria **fica na própria fechadura** (o produto só recebe "abriu" ou "não abriu", nunca a digital
  nem o rosto) e entra na lista dos sensíveis, com o mesmo cuidado da voz e da imagem.
- **Q-038** (decisoes, DEC-009) **O que sai da casa, a promessa e a Política.** "Sai tudo o que for preciso" (Q-016)
  convive com a promessa "processamento 100% local — a casa funciona com ou sem internet" só se a casa funcionar
  inteira sem internet; e tudo o que sair (para a OpenAI, para o painel da frota, pelo WhatsApp) precisa estar na
  Política de Privacidade.
  *Sugestão:* uma lista fechada do que sai, escrita no `fluxo/dados.md` (cada dado com destino e finalidade); a regra
  "a casa funciona inteira sem internet; sem ela, só o mordomo e o acesso de fora param"; e a Política do site muda no
  PR que trouxer o produto ao site, antes do primeiro cliente.
- **Q-039** (decisoes, DEC-010) **O cliente não pode cortar o acesso da AVX** (Q-023). Pela LGPD, o titular dos dados
  pode se opor ao tratamento e revogar o consentimento; pelo CDC, cláusula que tira um direito do consumidor sem
  explicação pode ser considerada abusiva. E no "entregar a casa" (DEC-012) o acesso precisa ser desfeito.
  *Sugestão:* o acesso da AVX fica sempre ligado **para manter a Central** (segurança, atualizações, garantia), com
  base no contrato e não no consentimento, escrito com clareza nos Termos; o acesso só **vê sinais técnicos**, e entrar
  na casa para suporte fica registrado e visível ao titular. Para revisar como tarefa jurídica do Jean.
- **Q-040** (decisoes, DEC-009) **Se o SSD morrer.** Sem cópia do banco fora da casa (Q-018), perdem-se o histórico,
  as cenas e o gêmeo.
  *Sugestão:* a AVX guarda o **projeto da casa** (aparelhos, ambientes, cenas de entrega e o gêmeo da planta), que não
  é histórico de vida; com ele, reinstala uma Central nova e devolve a casa como foi entregue. O que a família criou
  depois e o histórico se perdem, e os Termos dizem isso.
- **Q-041** (decisoes, DEC-007) **O mordomo pelo WhatsApp.** Pelo Evolution (não oficial: o número pode ser bloqueado
  pelo WhatsApp, e a VPS é compartilhada com o RXSync) ou pela API oficial (paga por mensagem de modelo, com modelos aprovados; conferir o preço na hora)?
  E que dados da casa passam por ele, já que o WhatsApp guarda as mensagens fora da casa e fora do controle da AVX?
  *Sugestão:* **API oficial**, com um número da AVX; pelo WhatsApp, o mordomo comanda cenas e responde o estado da
  casa, mas **não** abre porta, fechadura nem alarme e não manda imagem de câmera; áudio do WhatsApp só se a Q-043
  permitir.

### Dúvidas que as respostas abriram

- **Q-042** (decisoes, DEC-008) A cena que o mordomo cria sozinho (Q-013) **também roda sozinha**? Pela Q-010, ele só
  age nas regras que o titular ligou.
  *Sugestão:* ele cria a cena, avisa e a deixa pronta para usar; ela só roda sozinha (num horário ou numa situação)
  depois que o titular liga essa regra.
- **Q-043** (decisoes, DEC-012) **Onde a voz vira texto.** "A voz não é guardada de ninguém" (Q-035), mas a voz do App
  AVX e os áudios do WhatsApp precisam virar texto antes de ir ao mordomo. Na Central ou na OpenAI?
  *Sugestão:* na **Central**, quando o Raspberry der conta; se for na OpenAI, manda só o áudio do pedido, sem nome, e a
  Política diz por quanto tempo a OpenAI pode guardá-lo (conferir as regras da API na pesquisa técnica).
- **Q-044** (decisoes, DEC-006) **Catálogo fechado e "2.500+ dispositivos compatíveis".** O site promete mais de 2.500
  dispositivos compatíveis, e a AVX instala só um catálogo fechado.
  *Sugestão:* "compatível" é o que a Central integra quando o cliente já tem (como as câmeras, Q-007); o catálogo é o
  que a AVX instala e garante. O fluxograma separa os dois, e a garantia cobre só o catálogo.
- **Q-045** (decisoes, DEC-011) **Proposta e venda sem cadastro próprio.** O fluxograma começa no simulador (Q-027),
  mas a Fase 1 não tem cadastro de clientes e o formulário segue pelo workflow 41 do RXSync (Q-028).
  *Sugestão:* o fluxograma desenha a proposta e a venda **completas** (o esqueleto é completo), com o cadastro de
  clientes marcado para uma entrega posterior; até lá, o pedido continua pelo formulário e pelo workflow 41, sem
  mudança no recurso compartilhado.

## Respondidas

Cada questão respondida fica aqui, com a decisão que a respondeu (`- Q-NNN → DEC-NNN`), para o número nunca ser
reusado.

- Q-001 → DEC-005
- Q-002 → DEC-005
- Q-003 → DEC-005
- Q-004 → DEC-005
- Q-005 → DEC-006
- Q-006 → DEC-006
- Q-007 → DEC-006
- Q-008 → DEC-006
- Q-009 → DEC-007
- Q-010 → DEC-008
- Q-011 → DEC-007
- Q-012 → DEC-008
- Q-013 → DEC-008
- Q-014 → DEC-008
- Q-015 → DEC-009
- Q-016 → DEC-009
- Q-017 → DEC-006
- Q-018 → DEC-009
- Q-019 → DEC-009
- Q-020 → DEC-010
- Q-021 → DEC-010
- Q-022 → DEC-010
- Q-023 → DEC-010
- Q-024 → DEC-011
- Q-025 → DEC-011
- Q-026 → DEC-011
- Q-027 → DEC-011
- Q-028 → DEC-011
- Q-029 → DEC-012
- Q-030 → DEC-012
- Q-031 → DEC-012
- Q-032 → DEC-012
- Q-033 → DEC-012
- Q-034 → DEC-009
- Q-035 → DEC-012
- Q-036 → DEC-013
