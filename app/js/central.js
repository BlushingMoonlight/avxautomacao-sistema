// A Central: o único lugar de onde o App AVX tira os dados da casa e para onde manda os comandos (DEC-120, DEC-137).
// Este arquivo é o **contrato**: o que o app pede, com os nomes do dicionário (docs/fluxo/dados.md). Quem atende é a
// integração da AVX no Home Assistant (DEC-121), que entra num PR próprio; até lá, o app roda com a Central simulada
// (central-simulada.js), a mesma casa inventada das pranchetas.
//
// O estado que a Central devolve (só o que a pessoa que entrou pode ver, DEC-034):
//   casa:      { nome }                                   o nome da casa (o titular escolhe; nunca o endereço)
//   pessoa:    { nome, papel }                             papel: titular, morador, limites ou instalador (pessoas.md)
//   rede:      'casa' | 'fora' | 'sem-internet'            dentro de casa, pelo acesso de fora ou sem internet
//   mensalidade: true | false                              libera o acesso de fora e o mordomo na nuvem (DEC-011, DEC-032)
//   avisos:    [{ id, tipo, ... }]                         os que pedem ação, já na ordem (DEC-069, DEC-095, DEC-168)
//   silencio:  [{ id, tipo, quando, texto, abre }]         os que chegaram no horário de silêncio (DEC-083)
//   favoritas: [cena]                                      até 4 (DEC-067); sem favoritas, as de entrega mais usadas
//   favoritasDaCasa: true | false                          true quando são as mais usadas da casa, e não as da pessoa
//   ambientes: [{ id, nome, presenca, clima?, aparelhos: [aparelho], cenas: [id] }]
//   cenas:     [{ id, nome, onde, ligada }]
//   agiu:      [{ id, quando, oque, porque, quem: 'mordomo' | 'regra', desfeito }]   "A casa agiu" (DEC-044)
//
// Um ambiente também tem genero (m ou f), para as frases ("Apagada", "Cenas da cozinha").
// Um aparelho: { id, nome, artigo (a, o, as, os), tipo: 'luz' | 'cortina' | 'clima' | 'tv', ligado?, brilho?, aberta?, temperatura?,
//   responde: true | false, desde? }
//
// Os comandos devolvem { ok: true } ou { ok: false, motivo }; quem desenha a resposta é a tela.

export class Central {
  async estado() { throw new Error('contrato'); }
  async ligarCena(_id) { throw new Error('contrato'); }
  async aparelho(_id, _comando) { throw new Error('contrato'); }   // { ligado } | { brilho } | { temperatura } | { aberta }
  async renomear(_id, _nome) { throw new Error('contrato'); }       // só o titular (DEC-048)
  async desfazer(_id) { throw new Error('contrato'); }
  async responderAviso(_id, _resposta) { throw new Error('contrato'); } // trancar, armar, sim, nao, dispensar
  ouvir(_fn) {}                                                       // a Central avisa quando a casa muda
}

// A Central de verdade: o endereço da Central da casa (DEC-137, DEC-145) e o caminho da integração. Entra no PR da
// integração da AVX; até lá, só a simulada existe.
export class CentralReal extends Central {
  constructor(endereco) { super(); this.endereco = endereco; }
}

export async function abrirCentral(parametros) {
  const { CentralSimulada } = await import('./central-simulada.js');
  return new CentralSimulada(parametros);
}
