// A Central: o único lugar de onde o App AVX tira os dados da casa e para onde manda os comandos (DEC-120, DEC-137).
// Este arquivo é o **contrato**: o que o app pede, com os nomes do dicionário (docs/fluxo/dados.md). Quem atende é a
// integração da AVX no Home Assistant (DEC-121), que entra num PR próprio; até lá, o app roda com a Central simulada
// (central-simulada.js), a mesma casa inventada das pranchetas.
//
// O estado que a Central devolve (só o que a pessoa que entrou pode ver, DEC-034):
//   casa:      { nome }                                   o nome da casa (o titular escolhe; nunca o endereço)
//   pessoa:    { nome, papel, quarto? }                    papel: titular, morador, limites ou instalador (pessoas.md);
//                                                         quarto: o ambiente do morador com limites, para as cenas dele
//   rede:      'casa' | 'fora' | 'sem-internet'            dentro de casa, pelo acesso de fora ou sem internet
//   mensalidade: true | false                              libera o acesso de fora e o mordomo na nuvem (DEC-011, DEC-032)
//   avisos:    [{ id, tipo, ... }]                         os que pedem ação, já na ordem (DEC-069, DEC-095, DEC-168)
//   silencio:  [{ id, tipo, quando, texto, abre }]         os que chegaram no horário de silêncio (DEC-083)
//   favoritas: [cena]                                      até 4 (DEC-067); sem favoritas, as de entrega mais usadas
//   favoritasDaCasa: true | false                          true quando são as mais usadas da casa, e não as da pessoa
//   ambientes: [{ id, nome, presenca, clima?, aparelhos: [aparelho], cenas: [id] }]
//   cenas:     [{ id, nome, onde, ligada, origem: 'entrega' | 'familia' | 'mordomo', dono?, ambientes: [id],
//                estados: [{ id, nome, tipo, artigo, ligado?, brilho?, aberta? }], porta?: { trancar, armar },
//                sozinha?: { sim, dias, hora } }]                         (DEC-027, DEC-094, DEC-150, DEC-151)
//   seguranca: { portas: [{ id, nome, trancada, responde, desde, vezes: [['abriu' | 'nao-abriu', quando]] }],
//                alarme: { estado: 'armado' | 'desarmado' | 'disparado', disparou?: { quando, por } },
//                cameras: [{ id, nome, onde?, ambiente }], sensores: [{ id, tipo, onde, estado, quando? }],
//                sirene: 'ligada' | 'desligada' | 'tocando', testes?, fotoAutorizada }   o que o papel vê (DEC-153,
//                DEC-154); fotoAutorizada: se quem usa deu o consentimento do mordomo na nuvem, que vê a foto (DEC-166)
//   ajustes:   o que o papel vê dos ajustes (J a J11): { eu, mordomo, mensalidade: 'ativa' | 'parada' | 'sem', central,
//                avisos, consentimentos, lembra, pessoas?, convites?, regras?, entrega?, montar?, quemAutorizou? }
//   mordomo:   a conversa (M), ou null para o instalador: { nome, situacao: 'atende' | 'sem-internet' |
//                'sem-mensalidade' | 'sem-consentimento', quemAutoriza, titular, conversa: [{ id, quem: 'pessoa' |
//                'mordomo', quando, texto, acoes?: [[valor, rotulo, principal?]], link?: [href, texto], desfazer? }] }
//                só a conversa de quem está usando (DEC-169)
//   favoritasDaPessoa: [id]                                 as favoritas que a pessoa escolheu (DEC-150)
//   agiu:      [{ id, quando, oque, porque, quem: 'mordomo' | 'regra', desfeito }]   "A casa agiu" (DEC-044)
//
// Um ambiente também tem genero (m ou f), para as frases ("Apagada", "Cenas da cozinha").
// Um aparelho: { id, nome, artigo (a, o, as, os), tipo: 'luz' | 'cortina' | 'clima' | 'tv', ligado?, brilho?, aberta?, temperatura?,
//   responde: true | false, desde? }
//
// Os comandos devolvem { ok: true } ou { ok: false, motivo }, e uma cena que ligou em parte, { ok: false, parcial: true,
// motivo }; quem desenha a resposta é a tela.

export class Central {
  async estado() { throw new Error('contrato'); }
  async ligarCena(_id, _opcoes) { throw new Error('contrato'); }   // { porta: true } tranca e arma, com o sim (DEC-094)
  async favorita(_id, _sim) { throw new Error('contrato'); }       // até 4 (DEC-150)
  async salvarCena(_cena) { throw new Error('contrato'); }         // { id?, nome, estados, porta? } (DEC-151)
  async apagarCena(_id) { throw new Error('contrato'); }
  async sozinha(_id, _sim) { throw new Error('contrato'); }        // o sim da titular à cena do mordomo (DEC-019)
  async porta(_id, _trancar) { throw new Error('contrato'); }      // sempre depois da confirmação na tela (DEC-153)
  async alarme(_armar) { throw new Error('contrato'); }
  async pedirFoto(_id) { throw new Error('contrato'); }            // { ok, foto: { quando, viu } }; não fica guardada; só com o consentimento
  async sirene(_ligar) { throw new Error('contrato'); }            // só a titular (DEC-154, DEC-158)
  async testar(_id) { throw new Error('contrato'); }               // o instalador, na casa em instalação (DEC-030)
  // Os ajustes (J): convidar, cancelar-convite, reenviar-convite, pessoa, responsavel, consentimento, tirar, titularidade, regra,
  // aviso, lembrete, silencio, nome-mordomo, lembra-corrigir, lembra-apagar, cancelar-mensalidade, renomear-ambiente,
  // criar-ambiente, adicionar-aparelho, por-no-lugar e entregar, cada um com os dados dele
  async ajustar(_oque, _dados) { throw new Error('contrato'); }
  // A conversa com o mordomo (M, DEC-169, DEC-170): o pedido (escrito, ou a voz já em texto) com o ambiente de onde
  // a conversa foi aberta; o toque num botão de uma fala (sim, nao, desfazer, cena:<id>); o primeiro consentimento
  // de quem usa (DEC-166); e apagar a própria conversa
  // { onde: <id do ambiente>, voz: o áudio, que vira texto na OpenAI } → { ok, foto?: { fala, quando, camera } }: a foto
  // de agora vem só nesta resposta e nunca entra na conversa guardada (DEC-070)
  async pedir(_texto, _contexto) { throw new Error('contrato'); }
  async responderMordomo(_falaId, _valor) { throw new Error('contrato'); }
  async consentirMordomo() { throw new Error('contrato'); }
  async apagarConversa() { throw new Error('contrato'); }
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
