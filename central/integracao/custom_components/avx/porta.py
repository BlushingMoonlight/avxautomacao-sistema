"""A porta própria da integração da AVX (docs/fluxo/integracao.md, seções 1 e 2; ADR 0013).

Um servidor web pequeno (aiohttp, o mesmo que o Home Assistant usa), numa porta só da integração, separada da tela
de administração do Home Assistant. O App AVX chega a ela direto, pela rede da casa, ou pelo portão do servidor da
AVX, pelo túnel. Por ela:

- POST /avx/v1/entrar             o celular e o código → a chave da entrada (sem chave)
- POST /avx/v1/pedido/<pedido>    um pedido do contrato (app/js/central.js), com "Authorization: Bearer <chave>" e
                                  { "args": [...] }, na ordem dos argumentos do contrato
- GET  /avx/v1/ouvir              avisa quando a casa muda: uma linha "mudou" a cada mudança, enquanto a ligação dura
- POST /avx/v1/servidor/<o quê>   o que só o servidor da AVX pede (a mensalidade, os códigos do administrador, o fim
                                  do instalador, o entregar a casa, o papel de uma chave, a chave do mordomo e o WhatsApp), com a chave do
                                  servidor, que fica só no secrets.yaml da Central

Dentro de casa ou fora, pela lista do que é aceito: o pedido que chega pelo túnel (os endereços do Headscale,
100.64.0.0/10 e fd7a:115c:a1e0::/48) é de fora, pelo portão; o que chega de um endereço da rede da casa (privado ou
local) é de dentro; qualquer outro endereço é recusado. Nenhum cabeçalho do pedido decide isso. Sem o certificado (só
na bancada), o caminho de fora e o do servidor ficam fechados.
"""

import asyncio
import hmac
import ipaddress
import json

from aiohttp import web

TUNEL = (ipaddress.ip_network("100.64.0.0/10"), ipaddress.ip_network("fd7a:115c:a1e0::/48"))
# A rede interna dos complementos do Home Assistant OS: um complemento de proxy ou de túnel faria a internet parecer a
# rede da casa. Ela não é a casa, e é recusada.
COMPLEMENTOS = ipaddress.ip_network("172.30.32.0/23")
SINAL_DE_VIDA = 25          # segundos entre as linhas de sinal de vida do ouvir, que também derrubam ligação morta
OUVINTES_POR_CHAVE = 4
OUVINTES_NO_TOTAL = 50
ORIGEM_DO_APP = "https://app.avxautomacao.com.br"   # as telas vêm daqui (DEC-137)
TAMANHO_MAXIMO = 64 * 1024                           # um pedido do App AVX é pequeno
VOZ_MAXIMA = 2 * 1024 * 1024                         # o pedido ao mordomo leva a voz, até 60 segundos (DEC-217)
CAMINHO_DA_VOZ = "/avx/v1/pedido/pedir"
CAMINHO_DO_WHATSAPP = "/avx/v1/servidor/whatsapp"   # a mensagem de voz do WhatsApp, pelo n8n (DEC-219)
SERVIDOR = ("mensalidade", "internet", "codigo", "fechar-instalador", "entregar-casa", "papel", "chave-mordomo",
            "whatsapp")


def _via(request):
    """ "fora" (o túnel), "casa" (a rede da casa) ou None (recusado)."""
    try:
        ip = ipaddress.ip_address(request.remote or "")
    except ValueError:
        return None
    if getattr(ip, "ipv4_mapped", None):
        ip = ip.ipv4_mapped
    if any(ip in rede for rede in TUNEL if rede.version == ip.version):
        return "fora"
    if ip.version == 4 and ip in COMPLEMENTOS:
        return None
    if ip.is_private or ip.is_link_local:
        return "casa"
    return None


def _resposta(dados, status=200):
    return web.json_response(dados, status=status, headers=_cors())


def _cors():
    return {"Access-Control-Allow-Origin": ORIGEM_DO_APP, "Vary": "Origin",
            "Access-Control-Allow-Headers": "Authorization, Content-Type",
            "Access-Control-Allow-Methods": "GET, POST", "Access-Control-Max-Age": "600",
            "Access-Control-Allow-Private-Network": "true", "Cache-Control": "no-store"}

RECUSADO = {"ok": False, "motivo": "Este caminho não chega a esta Central."}


def _limite(request):
    return VOZ_MAXIMA if request.path in (CAMINHO_DA_VOZ, CAMINHO_DO_WHATSAPP) else TAMANHO_MAXIMO


@web.middleware
async def _tamanho(request, handler):
    """Só o pedido ao mordomo passa de 64 KB (a voz); os outros caminhos continuam pequenos."""
    if request.content_length is not None and request.content_length > _limite(request):
        return web.json_response({"ok": False, "motivo": "O pedido é grande demais."}, status=413)
    return await handler(request)


async def _json(request):
    try:
        if len(await request.read()) > _limite(request):           # o corpo sem tamanho declarado
            return None
        dados = await request.json()
    except (json.JSONDecodeError, UnicodeDecodeError, ValueError):
        return None
    return dados if isinstance(dados, dict) else None


def _chave(request):
    cabecalho = request.headers.get("Authorization", "")
    return cabecalho[7:].strip() if cabecalho.startswith("Bearer ") else ""


def criar_app(integracao, chave_servidor: str, com_tls: bool = True, sinal_de_vida=SINAL_DE_VIDA) -> web.Application:
    """O aplicativo da porta. chave_servidor vem do secrets.yaml; sem ela, o caminho do servidor fica fechado. Sem o
    certificado (com_tls falso, só na bancada), o caminho de fora e o do servidor ficam fechados."""
    app = web.Application(client_max_size=VOZ_MAXIMA, middlewares=[_tamanho])
    ouvintes = {}   # resumo da chave -> quantas ligações abertas

    def caminho(request):
        via = _via(request)
        return None if via == "fora" and not com_tls else via

    async def opcoes(request):
        return web.Response(status=204, headers=_cors())

    async def entrar(request):
        via = caminho(request)
        if not via:
            return _resposta(RECUSADO, 403)
        dados = await _json(request)
        if not dados:
            return _resposta({"ok": False, "motivo": "O pedido veio incompleto."}, 400)
        return _resposta(await integracao.entrar(str(dados.get("celular", "")), str(dados.get("codigo", "")),
                                                 via=via))

    async def pedido(request):
        via = caminho(request)
        if not via:
            return _resposta(RECUSADO, 403)
        dados = await _json(request)
        if dados is None:
            return _resposta({"ok": False, "motivo": "O pedido veio incompleto."}, 400)
        r = await integracao.pedido(_chave(request), request.match_info["pedido"], dados.get("args", []), via=via)
        return _resposta(r, 401 if r.get("entrar") else 200)

    async def ouvir(request):
        via = caminho(request)
        if not via:
            return _resposta(RECUSADO, 403)
        chave = _chave(request)
        papel = await integracao.papel_da_chave(chave)
        if not papel:
            return _resposta({"ok": False, "motivo": "Entre de novo com o seu celular.", "entrar": True}, 401)
        if not integracao.pode_ouvir(papel, via):
            # A chave vale, mas não de fora (sem a mensalidade, o morador com limites): o App AVX tenta por dentro (DEC-201)
            return _resposta({"ok": False, "motivo": "O acesso de fora não está liberado.", "por": "fora"}, 403)
        if ouvintes.get(chave, 0) >= OUVINTES_POR_CHAVE or sum(ouvintes.values()) >= OUVINTES_NO_TOTAL:
            return _resposta({"ok": False, "motivo": "A Central está ocupada. Tente de novo daqui a pouco."}, 429)
        ouvintes[chave] = ouvintes.get(chave, 0) + 1
        fila = integracao.nova_fila()
        try:
            resposta = web.StreamResponse(headers={**_cors(), "Content-Type": "text/plain; charset=utf-8"})
            await resposta.prepare(request)
            while True:
                try:
                    await asyncio.wait_for(fila.get(), sinal_de_vida)
                    linha = b"mudou\n"
                except asyncio.TimeoutError:
                    linha = b".\n"          # o sinal de vida, que o App AVX ignora
                # A cada volta, quem ouve ainda pode? Quem saiu, ou perdeu o acesso de fora, para de ouvir.
                if not integracao.pode_ouvir(await integracao.papel_da_chave(chave), via):
                    break
                await resposta.write(linha)
            return resposta
        finally:
            integracao.largar_fila(fila)
            ouvintes[chave] -= 1
            if not ouvintes[chave]:
                del ouvintes[chave]

    async def servidor(request):
        recebida = _chave(request).encode("utf-8")
        if caminho(request) != "fora" or not chave_servidor or not hmac.compare_digest(
                recebida, chave_servidor.encode("utf-8")):
            return _resposta({"ok": False, "motivo": "Só o servidor da AVX."}, 403)
        oque = request.match_info["oque"]
        dados = await _json(request) or {}
        if oque == "mensalidade":
            integracao.mensalidade = bool(dados.get("ativa"))
            integracao.mudou()
            return _resposta({"ok": True})
        if oque == "internet":
            integracao.internet = bool(dados.get("ligada"))
            integracao.mudou()
            return _resposta({"ok": True})
        if oque == "codigo":
            try:
                codigo = await integracao.gerar_codigo(str(dados.get("tipo", "")), str(dados.get("celular", "")),
                                                       str(dados.get("nome", "")), str(dados.get("papel", "")))
            except ValueError as erro:
                return _resposta({"ok": False, "motivo": str(erro)}, 400)
            return _resposta({"ok": True, "codigo": codigo})
        if oque == "fechar-instalador":
            await integracao.fechar_instalador()
            return _resposta({"ok": True})
        if oque == "entregar-casa":
            await integracao.entregar_casa()
            return _resposta({"ok": True})
        if oque == "chave-mordomo":
            # A chave da casa no projeto do mordomo (DEC-146, DEC-218): { "chave": "..." } liga, { "chave": null } apaga.
            # A resposta diz só se o mordomo ficou ligado; a chave nunca volta nem vai a log.
            try:
                ligado = await integracao.mordomo.trocar_chave(dados.get("chave"))
            except ValueError as erro:
                return _resposta({"ok": False, "motivo": str(erro)}, 400)
            integracao.mudou()
            return _resposta({"ok": True, "ligado": ligado})
        if oque == "whatsapp":
            # { celular, texto } ou { celular, voz: { audio, tipo } } → { conhecido, texto, foto? } (DEC-219)
            voz = dados.get("voz") if isinstance(dados.get("voz"), dict) else None
            return _resposta(await integracao.whatsapp(str(dados.get("celular") or ""),
                                                       str(dados.get("texto") or "")[:2000], voz))
        if oque == "papel":
            return _resposta({"ok": True, "papel": await integracao.papel_da_chave(str(dados.get("chave", "")))})
        return _resposta({"ok": False, "motivo": "Esse pedido não existe."}, 404)

    app.router.add_route("OPTIONS", "/{caminho:.*}", opcoes)
    app.router.add_post("/avx/v1/entrar", entrar)
    app.router.add_post("/avx/v1/pedido/{pedido}", pedido)
    app.router.add_get("/avx/v1/ouvir", ouvir)
    app.router.add_post("/avx/v1/servidor/{oque}", servidor)
    return app
