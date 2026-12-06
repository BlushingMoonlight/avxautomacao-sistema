-- As preferências de avisos de cada pessoa (J3; docs/fluxo/dados.md, preferencias_avisos; DEC-209): quais avisos ela
-- recebe e por onde (o App AVX e as mensagens, DEC-040), o horário de silêncio (das 22h às 7h até ela mudar,
-- DEC-083) e, no titular, o lembrete de testar a sirene e os sensores (DEC-168). O aviso de segurança não está aqui:
-- ele não se desliga nem silencia (DEC-051).
-- Quem usa: a própria integração (o usuário avx_integracao), que aplica este arquivo uma vez ao subir (banco.py).
-- Pode rodar de novo? Sim: IF NOT EXISTS, e os COMMENT ON só trocam o texto.
-- Nenhum dado daqui sai da casa (DEC-017).

CREATE TABLE IF NOT EXISTS avx.preferencias_avisos (
  pessoa text PRIMARY KEY REFERENCES avx.pessoas (id) ON DELETE CASCADE,
  dados  jsonb NOT NULL
);
COMMENT ON TABLE avx.preferencias_avisos IS 'Quais avisos cada pessoa recebe e por onde, o silêncio e o lembrete (DEC-040, DEC-083, DEC-168, DEC-209). Sem linha, valem as de começo.';
COMMENT ON COLUMN avx.preferencias_avisos.pessoa IS 'De quem são as preferências; saem com a pessoa.';
COMMENT ON COLUMN avx.preferencias_avisos.dados IS 'No formato do App AVX: cada tipo com app e mensagem, o silêncio [de, até] e o lembrete do titular.';
