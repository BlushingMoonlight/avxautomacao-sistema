"""Os valores da entrada do celular, num lugar só (docs/fluxo/integracao.md, seção 2).

Cada valor cita a decisão de onde vem; mudar um valor é mudar só aqui.
"""

from datetime import timedelta, timezone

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

# Os avisos que cada papel escolhe por onde recebe (J3, DEC-040): a cena nova do mordomo vai a quem dá o sim a ela, o
# titular (DEC-019); o que o mordomo fez e a casa vazia, aos adultos. O de segurança não se escolhe (DEC-051). De
# começo, todos no App AVX e nenhum por mensagem: a mensagem pede o consentimento dela (DEC-039).
AVISOS_DO_PAPEL = {"titular": ("cena", "agiu", "casa-vazia"), "morador": ("agiu", "casa-vazia"), "limites": ()}
CANAIS = ("app", "mensagem")

# Os consentimentos (J4, DEC-039, DEC-059) e a versão do texto de cada um, que fica guardada com o "dar" (DEC-210).
# Mudou o texto de uma finalidade no App AVX (CONSENTIMENTOS, em app/js/telas/ajustes.js): mude a versão dela aqui.
TEXTO_CONSENTIMENTO = {"mordomo": "2026-12-06", "mensagens": "2026-12-06", "localizacao": "2026-12-06"}
FINALIDADES = tuple(TEXTO_CONSENTIMENTO)

# O que o mordomo lembra (J10): o tamanho de um item corrigido
LEMBRA_LETRAS = 300

# O horário de Brasília, que o mordomo diz (sem horário de verão desde 2019)
BRASILIA = timezone(timedelta(hours=-3))

# Os sinais técnicos da Central (J7, DEC-212). "Com folga": pelo menos 2 GB e 10% livres (abaixo de uns 2 GB, o Home
# Assistant avisa e recusa atualizar). "Normal": abaixo de 80 °C, onde o Raspberry começa a reduzir a velocidade.
ESPACO_MINIMO = 2 * 1024 ** 3
ESPACO_MINIMO_PCT = 10
TEMPERATURA_ALTA = 80
