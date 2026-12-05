"""A porta própria da integração da AVX (docs/fluxo/integracao.md, seções 1 e 2; ADR 0013).

Um servidor web pequeno (aiohttp, o mesmo que o Home Assistant usa), numa porta só da integração, separada da tela
de administração do Home Assistant. O App AVX chega a ela direto, pela rede da casa, ou pelo portão do servidor da
AVX, pelo túnel. Por ela:

- POST /avx/v1/entrar             o celular e o código → a chave da entrada (sem chave)
- POST /avx/v1/pedido/<pedido>    um pedido do contrato (app/js/central.js), com "Authorization: Bearer <chave>" e
                                  { "args": [...] }, na ordem dos argumentos do contrato
- GET  /avx/v1/ouvir              avisa quando a casa muda: uma linha "mudou" a cada mudança, enquanto a ligação dura
- POST /avx/v1/servidor/<o quê>   o que só o servidor da AVX pede (a mensalidade, os códigos do administrador, o fim
                                  do instalador, o entregar a casa e o papel que o portão pergunta), com a chave do
                                  servidor, que fica só no secrets.yaml da Central

Dentro de casa ou fora: o pedido que chega pelo túnel (os endereços 100.64.0.0/10 do Headscale) é de fora, pelo
portão; o resto é da rede da casa. Nenhum cabeçalho do pedido decide isso, para ninguém se passar por outro caminho.
"""

import hmac
import ipaddress
import json

from aiohttp import web

TUNEL = ipaddress.ip_network("100.64.0.0/10")
ORIGEM_DO_APP = "https://app.avxautomacao.com.br"   # as telas vêm daqui (DEC-137)
TAMANHO_MAXIMO = 64 * 1024                           # um pedido do App AVX é pequeno; a voz vem com o mordomo (PR 17)
SERVIDOR = ("mensalidade", "internet", "codigo", "fechar-instalador", "entregar-casa", "papel")


def _via(request) -> str:
    try:
        return "fora" if ipaddress.ip_address(request.remote or "") in TUNEL else "casa"
    except ValueError:
        return "casa"


def _resposta(dados, status=200):
    return web.json_response(dados, status=status, headers=_cors())


def _cors():
    return {"Access-Control-Allow-Origin": ORIGEM_DO_APP, "Vary": "Origin",
            "Access-Control-Allow-Headers": "Authorization, Content-Type",
            "Access-Control-Allow-Methods": "GET, POST", "Cache-Control": "no-store"}


async def _json(request):
    try:
        dados = await request.json()
    except (json.JSONDecodeError, UnicodeDecodeError, ValueError):
        return None
    return dados if isinstance(dados, dict) else None


def _chave(request):
    cabecalho = request.headers.get("Authorization", "")
    return cabecalho[7:].strip() if cabecalho.startswith("Bearer ") else ""


def criar_app(integracao, chave_servidor: str) -> web.Application:
    """O aplicativo da porta. chave_servidor vem do secrets.yaml; sem ela, o caminho do servidor fica fechado."""
    app = web.Application(client_max_size=TAMANHO_MAXIMO)

    async def opcoes(request):
        return web.Response(status=204, headers=_cors())

    async def entrar(request):
        dados = await _json(request)
        if not dados:
            return _resposta({"ok": False, "motivo": "O pedido veio incompleto."}, 400)
        return _resposta(await integracao.entrar(str(dados.get("celular", "")), str(dados.get("codigo", ""))))

    async def pedido(request):
        dados = await _json(request)
        if dados is None:
            return _resposta({"ok": False, "motivo": "O pedido veio incompleto."}, 400)
        r = await integracao.pedido(_chave(request), request.match_info["pedido"], dados.get("args", []),
                                    via=_via(request))
        return _resposta(r, 401 if r.get("entrar") else 200)

    async def ouvir(request):
        papel = await integracao.papel_da_chave(_chave(request))
        if not papel or (_via(request) == "fora" and not integracao.pode_de_fora(papel)):
            return _resposta({"ok": False, "motivo": "Entre de novo com o seu celular.", "entrar": True}, 401)
        resposta = web.StreamResponse(headers={**_cors(), "Content-Type": "text/plain; charset=utf-8"})
        await resposta.prepare(request)
        fila = integracao.nova_fila()
        try:
            while True:
                await fila.get()
                await resposta.write(b"mudou\n")
        finally:
            integracao.largar_fila(fila)

    async def servidor(request):
        recebida = _chave(request)
        if _via(request) != "fora" or not chave_servidor or not hmac.compare_digest(recebida, chave_servidor):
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
        if oque == "papel":
            return _resposta({"ok": True, "papel": await integracao.papel_da_chave(str(dados.get("chave", "")))})
        return _resposta({"ok": False, "motivo": "Esse pedido não existe."}, 404)

    app.router.add_route("OPTIONS", "/{caminho:.*}", opcoes)
    app.router.add_post("/avx/v1/entrar", entrar)
    app.router.add_post("/avx/v1/pedido/{pedido}", pedido)
    app.router.add_get("/avx/v1/ouvir", ouvir)
    app.router.add_post("/avx/v1/servidor/{oque}", servidor)
    return app
