-- A entrada do celular sem prazo por falta de uso (DEC-195, que responde à Q-207): a entrada vale enquanto a pessoa
-- morar na casa, e a Central não anota mais quando cada entrada foi usada. A coluna avx.entradas.usou, que guardava
-- isso, sai.
-- Quem usa: a própria integração (o usuário avx_integracao), que aplica este arquivo uma vez ao subir (banco.py).
-- Pode rodar de novo? Sim: DROP COLUMN IF EXISTS.
-- Nenhum dado daqui sai da casa (DEC-017).

ALTER TABLE avx.entradas DROP COLUMN IF EXISTS usou;
