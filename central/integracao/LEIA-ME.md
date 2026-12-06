# A integração da AVX: o código que roda na Central

Para as sessões do Claude e para quem confere os PRs. Esta pasta é o código da **integração da AVX** (DEC-121): a peça
do Home Assistant da Central que atende o App AVX, guarda o que é da casa e fala com o servidor da AVX pelo túnel. O
fluxo dela é o [`integracao.md`](../../docs/fluxo/integracao.md); o que o App AVX pede é o contrato do
[`app/js/central.js`](../../app/js/central.js).

**Situação: o núcleo, a porta, a ligação ao Home Assistant e o banco local estão no código, e nada roda numa Central
ainda.** O núcleo e a tradução do Home Assistant são Python puro, testados com uma casa falsa e um relógio fixo; a
porta, com o aiohttp; o banco local, com os mesmos testes do núcleo num Postgres 16 de teste (Action "Conferir a
integração da Central"). A ligação ao Home Assistant (`ha.py` e `__init__.py`) só se confere num Home Assistant de verdade ("Como testar",
abaixo). Os
passos:

1. **O núcleo:** a entrada do celular, os papéis e o caminho de cada pedido.
2. **A porta, o Home Assistant e o banco local:** o componente `avx`, a porta só da integração (a 8124), separada da
   tela de administração (ADR 0013), a casa de verdade (as áreas, as entidades e as cenas) e as tabelas do esquema
   `avx` no Postgres da Central, que a integração aplica ao subir (DEC-194).
3. **O App AVX na Central de verdade:** a `CentralReal` do [`app/js/central.js`](../../app/js/central.js), que fala
   com a porta da integração dentro de casa e pelo portão, com a entrada pelo link e o aviso da cena de entrega que fica
   sem um aparelho, saiu (DEC-201). O que o estado da casa ainda não traz (abaixo) vem nos próximos PRs.

O mordomo (a conversa por texto e por voz e a foto de agora) entra pelo [plano do mordomo](../../docs/planos/mordomo.md),
a linha 17 do [plano](../../docs/planos/projeto-inteiro.md); sem a chave da casa, ele diz que ainda não está ligado.

## O que tem

| Arquivo | O que é |
| --- | --- |
| [`custom_components/avx/nucleo/regras.py`](custom_components/avx/nucleo/regras.py) | Os valores da entrada num lugar só: quanto vale cada código, as tentativas e a espera (DEC-195) |
| [`custom_components/avx/nucleo/entrada.py`](custom_components/avx/nucleo/entrada.py) | A entrada do celular: o código, a chave, as tentativas erradas, tirar a pessoa e o fim do acesso do instalador |
| [`custom_components/avx/nucleo/papeis.py`](custom_components/avx/nucleo/papeis.py) | Quem pode o quê, pedido por pedido, e o acesso de fora só dos adultos |
| [`custom_components/avx/nucleo/integracao.py`](custom_components/avx/nucleo/integracao.py) | O caminho de cada pedido do contrato e o que vem do servidor pelo túnel |
| [`custom_components/avx/nucleo/casa.py`](custom_components/avx/nucleo/casa.py) | O que o núcleo pede ao Home Assistant (a casa de verdade vem no PR 2 acima) |
| [`custom_components/avx/nucleo/armazem.py`](custom_components/avx/nucleo/armazem.py) | O armazém na memória, que diz o que o do Postgres local vai fazer |
| [`custom_components/avx/nucleo/mordomo.py`](custom_components/avx/nucleo/mordomo.py) | O mordomo: o contexto pela lista fechada, as ferramentas de cada papel e canal, o sim, a conversa e "A casa agiu" (DEC-216) |
| [`custom_components/avx/cerebro_openai.py`](custom_components/avx/cerebro_openai.py) | O cérebro de verdade: a Responses API da OpenAI, com `store: false` e a chave da casa (DEC-215) |
| [`custom_components/avx/nucleo/relogio.py`](custom_components/avx/nucleo/relogio.py) | O relógio de verdade e o fixo, dos testes |
| [`custom_components/avx/porta.py`](custom_components/avx/porta.py) | A porta própria: entrar, os pedidos com a chave, ouvir a casa e o caminho só do servidor, que chega pelo túnel com a chave dele |
| [`custom_components/avx/ha_mapa.py`](custom_components/avx/ha_mapa.py) | A tradução, com testes: a entidade do Home Assistant vira o aparelho do contrato, o comando vira o serviço, e a cena do `scenes.yaml` vira a cena de entrega |
| [`custom_components/avx/ha.py`](custom_components/avx/ha.py) | A casa de verdade: lê as áreas, as entidades e as cenas do Home Assistant e chama os serviços dele |
| [`custom_components/avx/banco.py`](custom_components/avx/banco.py) e [`sql/`](custom_components/avx/sql/) (do `001_entrada.sql` em diante) | O banco local: as tabelas do esquema `avx`, que a integração aplica ao subir, cada arquivo uma vez (DEC-194), e o armazém no Postgres |
| [`custom_components/avx/__init__.py`](custom_components/avx/__init__.py) e [`manifest.json`](custom_components/avx/manifest.json) | O componente `avx`: lê o bloco `avx:` do `configuration.yaml`, liga tudo e abre a porta com o certificado |
| [`testes/`](testes/base.py) | A casa falsa e os testes |

## O que o núcleo já faz

- **A entrada:** o código de entrega (1 hora, DEC-111), o do convite (7 dias, DEC-096) e o do instalador, cada um para
  um celular e para uma entrada só, uma entrada por vez; o código novo para o mesmo celular substitui o anterior. A
  Central guarda só o resumo do código e da chave, nunca os dois.
- **Errar o código:** conta por celular e pela Central inteira e pede a espera, sempre com a mesma resposta (DEC-195).
- **A saída:** tirar a pessoa (só o titular, e a casa fica com pelo menos um titular), a entrega ao titular fecha o
  instalador (DEC-030) com os códigos dele, quem sai leva os convites que deixou pendentes, o entregar a casa apaga
  tudo o que é das pessoas. A entrada vale enquanto a pessoa morar na casa, sem prazo por falta de uso (DEC-195).
- **Os pedidos:** o estado da casa filtrado pelo papel, os aparelhos, as cenas (ligar, ligar em parte, a porta com o
  sim, criar, mudar e apagar por origem, as favoritas e o sim do titular à cena do mordomo), a porta, o alarme, a
  sirene, o teste do instalador (que volta a porta e o alarme como estavam), renomear, e convidar e tirar no formato
  que o App AVX manda. Um pedido com dados estranhos volta recusado, sem derrubar a integração.
- **O acesso de fora:** só os adultos, com a mensalidade; quem confere é a Central, e o portão só repassa (DEC-204).

O que ainda responde "ainda não está ligado nesta Central": responder a um aviso e os outros ajustes (o código novo de quem trocou de celular, montar uma regra).

**O mordomo (M, DEC-216):** com a chave da casa, que o servidor manda pelo caminho do servidor
(`servidor/chave-mordomo`) e fica no `.storage` do Home Assistant (DEC-218; na bancada, no bloco `avx:`, em
`chave_mordomo: !secret avx_chave_mordomo`; o modelo, opcional, em `modelo_mordomo`), a Central entende o pedido escrito pela OpenAI e age pelas mesmas travas do
App AVX. O que vai lá é só o da lista fechada (quem não consentiu e a criança vão como "um morador"); a porta, o
alarme, o nome de um ambiente e a cena nova esperam o sim, com a pergunta escrita pela Central; a conversa de cada um
fica no `avx.falas`, e o que a casa fez, no `avx.agiu` (o `006_conversa.sql`), com o desfazer em 1 toque. Sem a chave,
o mordomo diz que ainda não está ligado; com a OpenAI fora do ar, oferece as cenas mais próximas.

**O WhatsApp (DEC-219):** o n8n repassa a mensagem pelo caminho do servidor (`servidor/whatsapp`, com o número e o
texto ou a voz); a Central só atende o titular e o morador adulto com os consentimentos das mensagens e do mordomo, e
devolve o texto e, se pedida, a foto. Pelo WhatsApp, nada de porta, alarme, nome de ambiente, convite nem regra; o sim
vem por texto.

**A voz e a foto (DEC-217):** a voz chega no pedido (`voz: {audio, tipo}`, até 2 MB, o único caminho que aceita mais
que 64 KB), vira texto no `gpt-transcribe` e não fica guardada. A foto (`pedirFoto`, ou a ferramenta `foto` da
conversa) sai pelo `camera.async_get_image` do Home Assistant, só das câmeras que a pessoa vê, vai à OpenAI com
`detail: low` e volta ao App AVX só na resposta; ninguém é reconhecido, e nada fica guardado.

**As pessoas e os convites (J1 e J1a, DEC-206):** o estado traz, ao titular e ao morador adulto, as pessoas (sem o
celular e sem o instalador) e os convites pendentes, com o final do celular, o papel, quem convidou e o prazo (o
titular vê todos; o morador, os dele). O titular cancela um convite, põe e tira os limites de um morador (com os
ambientes liberados) e passa a titularidade; quem convidou reenvia, com um código novo (a Central não guarda o
código, só o resumo dele), que sai pelo compartilhar do celular como o convite. O convite vencido continua na lista, com "venceu" e o reenviar,
até a limpeza dos códigos vencidos, que corre na próxima tentativa de entrada nesta Central.

**As regras da instalação (J2, DEC-208):** são as automações do `automations.yaml` do Home Assistant, que o
instalador monta. O titular liga e desliga (pela própria automação), o morador lê, e o instalador vê as que montou. O
App AVX mostra cada uma em três partes, que o instalador escreve na descrição da automação, uma por linha:

```yaml
- id: "luz-sol"
  alias: A luz que segue o sol
  description: |
    Quando: o sol se põe
    Se: alguém está em casa
    Faça: acender a luz da varanda
```

Uma descrição sem as partes aparece inteira no "quando". As regras que a própria família monta (J2a) chegam depois.

**Os avisos de cada pessoa (J3, DEC-209):** quais avisos ela recebe e por onde (o App AVX e a mensagem), o horário de
silêncio e, no titular, o lembrete de testar a sirene e os sensores, no `avx.preferencias_avisos` (o `003_avisos.sql`).
De começo: os do papel no App AVX, nenhum por mensagem, o silêncio das 22h às 7h e o lembrete ligado. O aviso de
segurança não se escolhe. Mandar os avisos (no celular e por mensagem) chega com o PR dos avisos.

**Os consentimentos (J4 e, da criança, J1a; DEC-210):** um por finalidade (o mordomo, as mensagens e a localização),
no `avx.consentimentos` (o `004_consentimentos.sql`). O "dar" guarda a data e a versão do texto
(`TEXTO_CONSENTIMENTO`, no `nucleo/regras.py`: mudou o texto de J4 no App AVX, mude a versão); retirar guarda quando e
mantém o registro do último "dar". Os da criança, só quem o titular marcou como responsável dá e retira, e fica
guardado quem declarou; caem quando o responsável sai ou é trocado, e os de quem troca de papel também. A foto da câmera e a situação do mordomo já leem o consentimento do mordomo.

**O que o mordomo lembra (J10 e, da criança, J1a; DEC-211):** no `avx.lembrancas` (o `005_lembrancas.sql`), cada
item com a data. A pessoa corrige e apaga a dela; a da criança, o titular. Quem escreve é o mordomo, quando a pessoa
conta algo de si (DEC-216).

**Os sinais técnicos (J7, DEC-212):** o `sinais.py` lê há quantos dias a máquina está ligada, o espaço livre, a
temperatura do processador e a versão, só de arquivos do sistema; o que a máquina não tem volta sem a medida. Os
limites do alerta (2 GB e 10% livres; 80 °C) ficam no `nucleo/regras.py`. O "sem internet desde" vem do aviso do
servidor, pelo túnel; a Central perceber a queda sozinha chega com o Headscale.

**O estado da casa ainda não está completo:** os avisos ainda não vêm; "A casa agiu" traz, por enquanto, o que o
mordomo fez (as regras gravam lá quando a Central mandar os avisos).

**O link da mensagem** (DEC-198, DEC-201): com o `codigo_central` no bloco `avx:` (o código desta Central, "AVX-" e os
algarismos, DEC-132), o convite volta com o link `https://app.avxautomacao.com.br/#/entrar/convite/<código da
Central>/<código>`; sem ele (só na bancada), só o código. Cada recusa da entrada diz ao App AVX que tela mostrar pelo
campo `por` (`codigo`, `espera`, `mensalidade` ou `dentro`).

## A porta

- **Dentro de casa ou fora** se decide pelo endereço de quem pede, pela lista do que é aceito: o túnel
  (100.64.0.0/10 e fd7a:115c:a1e0::/48) é de fora, pelo portão; um endereço privado ou local é da rede da casa;
  qualquer outro é recusado. Nenhum cabeçalho decide isso.
- **A primeira entrada pelo portão** só com a mensalidade e só para os adultos (DEC-032); recusada assim, o código
  continua valendo para a entrada de dentro de casa.
- **Ouvir a casa:** uma linha "mudou" a cada mudança e um sinal de vida a cada 25 segundos; a cada volta a Central
  confere de novo se quem ouve ainda pode (quem saiu, ou perdeu o acesso de fora, para de ouvir); até 4 ligações por
  celular e 50 no total.
- **O caminho do servidor** (a mensalidade, a internet, os códigos do administrador e do instalador, o fim do
  instalador, o entregar a casa, o papel de uma chave, a chave do mordomo e o WhatsApp, que fica para o servidor e hoje não tem quem chame, DEC-204) só aceita quem chega pelo túnel com a chave do
  servidor, que fica só no `secrets.yaml` da Central (`avx_chave_servidor`).
- **O App AVX** chega de `app.avxautomacao.com.br` (DEC-137): a porta só aceita essa origem no navegador.
- **Sem o certificado**, só na bancada, a porta atende só a rede da casa: o caminho de fora e o do servidor ficam
  fechados. O certificado é lido ao subir; quando o servidor manda o renovado, a Central reinicia.
- **A chave do servidor** tem de ter pelo menos 32 letras e não ser a do modelo: senão, a integração não sobe.
- **Sem o banco** (`banco:` no bloco `avx:`), só na bancada, o armazém é na memória: reiniciar apaga as entradas e as
  cenas da família.

## Como rodar os testes

Da raiz do repositório, com o Python 3.9 ou mais novo (a Action usa o que vem na máquina do GitHub), sem instalar
nada:

```bash
python3 -m unittest discover -s central/integracao/testes -t central/integracao -v
```

Sem o aiohttp, os testes da porta são pulados; sem o asyncpg e um Postgres de teste, os do banco também. Para rodar
tudo, como a Action: um ambiente à parte (`python3 -m venv /tmp/venv && /tmp/venv/bin/pip install aiohttp==3.11.18
asyncpg==0.30.0`), um Postgres 16 com o [`001_casa.sql`](../postgres/001_casa.sql) aplicado e
`AVX_POSTGRES=postgresql://avx_integracao@127.0.0.1:5432/casa` antes do mesmo comando, com `/tmp/venv/bin/python`.

Nenhum teste depende da hora, do dia ou da rede: o relógio é fixo, e a casa é falsa (ADR 0016).

## Como testar

O teste do Jean não é etapa nem código (DEC-196): quando ele quiser, num Home Assistant com a integração, confere o
que os testes daqui não alcançam, e o retorno vira PR. O que vale conferir, em poucas linhas:

1. **Sobe:** a pasta `custom_components/avx` em `/config/custom_components/avx`, o bloco `avx:` do
   `configuration.yaml` ligado, e o Home Assistant sobe com a integração e cria as tabelas do esquema `avx`.
2. **A casa aparece:** os aparelhos com o tipo certo (a luz, a cortina, o clima, a TV). A tomada ainda não tem tipo no
   contrato do App AVX e não aparece; uma entidade feita só em YAML, sem identificador, também não.
3. **As cenas:** uma cena de entrega gravada pelo App AVX aparece no `scenes.yaml` e na tela de cenas do Home
   Assistant. Um aparelho que a cena não sabe guardar (um clima sem modo) fica de fora, e o App AVX ainda não avisa.
4. **A porta, o alarme e a sirene:** se o alarme pede uma senha para armar (a integração arma sem senha). A sirene
   desligada pela titular (DEC-154) ainda não fica guardada.
5. **De fora:** um pedido à 8124 que não vem da rede da casa nem do túnel é recusado; no teste no Dokploy, um pedido
   de um container fora do Compose do Home Assistant não chega à 8124 (`central/teste-no-dokploy.md`, seção 3).

Os itens do [`integracao.md`](../../docs/fluxo/integracao.md), seção 5, completam a lista.
