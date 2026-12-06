"""Quem pode o quê: a coluna "Quem pode" do docs/fluxo/integracao.md, seção 3, papel por papel (DEC-026, DEC-034).

A Central é a trava: o App AVX nunca decide sozinho o que alguém pode fazer.
"""

TITULAR, MORADOR, LIMITES, INSTALADOR = "titular", "morador", "limites", "instalador"
PAPEIS = (TITULAR, MORADOR, LIMITES, INSTALADOR)

# Cada pedido do contrato (app/js/central.js) e os papéis que podem fazê-lo. O detalhe (o ambiente liberado, a origem
# da cena, quem recebe o aviso) é conferido depois, no próprio pedido.
PODE = {
    "estado": {TITULAR, MORADOR, LIMITES, INSTALADOR},
    "aparelho": {TITULAR, MORADOR, LIMITES, INSTALADOR},
    "ligarCena": {TITULAR, MORADOR, LIMITES, INSTALADOR},
    "salvarCena": {TITULAR, MORADOR, INSTALADOR},          # o com limites não cria cenas (DEC-026)
    "apagarCena": {TITULAR, MORADOR, INSTALADOR},
    "favorita": {TITULAR, MORADOR, LIMITES},                # as favoritas são de cada pessoa (DEC-150)
    "sozinha": {TITULAR},                                   # DEC-019
    "porta": {TITULAR, MORADOR},                            # DEC-026, DEC-153
    "alarme": {TITULAR, MORADOR},
    "testar": {INSTALADOR},                                 # DEC-030
    "sirene": {TITULAR},                                    # DEC-154, DEC-158
    "pedirFoto": {TITULAR, MORADOR, LIMITES},               # com o consentimento (DEC-166, DEC-052)
    "renomear": {TITULAR},                                  # DEC-048
    "desfazer": {TITULAR, MORADOR},                         # quem vê "A casa agiu" (DEC-044)
    "responderAviso": {TITULAR, MORADOR, LIMITES},
    "ajustar": {TITULAR, MORADOR, LIMITES, INSTALADOR},     # cada ajuste confere o dele
    "consentirMordomo": {TITULAR, MORADOR, LIMITES},        # o instalador não tem mordomo (DEC-034)
    "pedir": {TITULAR, MORADOR, LIMITES},
    "responderMordomo": {TITULAR, MORADOR, LIMITES},
    "apagarConversa": {TITULAR, MORADOR, LIMITES},          # cada um, a dele (DEC-169)
}

# Os ajustes (J) que já estão no núcleo e quem pode cada um (a árvore, J1). O "entregar a casa" (J8) é um pedido à
# AVX, com prazo (DEC-134): quem apaga a casa é o administrador, pelo túnel, e não um ajuste do App AVX.
PODE_AJUSTE = {
    "convidar": {TITULAR, MORADOR},                         # DEC-024; o com limites não convida (DEC-033)
    "tirar": {TITULAR},                                     # DEC-033
    "cancelar-convite": {TITULAR},                          # J1: o titular cancela (DEC-096)
    "reenviar-convite": {TITULAR, MORADOR},                 # J1: só quem convidou reenvia (DEC-096)
    "pessoa": {TITULAR},                                    # J1a: o papel, "com limites" e os ambientes (DEC-026)
    "titularidade": {TITULAR},                              # J1a: passar a titularidade (DEC-033)
    "regra": {TITULAR},                                     # J2: ligar e desligar (DEC-046)
    "aviso": {TITULAR, MORADOR},                            # J3: os avisos de cada um (DEC-040)
    "silencio": {TITULAR, MORADOR, LIMITES},                # J3: o silêncio de cada um (DEC-083)
    "lembrete": {TITULAR},                                  # J3: o lembrete da sirene e dos sensores (DEC-168)
    "consentimento": {TITULAR, MORADOR, LIMITES},           # J4 e, da criança, J1a: o limites só vê (DEC-072, DEC-167)
    "responsavel": {TITULAR},                               # J1a: quem é o responsável pela criança (DEC-167, DEC-173)
    "lembra-corrigir": {TITULAR, MORADOR},                  # J10: a própria lista; a da criança, o titular (DEC-087)
    "lembra-apagar": {TITULAR, MORADOR},
}

# Fora de casa, pelo portão: só os adultos (DEC-032). O instalador trabalha na casa (DEC-030).
PODE_DE_FORA = {TITULAR, MORADOR}


def pode(papel: str, pedido: str) -> bool:
    return papel in PODE.get(pedido, set())


def pode_mudar_cena(papel: str, origem: str) -> bool:
    """O titular muda todas; o morador, as da família; o instalador, as de entrega (DEC-030, DEC-151)."""
    if papel == TITULAR:
        return True
    if papel == MORADOR:
        return origem == "familia"
    if papel == INSTALADOR:
        return origem == "entrega"
    return False
