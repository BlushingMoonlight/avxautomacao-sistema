-- A conversa de cada pessoa com o mordomo (M; docs/fluxo/dados.md, pedido_texto, pedido_canal e resposta; DEC-037,
-- DEC-169) e o que a casa fez ("A casa agiu", acao_mordomo; DEC-008, DEC-044), DEC-216.
-- A conversa é só de quem fala: ninguém vê a de outro (DEC-034), e a própria pessoa apaga a dela (DEC-169). A voz
-- nunca é guardada (DEC-020), nem a foto pedida pelo App AVX (DEC-035): aqui fica só o texto.
-- Quem usa: a própria integração (o usuário avx_integracao), que aplica este arquivo uma vez ao subir (banco.py).
-- Pode rodar de novo? Sim: IF NOT EXISTS, e os COMMENT ON só trocam o texto.

CREATE TABLE IF NOT EXISTS avx.falas (
  id      text PRIMARY KEY,
  pessoa  text NOT NULL REFERENCES avx.pessoas (id) ON DELETE CASCADE,
  quem    text NOT NULL CHECK (quem IN ('pessoa', 'mordomo')),
  quando  timestamptz NOT NULL,
  texto   text NOT NULL,
  canal   text NOT NULL CHECK (canal IN ('app', 'whatsapp')),
  extra   jsonb NOT NULL DEFAULT '{}'::jsonb,
  ordem   bigint GENERATED ALWAYS AS IDENTITY
);
CREATE INDEX IF NOT EXISTS falas_pessoa ON avx.falas (pessoa, quando, ordem);
COMMENT ON TABLE avx.falas IS 'A conversa de cada pessoa com o mordomo (DEC-169, DEC-216). Sai com a pessoa, quando ela apaga e no entregar a casa.';
COMMENT ON COLUMN avx.falas.id IS 'O identificador da fala, ao acaso, que não diz nada.';
COMMENT ON COLUMN avx.falas.pessoa IS 'De quem é a conversa; só ela vê (DEC-034).';
COMMENT ON COLUMN avx.falas.quem IS 'Quem falou: a pessoa ou o mordomo.';
COMMENT ON COLUMN avx.falas.quando IS 'Quando foi dita.';
COMMENT ON COLUMN avx.falas.texto IS 'O pedido (escrito, ou a voz já em texto) ou a resposta. Nunca a voz nem a foto.';
COMMENT ON COLUMN avx.falas.canal IS 'Por onde: o App AVX ou o WhatsApp (pedido_canal).';
COMMENT ON COLUMN avx.falas.ordem IS 'A ordem em que foi gravada, para duas falas do mesmo instante (o pedido e a resposta).';
COMMENT ON COLUMN avx.falas.extra IS 'O caminho no App AVX (link) e o que a fala desfaz (desfazer), quando houver.';

CREATE TABLE IF NOT EXISTS avx.agiu (
  id        text PRIMARY KEY,
  quando    timestamptz NOT NULL,
  oque      text NOT NULL,
  porque    text NOT NULL,
  quem      text NOT NULL CHECK (quem IN ('mordomo', 'regra')),
  pessoa    text REFERENCES avx.pessoas (id) ON DELETE SET NULL,
  antes     jsonb,
  desfeito  boolean NOT NULL DEFAULT false
);
CREATE INDEX IF NOT EXISTS agiu_quando ON avx.agiu (quando DESC);
COMMENT ON TABLE avx.agiu IS 'A casa agiu: o que o mordomo e as regras fizeram, com a hora e o porquê (DEC-008, DEC-044, DEC-216).';
COMMENT ON COLUMN avx.agiu.id IS 'O identificador, ao acaso, que não diz nada.';
COMMENT ON COLUMN avx.agiu.quando IS 'Quando a casa fez.';
COMMENT ON COLUMN avx.agiu.oque IS 'O que fez, em palavras ("Apagou a luz do living").';
COMMENT ON COLUMN avx.agiu.porque IS 'O porquê ("Pedido ao mordomo"); nunca diz quem pediu (DEC-044).';
COMMENT ON COLUMN avx.agiu.quem IS 'O mordomo ou uma regra.';
COMMENT ON COLUMN avx.agiu.pessoa IS 'Quem pediu ao mordomo, só para a Central; nunca vai ao App AVX (DEC-044).';
COMMENT ON COLUMN avx.agiu.antes IS 'Como os aparelhos estavam, para desfazer em 1 toque; vazio no que não se desfaz (a porta e o alarme).';
COMMENT ON COLUMN avx.agiu.desfeito IS 'Se alguém já desfez.';
