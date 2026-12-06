"""A integração da AVX no Home Assistant (DEC-121), para as sessões do Claude e para quem confere os PRs.

O componente `avx` do Home Assistant da Central. Ele liga o núcleo (nucleo/, Python puro e testado) à casa de verdade
(ha.py) e abre a porta própria da integração (porta.py), separada da tela de administração do Home Assistant
(ADR 0013). O fluxo é o docs/fluxo/integracao.md; como testar num Home Assistant de verdade está no LEIA-ME
desta pasta.

No configuration.yaml da Central (os valores vêm do secrets.yaml, nunca do repositório):

    avx:
      chave_servidor: !secret avx_chave_servidor
      nome_casa: !secret avx_nome_casa
      codigo_central: AVX-0000          # o código desta Central (DEC-132), o do nome dela; vai no link da mensagem
      banco: !secret avx_banco_url
      porta: 8124
      certificado: /ssl/fullchain.pem
      chave_certificado: /ssl/privkey.pem
      chave_mordomo: !secret avx_chave_mordomo   # opcional, só na bancada: numa casa, a chave do mordomo (DEC-146)
                                                 # vem do servidor, pelo túnel, e fica no .storage (DEC-218)
      modelo_mordomo: gpt-6-luna                  # opcional (DEC-215)

O Home Assistant só lê este arquivo quando o componente é carregado: os imports dele ficam dentro das funções, para o
núcleo e os testes rodarem sem o Home Assistant instalado.
"""

DOMINIO = "avx"
PORTA = 8124


async def async_setup(hass, config):
    import logging
    import ssl

    import voluptuous as vol
    from aiohttp import web
    from homeassistant.const import EVENT_HOMEASSISTANT_STOP, EVENT_STATE_CHANGED
    from homeassistant.core import callback
    from homeassistant.helpers import config_validation as cv

    from .ha import DOMINIOS_DA_CASA, CasaHomeAssistant
    from . import banco
    from .nucleo.armazem import ArmazemMemoria
    from .nucleo.integracao import Integracao
    from .nucleo.relogio import Relogio
    from .porta import criar_app

    log = logging.getLogger(__name__)
    esquema = vol.Schema({
        vol.Required("chave_servidor"): cv.string,
        vol.Optional("nome_casa", default=""): cv.string,
        vol.Optional("codigo_central", default=""): vol.Any("", vol.Match(r"^AVX-[0-9]{4,6}$")),
        vol.Optional("banco"): cv.string,
        vol.Optional("porta", default=PORTA): cv.port,
        vol.Optional("certificado"): cv.string,
        vol.Optional("chave_certificado"): cv.string,
        vol.Optional("chave_mordomo"): cv.string,
        vol.Optional("modelo_mordomo"): cv.string,
    })
    if DOMINIO not in config:
        return True
    conf = esquema(config[DOMINIO])
    if len(conf["chave_servidor"]) < 32 or conf["chave_servidor"] == "TROCAR":
        log.error("A chave do servidor da AVX está curta ou é a do modelo: a integração da AVX não sobe.")
        return False

    # O banco local (o esquema avx do Postgres da Central), com as tabelas em dia ao subir. Sem ele, só na bancada, o
    # armazém é na memória: reiniciar apaga as entradas e as cenas da família.
    if conf.get("banco"):
        # O que lê o disco (os arquivos de sql/ e o próprio asyncpg) roda fora do loop do Home Assistant
        import importlib
        await hass.async_add_executor_job(importlib.import_module, "asyncpg")
        textos = await hass.async_add_executor_job(banco.ler_sql)
        pool = await banco.abrir(conf["banco"], textos)
        armazem = banco.ArmazemPostgres(pool)
    else:
        pool = None
        armazem = ArmazemMemoria()
        log.warning("A integração da AVX está sem o banco local: só para a bancada, nunca numa casa.")
    integracao = Integracao(CasaHomeAssistant(hass), armazem, Relogio(), nome_casa=conf["nome_casa"],
                            codigo_central=conf["codigo_central"])
    hass.data[DOMINIO] = integracao
    # O mordomo fala direto com a OpenAI, com a chave desta casa (DEC-136, DEC-146), nunca no log. A chave vem do
    # servidor, pelo túnel, e fica no .storage do Home Assistant, só legível pelo próprio Home Assistant (DEC-218); a do
    # secrets.yaml (chave_mordomo) vale só na bancada, quando o servidor nunca mandou nenhuma.
    from homeassistant.helpers.aiohttp_client import async_get_clientsession
    from homeassistant.helpers.storage import Store

    from .cerebro_openai import MODELO, CerebroOpenAI
    sessao_http = async_get_clientsession(hass)
    modelo = conf.get("modelo_mordomo") or MODELO
    guardada = Store(hass, 1, "avx_mordomo", private=True)

    class Chaveiro:
        async def ler(self):
            dados = await guardada.async_load()
            return dados.get("chave") if isinstance(dados, dict) else None

        async def guardar(self, chave):
            if chave:
                await guardada.async_save({"chave": chave})
            else:
                await guardada.async_remove()

    integracao.mordomo.chaveiro = Chaveiro()
    integracao.mordomo.fazer_cerebro = lambda chave: CerebroOpenAI(sessao_http, chave, modelo)
    chave = await integracao.mordomo.chaveiro.ler() or conf.get("chave_mordomo")
    if chave:
        integracao.mordomo.cerebro = integracao.mordomo.fazer_cerebro(chave)

    @callback
    def mudou(evento):
        # No loop do Home Assistant (o @callback), nunca numa thread à parte: as filas do ouvir são do loop
        entidade = evento.data.get("entity_id", "")
        if entidade.split(".", 1)[0] in DOMINIOS_DA_CASA:
            integracao.mudou()
    hass.bus.async_listen(EVENT_STATE_CHANGED, mudou)

    contexto = None
    if conf.get("certificado") and conf.get("chave_certificado"):
        def carregar():
            ctx = ssl.create_default_context(ssl.Purpose.CLIENT_AUTH)
            ctx.load_cert_chain(conf["certificado"], conf["chave_certificado"])
            return ctx
        contexto = await hass.async_add_executor_job(carregar)
    else:
        log.warning("A porta da AVX está sem o certificado: só a rede da casa, só para a bancada.")

    # O certificado é lido ao subir: quando o servidor manda o renovado, a Central reinicia (central/integracao/LEIA-ME).
    runner = web.AppRunner(criar_app(integracao, conf["chave_servidor"], com_tls=contexto is not None),
                           shutdown_timeout=2)
    await runner.setup()
    await web.TCPSite(runner, port=conf["porta"], ssl_context=contexto).start()

    async def parar(_evento):
        await runner.cleanup()
        if pool:
            await pool.close()
    hass.bus.async_listen_once(EVENT_HOMEASSISTANT_STOP, parar)
    return True
