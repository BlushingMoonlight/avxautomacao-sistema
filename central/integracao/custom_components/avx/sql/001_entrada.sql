-- As tabelas da integração da AVX no esquema avx do banco casa, na Central (DEC-009, DEC-121; o fluxo é o
-- docs/fluxo/integracao.md).
-- Quem usa: a própria integração (o usuário avx_integracao, dono do esquema), que aplica os arquivos desta pasta em
-- ordem ao subir, cada um uma vez, numa transação (banco.py). Pode rodar de novo? Sim: tudo com IF NOT EXISTS, e a
-- integração anota o número em avx.versoes. Um arquivo aplicado numa Central nunca é editado; para mudar, outro
-- arquivo, com o próximo número.
-- Nenhum dado daqui sai da casa (DEC-017).

CREATE TABLE IF NOT EXISTS avx.versoes (
  numero   integer PRIMARY KEY,
  aplicado timestamptz NOT NULL DEFAULT now()
);
COMMENT ON TABLE avx.versoes IS 'Os arquivos sql/ da integração já aplicados nesta Central.';
COMMENT ON COLUMN avx.versoes.numero IS 'O número do arquivo (001_entrada.sql é o 1).';
COMMENT ON COLUMN avx.versoes.aplicado IS 'Quando foi aplicado.';

CREATE TABLE IF NOT EXISTS avx.pessoas (
  id            text PRIMARY KEY,
  nome          text NOT NULL DEFAULT '',
  papel         text NOT NULL CHECK (papel IN ('titular', 'morador', 'limites', 'instalador')),
  ambientes     text[] NOT NULL DEFAULT '{}',
  quarto        text,
  celular       text NOT NULL DEFAULT '',
  convidado_por text,
  dados         jsonb NOT NULL DEFAULT '{}'
);
COMMENT ON TABLE avx.pessoas IS 'Quem entra na Central (pessoa_nome, pessoa_papel, ambientes_liberados e pessoa_celular do dados.md). Sai quando a pessoa é tirada e no entregar a casa.';
COMMENT ON COLUMN avx.pessoas.id IS 'O identificador da pessoa, ao acaso, que não diz nada.';
COMMENT ON COLUMN avx.pessoas.nome IS 'O nome que a pessoa usa na casa.';
COMMENT ON COLUMN avx.pessoas.papel IS 'Titular, morador, morador com limites ou instalador (DEC-005, DEC-026, DEC-030).';
COMMENT ON COLUMN avx.pessoas.ambientes IS 'Os ambientes liberados do morador com limites (DEC-026).';
COMMENT ON COLUMN avx.pessoas.quarto IS 'O ambiente do morador com limites, para as cenas dele.';
COMMENT ON COLUMN avx.pessoas.celular IS 'O celular da entrada, só com os dígitos (DEC-024).';
COMMENT ON COLUMN avx.pessoas.convidado_por IS 'Quem convidou (DEC-024); os convites pendentes dela saem quando ela sai.';
COMMENT ON COLUMN avx.pessoas.dados IS 'O resto, no formato do núcleo (os consentimentos, por exemplo), até ganhar coluna própria.';

CREATE TABLE IF NOT EXISTS avx.codigos (
  resumo  text PRIMARY KEY,
  celular text NOT NULL,
  tipo    text NOT NULL CHECK (tipo IN ('entrega', 'convite', 'instalador')),
  pessoa  jsonb NOT NULL,
  criado  timestamptz NOT NULL,
  vence   timestamptz NOT NULL
);
COMMENT ON TABLE avx.codigos IS 'Os códigos de entrada ainda não usados (o convite do dados.md). Só o resumo; o código nunca fica guardado.';
COMMENT ON COLUMN avx.codigos.resumo IS 'O resumo (SHA-256) do celular com o código.';
COMMENT ON COLUMN avx.codigos.celular IS 'O celular para quem o código vale, só com os dígitos.';
COMMENT ON COLUMN avx.codigos.tipo IS 'Entrega (1 hora, DEC-111), convite (7 dias, DEC-096) ou instalador (Q-211).';
COMMENT ON COLUMN avx.codigos.pessoa IS 'Quem entra com ele: o id, o papel, quem convidou e os ambientes.';
COMMENT ON COLUMN avx.codigos.criado IS 'Quando o código foi gerado.';
COMMENT ON COLUMN avx.codigos.vence IS 'Até quando ele vale.';
CREATE INDEX IF NOT EXISTS codigos_celular ON avx.codigos (celular);

CREATE TABLE IF NOT EXISTS avx.entradas (
  resumo  text PRIMARY KEY,
  pessoa  text NOT NULL REFERENCES avx.pessoas (id) ON DELETE CASCADE,
  celular text NOT NULL,
  entrou  timestamptz NOT NULL,
  usou    timestamptz NOT NULL
);
COMMENT ON TABLE avx.entradas IS 'A entrada de cada celular (entrada_celular do dados.md). Só o resumo da chave; a chave fica só no celular.';
COMMENT ON COLUMN avx.entradas.resumo IS 'O resumo (SHA-256) da chave da entrada.';
COMMENT ON COLUMN avx.entradas.pessoa IS 'De quem é a entrada; sai com a pessoa.';
COMMENT ON COLUMN avx.entradas.celular IS 'O celular da entrada, só com os dígitos.';
COMMENT ON COLUMN avx.entradas.entrou IS 'Quando o celular entrou.';
COMMENT ON COLUMN avx.entradas.usou IS 'A última vez que a entrada foi usada (gravada no máximo a cada hora); sem uso por muito tempo, ela sai (Q-207).';

CREATE TABLE IF NOT EXISTS avx.tentativas (
  quem   text NOT NULL,
  quando timestamptz NOT NULL
);
COMMENT ON TABLE avx.tentativas IS 'As tentativas erradas do código dos últimos minutos (Q-208).';
COMMENT ON COLUMN avx.tentativas.quem IS 'O celular, só com os dígitos, ou * para a Central inteira.';
COMMENT ON COLUMN avx.tentativas.quando IS 'Quando foi a tentativa errada.';
CREATE INDEX IF NOT EXISTS tentativas_quem ON avx.tentativas (quem);

CREATE TABLE IF NOT EXISTS avx.esperas (
  quem text PRIMARY KEY,
  ate  timestamptz NOT NULL
);
COMMENT ON TABLE avx.esperas IS 'Quem precisa esperar antes de tentar o código de novo (Q-208).';
COMMENT ON COLUMN avx.esperas.quem IS 'O celular, só com os dígitos, ou * para a Central inteira.';
COMMENT ON COLUMN avx.esperas.ate IS 'Até quando espera.';

CREATE TABLE IF NOT EXISTS avx.cenas (
  id    text PRIMARY KEY,
  dados jsonb NOT NULL
);
COMMENT ON TABLE avx.cenas IS 'As cenas da família e do mordomo (DEC-027, DEC-151); as de entrega ficam no Home Assistant.';
COMMENT ON COLUMN avx.cenas.id IS 'O identificador da cena, feito do nome.';
COMMENT ON COLUMN avx.cenas.dados IS 'A cena no formato do núcleo: o nome, a origem, o dono, os estados, a porta, o sozinha e o ligada.';

CREATE TABLE IF NOT EXISTS avx.favoritas (
  pessoa text NOT NULL REFERENCES avx.pessoas (id) ON DELETE CASCADE,
  cena   text NOT NULL,
  ordem  integer NOT NULL,
  PRIMARY KEY (pessoa, cena)
);
COMMENT ON TABLE avx.favoritas IS 'As favoritas de cada pessoa, até 4 (DEC-067, DEC-150).';
COMMENT ON COLUMN avx.favoritas.pessoa IS 'De quem é a favorita; sai com a pessoa.';
COMMENT ON COLUMN avx.favoritas.cena IS 'A cena (de entrega, no Home Assistant, ou da família e do mordomo, em avx.cenas).';
COMMENT ON COLUMN avx.favoritas.ordem IS 'A ordem em que a pessoa escolheu.';
