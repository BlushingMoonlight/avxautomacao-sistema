-- O que o mordomo lembra de cada pessoa (J10 e, da criança, J1a; docs/fluxo/dados.md, lembranca; DEC-087, DEC-211):
-- o que ela contou de si ("gosta da sala a 23 graus"), cada item com a data. Vai à OpenAI no contexto, só de quem
-- deu o consentimento do mordomo (DEC-166); sem ele, a lista fica parada aqui (DEC-090). A da criança nunca vai, nem
-- com o consentimento dado pelo responsável (DEC-173).
-- Quem usa: a própria integração (o usuário avx_integracao), que aplica este arquivo uma vez ao subir (banco.py).
-- Pode rodar de novo? Sim: IF NOT EXISTS, e os COMMENT ON só trocam o texto.

CREATE TABLE IF NOT EXISTS avx.lembrancas (
  id     text PRIMARY KEY,
  pessoa text NOT NULL REFERENCES avx.pessoas (id) ON DELETE CASCADE,
  texto  text NOT NULL,
  quando timestamptz NOT NULL
);
CREATE INDEX IF NOT EXISTS lembrancas_pessoa ON avx.lembrancas (pessoa, quando DESC);
COMMENT ON TABLE avx.lembrancas IS 'O que cada pessoa contou de si ao mordomo (DEC-087, DEC-211). Sai com a pessoa e no entregar a casa.';
COMMENT ON COLUMN avx.lembrancas.id IS 'O identificador do item, ao acaso, que não diz nada.';
COMMENT ON COLUMN avx.lembrancas.pessoa IS 'De quem é; sai com a pessoa (DEC-090).';
COMMENT ON COLUMN avx.lembrancas.texto IS 'O que o mordomo lembra, como a pessoa contou ou corrigiu.';
COMMENT ON COLUMN avx.lembrancas.quando IS 'Quando o mordomo guardou.';
