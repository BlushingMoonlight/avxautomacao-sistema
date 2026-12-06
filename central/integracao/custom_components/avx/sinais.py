"""Os sinais técnicos da Central (J7; docs/fluxo/dados.md, sinais_tecnicos; DEC-010, DEC-212): há quantos dias está
ligada, o espaço livre, a temperatura e a versão. Nada do que acontece na casa.

Lê só arquivos do sistema, sem biblioteca nova: o /proc/uptime (há quanto tempo a máquina ligou; num contêiner, é o
da máquina que o roda), o espaço da pasta do Home Assistant e a temperatura do processador em /sys/class/thermal. O
que não existe ali (a temperatura numa máquina virtual, por exemplo) volta None, e o App AVX mostra "Sem a medida".
Roda fora do laço do Home Assistant (lê arquivos), e os caminhos são parâmetros para os testes.
"""

import os
import shutil

from .nucleo import regras


def _dias_ligada(uptime):
    try:
        with open(uptime, encoding="ascii") as f:
            return int(float(f.read().split()[0]) // 86400)
    except (OSError, ValueError, IndexError):
        return None


def _temperatura(thermal):
    """A do processador: a zona "cpu-thermal" (a do Raspberry), senão a primeira que responde; em graus inteiros."""
    try:
        zonas = sorted(z for z in os.listdir(thermal) if z.startswith("thermal_zone"))
    except OSError:
        return None
    lidas = []
    for z in zonas:
        try:
            with open(os.path.join(thermal, z, "temp"), encoding="ascii") as f:
                graus = round(int(f.read().strip()) / 1000)
        except (OSError, ValueError):
            continue
        try:
            with open(os.path.join(thermal, z, "type"), encoding="ascii") as f:
                tipo = f.read().strip()
        except OSError:
            tipo = ""
        if tipo == "cpu-thermal":
            return graus
        lidas.append(graus)
    return lidas[0] if lidas else None


def ler(pasta, versao, uptime="/proc/uptime", thermal="/sys/class/thermal"):
    """{ligadaHa, espaco, espacoFolga, temperatura, temperaturaNormal, versao}; o que não se mede, None."""
    try:
        uso = shutil.disk_usage(pasta)
        espaco = round(uso.free * 100 / uso.total) if uso.total else None
        folga = espaco is not None and uso.free >= regras.ESPACO_MINIMO and espaco >= regras.ESPACO_MINIMO_PCT
    except OSError:
        espaco, folga = None, None
    temp = _temperatura(thermal)
    return {"ligadaHa": _dias_ligada(uptime), "espaco": espaco, "espacoFolga": folga if espaco is not None else None,
            "temperatura": temp, "temperaturaNormal": None if temp is None else temp < regras.TEMPERATURA_ALTA,
            "versao": versao or None}
