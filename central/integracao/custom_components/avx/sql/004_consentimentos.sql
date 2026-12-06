-- Os consentimentos de cada pessoa (J4 e, no da criança, J1a; docs/fluxo/dados.md, consentimentos; DEC-210): um por
-- finalidade (o mordomo na nuvem, as mensagens com o mordomo e a localização do celular, DEC-039, DEC-059), com a
-- data e a versão do texto do último "dar" e, no da criança, quem declarou ser o responsável legal (DEC-072, DEC-167,
-- DEC-173). Retirar não apaga a linha: guarda quando retirou, e o registro do último "dar" fica como prova.
-- Quem usa: a própria integração (o usuário avx_integracao), que aplica este arquivo uma vez ao subir (banco.py).
-- Pode rodar de novo? Sim: IF NOT EXISTS, e os COMMENT ON só trocam o texto.
-- Nenhum dado daqui sai da casa (DEC-017).

CREATE TABLE IF NOT EXISTS avx.consentimentos (
  pessoa         text NOT NULL REFERENCES avx.pessoas (id) ON DELETE CASCADE,
  finalidade     text NOT NULL CHECK (finalidade IN ('mordomo', 'mensagens', 'localizacao')),
  dado           boolean NOT NULL,
  dado_em        timestamptz,
  versao         text,
  declarado_por  text,
  declarado_nome text,
  retirado_em    timestamptz,
  PRIMARY KEY (pessoa, finalidade)
);
COMMENT ON TABLE avx.consentimentos IS 'O que cada pessoa autorizou, um por finalidade (DEC-039, DEC-059, DEC-072, DEC-167, DEC-210). Sem linha, não dado.';
COMMENT ON COLUMN avx.consentimentos.pessoa IS 'De quem é o consentimento; sai com a pessoa.';
COMMENT ON COLUMN avx.consentimentos.finalidade IS 'O mordomo na nuvem, as mensagens com o mordomo ou a localização do celular.';
COMMENT ON COLUMN avx.consentimentos.dado IS 'Se está dado agora.';
COMMENT ON COLUMN avx.consentimentos.dado_em IS 'Quando foi dado pela última vez.';
COMMENT ON COLUMN avx.consentimentos.versao IS 'A versão do texto que a pessoa leu ao dar (regras.py, TEXTO_CONSENTIMENTO).';
COMMENT ON COLUMN avx.consentimentos.declarado_por IS 'No da criança: quem deu, declarando ser o responsável legal (DEC-167); o id fica mesmo se a pessoa sair.';
COMMENT ON COLUMN avx.consentimentos.declarado_nome IS 'No da criança: o nome de quem declarou, na hora em que declarou.';
COMMENT ON COLUMN avx.consentimentos.retirado_em IS 'Quando foi retirado, se está retirado.';
