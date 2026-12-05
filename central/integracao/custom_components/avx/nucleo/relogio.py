"""O relógio da integração. O de verdade lê a hora; o fixo é dos testes, que nunca dependem da hora em que rodam.

Toda hora é em UTC por dentro; o horário de Brasília é só o que o App AVX mostra.
"""

from datetime import datetime, timedelta, timezone


class Relogio:
    def agora(self) -> datetime:
        return datetime.now(timezone.utc)


class RelogioFixo(Relogio):
    """Um relógio parado, que só anda quando o teste manda."""

    def __init__(self, inicio: datetime):
        self._agora = inicio

    def agora(self) -> datetime:
        return self._agora

    def andar(self, quanto: timedelta) -> None:
        self._agora += quanto
