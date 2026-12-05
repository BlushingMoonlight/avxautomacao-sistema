-- A entrada do celular sem prazo por falta de uso (DEC-195, que responde à Q-207): a entrada vale enquanto a pessoa
-- morar na casa, e a Central não anota mais quando cada entrada foi usada. A coluna avx.entradas.usou, que guardava
-- isso, sai.
-- Quem usa: a própria integração (o usuário avx_integracao), que aplica este arquivo uma vez ao subir (banco.py).
-- Pode rodar de novo? Sim: DROP COLUMN IF EXISTS, e os COMMENT ON só trocam o texto.
-- Nenhum dado daqui sai da casa (DEC-017).

ALTER TABLE avx.entradas DROP COLUMN IF EXISTS usou;

-- Os comentários que citavam as questões abertas passam a citar a resposta (DEC-195).
COMMENT ON COLUMN avx.codigos.tipo IS 'Entrega (1 hora, DEC-111), convite (7 dias, DEC-096) ou instalador (7 dias, DEC-195).';
COMMENT ON TABLE avx.tentativas IS 'As tentativas erradas do código dos últimos minutos: 5 por celular ou 20 na Central (DEC-195).';
COMMENT ON TABLE avx.esperas IS 'Quem precisa esperar 15 minutos antes de tentar o código de novo (DEC-195).';
