"""Os valores da entrada do celular, num lugar só (docs/fluxo/integracao.md, seção 2).

Cada valor cita a decisão de onde vem; mudar um valor é mudar só aqui.
"""

from datetime import timedelta

# Quanto tempo cada código vale antes de ser usado.
VALIDADE_CODIGO = {
    "entrega": timedelta(hours=1),     # DEC-111
    "convite": timedelta(days=7),      # DEC-096
    "instalador": timedelta(days=7),   # DEC-195
}

# Errar o código (DEC-195): tantas erradas seguidas no mesmo celular, ou na Central inteira, e depois
# a espera. A resposta é sempre a mesma, sem dizer se o celular está na casa.
TENTATIVAS_CELULAR = 5
TENTATIVAS_CENTRAL = 20
ESPERA = timedelta(minutes=15)

# A entrada vale enquanto a pessoa morar na casa (DEC-195): sem prazo por falta de uso. Ela sai quando a pessoa é
# tirada, na entrega da casa ou no fim do acesso do instalador.

# Quantos algarismos tem o código (os 6 de sempre; as tentativas acima é que seguram quem tenta adivinhar).
ALGARISMOS_CODIGO = 6

# As favoritas de cada pessoa (DEC-067, DEC-150).
FAVORITAS_MAX = 4

MOTIVO_CODIGO = "O código não confere. Confira o celular e o código e tente de novo."
MOTIVO_ESPERA = "Foram muitas tentativas. Espere 15 minutos e tente de novo."

# O horário de silêncio dos avisos, das 22h às 7h, até a pessoa mudar (DEC-083)
SILENCIO = ("22:00", "07:00")
