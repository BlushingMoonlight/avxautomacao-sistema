"""Os valores da entrada do celular, num lugar só (docs/fluxo/integracao.md, seção 2).

Os que vêm de uma decisão citam a DEC. Os que esperam o Jean citam a questão aberta e usam a sugestão dela até a
resposta: quando ele responder, muda só aqui.
"""

from datetime import timedelta

# Quanto tempo cada código vale antes de ser usado.
VALIDADE_CODIGO = {
    "entrega": timedelta(hours=1),     # DEC-111
    "convite": timedelta(days=7),      # DEC-096
    "instalador": timedelta(days=7),   # Q-211, até a resposta
}

# Errar o código (Q-208, até a resposta): tantas erradas seguidas no mesmo celular, ou na Central inteira, e depois
# a espera. A resposta é sempre a mesma, sem dizer se o celular está na casa.
TENTATIVAS_CELULAR = 5
TENTATIVAS_CENTRAL = 20
ESPERA = timedelta(minutes=15)

# A entrada que ninguém usa por tanto tempo sai sozinha (Q-207, até a resposta).
ENTRADA_SEM_USO = timedelta(days=365)

# Quantos algarismos tem o código (os 6 de sempre; as tentativas acima é que seguram quem tenta adivinhar).
ALGARISMOS_CODIGO = 6

# As favoritas de cada pessoa (DEC-067, DEC-150).
FAVORITAS_MAX = 4

MOTIVO_CODIGO = "O código não confere. Confira o celular e o código e tente de novo."
MOTIVO_ESPERA = "Foram muitas tentativas. Espere 15 minutos e tente de novo."
