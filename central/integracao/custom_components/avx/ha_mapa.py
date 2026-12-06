"""Como o Home Assistant vira a casa do App AVX, e o comando do App AVX vira o serviço do Home Assistant
(docs/fluxo/integracao.md, seção 3: o ambiente é a área, o aparelho é a entidade, a cena de entrega é a cena).

Funções puras, sem importar o Home Assistant, para os testes rodarem em qualquer máquina. Cada estado chega como
(entity_id, state, attributes), o que o Home Assistant guarda de cada entidade.
"""

# O domínio da entidade no Home Assistant e o tipo de aparelho do contrato (app/js/central.js), com o artigo que as
# frases usam ("A luz não respondeu").
TIPOS = {"light": ("luz", "a"), "cover": ("cortina", "a"), "media_player": ("tv", "a")}
INDISPONIVEL = ("unavailable", "unknown")


def dominio(entity_id: str) -> str:
    return entity_id.split(".", 1)[0]


def aparelho(entity_id, nome, state, atributos):
    """Um aparelho do contrato, ou None quando o domínio não é de aparelho (o clima é à parte, veja clima())."""
    tipo = TIPOS.get(dominio(entity_id))
    if not tipo:
        return None
    a = {"id": entity_id, "nome": nome, "tipo": tipo[0], "artigo": tipo[1], "responde": state not in INDISPONIVEL}
    if tipo[0] == "luz":
        a["ligado"] = state == "on"
        if atributos.get("brightness") is not None:
            a["brilho"] = max(1, round(atributos["brightness"] * 100 / 255)) if state == "on" else 0
    elif tipo[0] == "cortina":
        a["aberta"] = state in ("open", "opening")
    elif tipo[0] == "tv":
        a["ligado"] = state not in ("off", "standby") + INDISPONIVEL
    return a


def clima(entity_id, state, atributos):
    return {"id": entity_id, "ligado": state not in ("off",) + INDISPONIVEL,
            "temperatura": atributos.get("temperature"), "responde": state not in INDISPONIVEL}


def presenca(states):
    """Tem alguém no ambiente: algum sensor de presença ou de movimento dele está ligado."""
    return any(s == "on" and a.get("device_class") in ("occupancy", "presence", "motion") for s, a in states)


def servicos(entity_id, comando):
    """O comando do contrato ({ ligado } | { brilho } | { temperatura } | { aberta }) → [(domínio, serviço, dados)]."""
    d = dominio(entity_id)
    alvo = {"entity_id": entity_id}
    if d == "light":
        if comando.get("ligado") is False:
            return [("light", "turn_off", alvo)]
        dados = dict(alvo)
        if "brilho" in comando:
            dados["brightness_pct"] = comando["brilho"]
        return [("light", "turn_on", dados)]
    if d == "cover" and "aberta" in comando:
        return [("cover", "open_cover" if comando["aberta"] else "close_cover", alvo)]
    if d == "climate":
        lista = []
        if "ligado" in comando:
            lista.append(("climate", "turn_on" if comando["ligado"] else "turn_off", alvo))
        if "temperatura" in comando:
            lista.append(("climate", "set_temperature", {**alvo, "temperature": comando["temperatura"]}))
        return lista
    if d == "media_player" and "ligado" in comando:
        return [("media_player", "turn_on" if comando["ligado"] else "turn_off", alvo)]
    return []


def alarme(state):
    if state == "triggered":
        return "disparado"
    # "arming" é o alarme armando (o tempo para sair de casa): para quem olha, já está armado
    return "armado" if str(state).startswith("armed") or state == "arming" else "desarmado"


def cena_de_entrega(config):
    """Uma cena do scenes.yaml do Home Assistant ({id, name, entities: {entity_id: {state, brightness, ...}}}) → a
    cena de entrega do contrato ({id, nome, estados})."""
    estados = []
    for entity_id, alvo in (config.get("entities") or {}).items():
        alvo = alvo if isinstance(alvo, dict) else {"state": alvo}
        d, e = dominio(entity_id), {"id": entity_id}
        estado = alvo.get("state")
        if d in ("light", "media_player", "climate"):
            e["ligado"] = estado not in ("off", "standby")
        if d == "light" and alvo.get("brightness") is not None:
            e["brilho"] = round(alvo["brightness"] * 100 / 255)
        if d == "cover":
            e["aberta"] = estado == "open"
        if d == "climate" and alvo.get("temperature") is not None:
            e["temperatura"] = alvo["temperature"]
        estados.append(e)
    return {"id": str(config.get("id") or ""), "nome": str(config.get("name") or ""), "estados": estados}


def cena_para_o_home_assistant(cena, modos=None):
    """A cena de entrega do contrato → o formato do scenes.yaml (o contrário de cena_de_entrega).

    Toda entidade vai com um "state" de texto, ou fica de fora: o Home Assistant recusa o scenes.yaml inteiro quando
    uma entidade não tem estado. modos: o modo atual de cada clima ({entity_id: "cool"}), para o clima ligado.
    """
    entidades = {}
    for e in cena["estados"]:
        d, alvo = dominio(e["id"]), {}
        if d == "light":
            if e.get("ligado") is False:
                alvo["state"] = "off"
            elif e.get("ligado") is True or "brilho" in e:
                alvo["state"] = "on"
                if "brilho" in e:
                    alvo["brightness"] = max(1, round(e["brilho"] * 255 / 100))
        elif d == "cover" and "aberta" in e:
            alvo["state"] = "open" if e["aberta"] else "closed"
        elif d == "media_player" and "ligado" in e:
            alvo["state"] = "on" if e["ligado"] else "off"
        elif d == "climate":
            if e.get("ligado") is False:
                alvo["state"] = "off"
            elif (e.get("ligado") is True or "temperatura" in e) and (modos or {}).get(e["id"]):
                # O clima só tem o estado "off" ou um modo: ligado, a cena guarda o modo atual dele
                alvo["state"] = modos[e["id"]]
                if "temperatura" in e:
                    alvo["temperature"] = e["temperatura"]
        if alvo.get("state"):
            entidades[e["id"]] = alvo
    return {"id": cena["id"], "name": cena["nome"], "entities": entidades}


# As regras da instalação (J2): cada uma é uma automação do automations.yaml. O instalador escreve na descrição dela
# as três partes, uma por linha, como o App AVX mostra: "Quando: ...", "Se: ..." e "Faça: ..." (central/integracao/
# LEIA-ME.md). Uma descrição sem as partes vira o "quando", inteira.
_PARTES = {"quando": "quando", "se": "se", "faca": "faca", "faça": "faca"}


def regra(config, estado):
    """Uma automação do automations.yaml e o estado da entidade dela → a regra do contrato (app/js/central.js)."""
    partes = {"quando": "", "se": "", "faca": ""}
    descricao = str(config.get("description") or "").strip()
    soltas = []
    for linha in descricao.splitlines():
        chave, _, resto = linha.partition(":")
        k = _PARTES.get(chave.strip().lower())
        if k and resto.strip():
            partes[k] = resto.strip()
        elif linha.strip():
            soltas.append(linha.strip())
    if not any(partes.values()):
        partes["quando"] = " ".join(soltas)
    return {"id": str(config["id"]), "nome": str(config.get("alias") or config["id"]), "origem": "instalacao",
            "ligada": estado == "on", "responde": estado not in (None, *INDISPONIVEL), **partes}
