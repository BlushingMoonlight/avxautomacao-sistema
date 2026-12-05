# A integração da AVX: o código que roda na Central

Para as sessões do Claude e para quem confere os PRs. Esta pasta é o código da **integração da AVX** (DEC-121): a peça
do Home Assistant da Central que atende o App AVX, guarda o que é da casa e fala com o servidor da AVX pelo túnel. O
fluxo dela é o [`integracao.md`](../../docs/fluxo/integracao.md); o que o App AVX pede é o contrato do
[`app/js/central.js`](../../app/js/central.js).

**Situação: o núcleo, a porta e a ligação ao Home Assistant estão no código, e nada roda numa Central ainda.** O
núcleo e a tradução do Home Assistant são Python puro, testados com uma casa falsa e um relógio fixo; a porta, com o
aiohttp (Action "Conferir a integração da Central"). A ligação ao Home Assistant (`ha.py` e `__init__.py`) só se
confere na casa de teste. Os passos, um PR cada:

1. **O núcleo:** a entrada do celular, os papéis e o caminho de cada pedido.
2. **A porta e o Home Assistant:** o componente `avx`, a porta só da integração (a 8124), separada da tela de
   administração (ADR 0013), e a casa de verdade (as áreas, as entidades e as cenas).
3. **O banco local:** as tabelas do esquema `avx` no Postgres da Central (`central/postgres/`) e o armazém que as usa,
   no lugar do armazém na memória.
4. **O App AVX na Central de verdade:** a `CentralReal` do `app/js/central.js`, que fala com a porta da integração.

O mordomo (a conversa, a foto de agora e o consentimento) entra com o PR 17 do
[plano](../../docs/planos/projeto-inteiro.md); até lá, esses pedidos respondem que o mordomo ainda não está ligado.

## O que tem

| Arquivo | O que é |
| --- | --- |
| [`custom_components/avx/nucleo/regras.py`](custom_components/avx/nucleo/regras.py) | Os valores da entrada num lugar só: quanto vale cada código, as tentativas, a espera e o prazo sem uso (os das Q-207, Q-208 e Q-211 até a resposta) |
| [`custom_components/avx/nucleo/entrada.py`](custom_components/avx/nucleo/entrada.py) | A entrada do celular: o código, a chave, as tentativas erradas, tirar a pessoa e o fim do acesso do instalador |
| [`custom_components/avx/nucleo/papeis.py`](custom_components/avx/nucleo/papeis.py) | Quem pode o quê, pedido por pedido, e o acesso de fora só dos adultos |
| [`custom_components/avx/nucleo/integracao.py`](custom_components/avx/nucleo/integracao.py) | O caminho de cada pedido do contrato e o que vem do servidor pelo túnel |
| [`custom_components/avx/nucleo/casa.py`](custom_components/avx/nucleo/casa.py) | O que o núcleo pede ao Home Assistant (a casa de verdade vem no PR 2 acima) |
| [`custom_components/avx/nucleo/armazem.py`](custom_components/avx/nucleo/armazem.py) | O armazém na memória, que diz o que o do Postgres local vai fazer |
| [`custom_components/avx/nucleo/relogio.py`](custom_components/avx/nucleo/relogio.py) | O relógio de verdade e o fixo, dos testes |
| [`custom_components/avx/porta.py`](custom_components/avx/porta.py) | A porta própria: entrar, os pedidos com a chave, ouvir a casa e o caminho só do servidor, que chega pelo túnel com a chave dele |
| [`custom_components/avx/ha_mapa.py`](custom_components/avx/ha_mapa.py) | A tradução, com testes: a entidade do Home Assistant vira o aparelho do contrato, o comando vira o serviço, e a cena do `scenes.yaml` vira a cena de entrega |
| [`custom_components/avx/ha.py`](custom_components/avx/ha.py) | A casa de verdade: lê as áreas, as entidades e as cenas do Home Assistant e chama os serviços dele |
| [`custom_components/avx/__init__.py`](custom_components/avx/__init__.py) e [`manifest.json`](custom_components/avx/manifest.json) | O componente `avx`: lê o bloco `avx:` do `configuration.yaml`, liga tudo e abre a porta com o certificado |
| [`testes/`](testes/base.py) | A casa falsa e os testes |

## O que o núcleo já faz

- **A entrada:** o código de entrega (1 hora, DEC-111), o do convite (7 dias, DEC-096) e o do instalador, cada um para
  um celular e para uma entrada só, uma entrada por vez; o código novo para o mesmo celular substitui o anterior. A
  Central guarda só o resumo do código e da chave, nunca os dois.
- **Errar o código:** conta por celular e pela Central inteira e pede a espera, sempre com a mesma resposta (Q-208).
- **A saída:** tirar a pessoa (só o titular, e a casa fica com pelo menos um titular), a entrega ao titular fecha o
  instalador (DEC-030) com os códigos dele, quem sai leva os convites que deixou pendentes, o entregar a casa apaga
  tudo o que é das pessoas, e a entrada sem uso sai (Q-207).
- **Os pedidos:** o estado da casa filtrado pelo papel, os aparelhos, as cenas (ligar, ligar em parte, a porta com o
  sim, criar, mudar e apagar por origem, as favoritas e o sim do titular à cena do mordomo), a porta, o alarme, a
  sirene, o teste do instalador (que volta a porta e o alarme como estavam), renomear, e convidar e tirar no formato
  que o App AVX manda. Um pedido com dados estranhos volta recusado, sem derrubar a integração.
- **O acesso de fora:** só os adultos, com a mensalidade, e o papel que o portão pergunta.

O que ainda responde "ainda não está ligado nesta Central": desfazer o que a casa fez, responder a um aviso e os
outros ajustes (as regras, os avisos, os consentimentos, o que o mordomo lembra), que precisam do banco local (PR 3
acima), e o mordomo (PR 17).

**O estado da casa ainda não está completo:** ele traz a pessoa, a rede, a mensalidade, os ambientes, as cenas, as
favoritas, a segurança e a situação do mordomo, mas ainda não traz o que os Ajustes leem (a Central, os
consentimentos, o que o mordomo lembra, as pessoas e os convites) nem os avisos e "A casa agiu". Eles chegam com o
banco local (PR 3), antes da `CentralReal` (PR 4).

## A porta

- **Dentro de casa ou fora** se decide pelo endereço de quem pede: o que chega pelo túnel (100.64.0.0/10) é de fora,
  pelo portão; o resto é da rede da casa. Nenhum cabeçalho decide isso.
- **O caminho do servidor** (a mensalidade, a internet, os códigos do administrador e do instalador, o fim do
  instalador, o entregar a casa e o papel que o portão pergunta) só aceita quem chega pelo túnel com a chave do
  servidor, que fica só no `secrets.yaml` da Central (`avx_chave_servidor`).
- **O App AVX** chega de `app.avxautomacao.com.br` (DEC-137): a porta só aceita essa origem no navegador.
- **Até o banco local** (o passo 3), o armazém é na memória: reiniciar a Central apaga as entradas e as cenas da
  família. Serve para a bancada e a casa de teste, nunca para a casa de um cliente.

## Como rodar os testes

Da raiz do repositório, com o Python 3.9 ou mais novo (a Action usa o que vem na máquina do GitHub), sem instalar
nada:

```bash
python3 -m unittest discover -s central/integracao/testes -t central/integracao -v
```

Sem o aiohttp, os testes da porta são pulados; para rodá-los, num ambiente à parte:
`python3 -m venv /tmp/venv && /tmp/venv/bin/pip install aiohttp==3.11.18` e o mesmo comando com `/tmp/venv/bin/python`.

Nenhum teste depende da hora, do dia ou da rede: o relógio é fixo, e a casa é falsa (ADR 0016).

## O que só a casa de teste confere

Fica para a casa de teste, com o Jean, sem travar o código: os cinco itens do
[`integracao.md`](../../docs/fluxo/integracao.md), seção 5 (a integração no Home Assistant OS, os nomes do Home
Assistant no App AVX, a entrada do titular num iPhone e num Android, o App AVX avisado quando a casa muda e a casa sem
internet). E mais, deste passo:

1. Copiar a pasta `custom_components/avx` para `/config/custom_components/avx` da Central, ligar o bloco `avx:` do
   `configuration.yaml` e ver o Home Assistant subir com a integração.
2. A porta 8124 aberta só para a rede da casa e para o túnel, com o certificado, e a 8123 fora do alcance do servidor
   (as regras do túnel, ADR 0013).
3. Os aparelhos da casa de teste aparecendo com o tipo certo: a luz, a cortina, o clima e a TV. A tomada
   (AVX-Socket) ainda não tem tipo no contrato do App AVX e não aparece.
4. Uma cena de entrega montada pelo App AVX do instalador aparecendo no `scenes.yaml` e na tela de cenas do Home
   Assistant.
5. A fechadura, o alarme e a sirene da casa de teste: se o alarme pede uma senha para armar (este passo arma sem
   senha), e a sirene desligada pela titular (que só fica guardada com o banco local, o passo 3).
