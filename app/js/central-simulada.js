// A Central simulada: a casa inventada das pranchetas (a cobertura da demonstração, com a Marina, titular, o Rafael,
// morador adulto, e o Theo, de 9 anos, morador com limites), guardada só na memória da página. Serve para construir e
// testar as telas antes de existir uma Central (DEC-110) e nunca tem dado de cliente.
//
// O que ela simula vem do endereço da página, para os testes e as capturas:
//   ?papel=titular | morador | limites | instalador
//   ?rede=casa | fora | fora-sem-mensalidade | sem-internet | central-fora
//   ?cenario=normal | vazio | seguranca | casa-vazia | regra | lembrete | disparo | sirene-desligada
//   ?falha=<id do aparelho, da porta ou da câmera que não responde>   (por exemplo, cortina-suite, porta-frente)
//   ?mensalidade=nao   (dentro de casa, sem a mensalidade: a foto das câmeras para, DEC-011)

import { Central } from './central.js';

const PESSOAS = {
  titular: { nome: 'Marina', papel: 'titular' },
  morador: { nome: 'Rafael', papel: 'morador' },
  limites: { nome: 'Theo', papel: 'limites', ambientes: ['quarto-theo', 'living'], quarto: 'quarto-theo' },
  instalador: { nome: 'Caio', papel: 'instalador' },
};

// Um horário de hoje (ou de ontem, com a hora negativa), no horário de Brasília, como as datas do produto
function hoje(h, m) {
  const dia = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' });
  const d = new Date(`${dia}T00:00:00-03:00`);
  return new Date(d.getTime() + (h * 60 + m) * 60000).toISOString();
}

function casaInventada() {
  const ambientes = [
    { id: 'living', nome: 'Living', genero: 'm', presenca: true, clima: { id: 'clima-living', ligado: true, temperatura: 23.5 }, cenas: ['cinema', 'jantar', 'fim-expediente'], aparelhos: [
      { id: 'luz-teto', nome: 'Luz do teto', tipo: 'luz', artigo: 'a', ligado: true, brilho: 70, responde: true },
      { id: 'pendentes', nome: 'Pendentes', artigo: 'os', tipo: 'luz', ligado: true, brilho: 100, responde: true },
      { id: 'luz-poltrona', nome: 'Luz da poltrona', tipo: 'luz', artigo: 'a', ligado: false, brilho: 40, responde: true },
      { id: 'cortina-living', nome: 'Cortina', tipo: 'cortina', artigo: 'a', aberta: true, responde: true },
      { id: 'tv-living', nome: 'TV e som', artigo: 'a', tipo: 'tv', ligado: false, responde: true },
    ] },
    { id: 'cozinha', nome: 'Cozinha', genero: 'f', presenca: false, cenas: ['jantar', 'cafe'], aparelhos: [
      { id: 'luz-cozinha', nome: 'Luz da bancada', tipo: 'luz', artigo: 'a', ligado: false, brilho: 100, responde: true },
    ] },
    { id: 'suite', nome: 'Suíte', genero: 'f', presenca: false, clima: { id: 'clima-suite', ligado: true, temperatura: 21 }, cenas: ['dormir'], aparelhos: [
      { id: 'luz-suite', nome: 'Luz da suíte', tipo: 'luz', artigo: 'a', ligado: false, brilho: 60, responde: true },
      { id: 'cortina-suite', nome: 'Cortina', tipo: 'cortina', artigo: 'a', aberta: false, responde: true },
    ] },
    { id: 'quarto-theo', nome: 'Quarto do Theo', genero: 'm', presenca: true, clima: { id: 'clima-theo', ligado: true, temperatura: 22 }, cenas: ['estudar', 'dormir-theo'], aparelhos: [
      { id: 'luz-theo', nome: 'Luz do quarto', tipo: 'luz', artigo: 'a', ligado: true, brilho: 80, responde: true },
    ] },
    { id: 'varanda', nome: 'Varanda', genero: 'f', presenca: false, cenas: ['cafe', 'fim-expediente'], aparelhos: [
      { id: 'luz-varanda', nome: 'Luz da varanda', tipo: 'luz', artigo: 'a', ligado: false, brilho: 100, responde: true },
    ] },
    { id: 'lavabo', nome: 'Lavabo', genero: 'm', presenca: false, cenas: [], aparelhos: [] },
  ];
  // As cenas pela origem (DEC-027): da entrega, da família (de uma pessoa) e do mordomo; cada uma com os estados que
  // ela põe nos aparelhos, a porta e o alarme (só nas da família, DEC-094) e, nas do mordomo, se roda sozinha (DEC-019)
  const E = (id, v) => ({ id, ...v });
  const cenas = [
    { id: 'chegar', nome: 'Chegar', onde: 'A casa toda', origem: 'entrega', entrega: true, ligada: false,
      estados: [E('luz-teto', { ligado: true }), E('luz-varanda', { ligado: true }), E('cortina-living', { aberta: true })] },
    { id: 'sair', nome: 'Sair', onde: 'A casa toda', origem: 'entrega', entrega: true, ligada: false,
      estados: [E('luz-teto', { ligado: false }), E('pendentes', { ligado: false }), E('luz-cozinha', { ligado: false }), E('luz-suite', { ligado: false })] },
    { id: 'jantar', nome: 'Jantar', onde: 'Living e cozinha', origem: 'entrega', entrega: true, ligada: false,
      estados: [E('pendentes', { ligado: true, brilho: 60 }), E('luz-cozinha', { ligado: true }), E('luz-teto', { ligado: false }), E('cortina-living', { aberta: false })] },
    { id: 'cinema', nome: 'Cinema', onde: 'Living', origem: 'entrega', entrega: true, ligada: true,
      estados: [E('luz-teto', { ligado: false }), E('pendentes', { ligado: true, brilho: 20 }), E('cortina-living', { aberta: false }), E('tv-living', { ligado: true })] },
    { id: 'dormir', nome: 'Dormir', onde: 'A casa toda', origem: 'entrega', entrega: true, ligada: false,
      estados: [E('luz-teto', { ligado: false }), E('pendentes', { ligado: false }), E('luz-suite', { ligado: false }), E('cortina-suite', { aberta: false })] },
    { id: 'cafe', nome: 'Café da manhã', onde: 'Cozinha e varanda', origem: 'familia', dono: 'Marina', ligada: false,
      estados: [E('luz-cozinha', { ligado: true }), E('luz-varanda', { ligado: true })] },
    { id: 'viajar', nome: 'Viajar', onde: 'A casa toda', origem: 'familia', dono: 'Marina', ligada: false, porta: { trancar: true, armar: true },
      estados: [E('luz-teto', { ligado: false }), E('pendentes', { ligado: false }), E('luz-cozinha', { ligado: false }), E('luz-suite', { ligado: false }), E('luz-varanda', { ligado: false })] },
    { id: 'fim-expediente', nome: 'Fim do expediente', onde: 'Living e varanda', origem: 'mordomo', ligada: false, sozinha: { sim: true, dias: 'nos dias de semana', hora: '19:00' },
      estados: [E('luz-teto', { ligado: true, brilho: 80 }), E('luz-varanda', { ligado: true }), E('tv-living', { ligado: false })] },
    { id: 'estudar', nome: 'Estudar', onde: 'Quarto do Theo', origem: 'familia', dono: 'Marina', ligada: false,
      estados: [E('luz-theo', { ligado: true, brilho: 100 })] },
    { id: 'dormir-theo', nome: 'Dormir', onde: 'Quarto do Theo', origem: 'familia', dono: 'Marina', ligada: false,
      estados: [E('luz-theo', { ligado: false })] },
  ];
  const favoritas = { titular: ['jantar', 'cinema', 'dormir', 'sair'], morador: ['cinema', 'dormir'], limites: ['estudar', 'dormir-theo'], instalador: [] };
  const agiu = [
    { id: 'agiu-1', quando: hoje(18, 5), oque: 'Fechou a cortina da suíte', porque: 'o sol da tarde batia na cama', quem: 'mordomo', aparelho: 'cortina-suite', antes: { aberta: true }, desfeito: false },
    { id: 'agiu-2', quando: hoje(7, 0), oque: 'Apagou a luz da varanda', porque: 'o dia clareou', quem: 'regra', aparelho: 'luz-varanda', antes: { ligado: true }, desfeito: false },
  ];
  return { nome: 'Cobertura', ambientes, cenas, favoritas, agiu };
}

// A segurança da casa inventada (S): as portas, o alarme, as câmeras, os sensores e a sirene (DEC-153, DEC-154)
function segurancaInventada(cenario) {
  const portas = [
    { id: 'porta-frente', nome: 'Porta da frente', trancada: true, responde: true, desde: hoje(18, 42),
      vezes: [['abriu', hoje(18, 42)], ['nao-abriu', hoje(18, 40)], ['abriu', hoje(7, 55)]] },
    { id: 'porta-cozinha', nome: 'Porta da cozinha', trancada: true, responde: true, desde: hoje(7, 30),
      vezes: [['abriu', hoje(7, 30)]] },
  ];
  const alarme = { estado: 'desarmado' };
  const cameras = [
    { id: 'cam-entrada', nome: 'Entrada', onde: 'Porta da frente', ambiente: null, responde: true, viu: 'Uma pessoa com uma caixa, parada na porta da frente.' },
    { id: 'cam-varanda', nome: 'Varanda', ambiente: 'varanda', responde: true, viu: 'A varanda vazia, com a porta de vidro fechada.' },
    { id: 'cam-garagem', nome: 'Garagem', ambiente: null, responde: true, viu: 'Dois carros parados e o portão fechado.' },
  ];
  const sensores = [
    { id: 'fumaca-cozinha', tipo: 'Fumaça', onde: 'Cozinha', estado: 'normal' },
    { id: 'gas-cozinha', tipo: 'Gás', onde: 'Cozinha', estado: 'normal' },
    { id: 'inundacao-lavanderia', tipo: 'Inundação', onde: 'Lavanderia', estado: 'normal' },
    { id: 'abertura-cozinha', tipo: 'Abertura', onde: 'Porta da cozinha', estado: 'fechada' },
  ];
  let sirene = 'ligada';
  if (cenario === 'casa-vazia') { portas[0].trancada = false; portas[0].desde = hoje(8, 15); }
  if (cenario === 'seguranca') { sensores[0].estado = 'disparado'; sensores[0].quando = hoje(19, 42); sirene = 'tocando'; }
  if (cenario === 'disparo') {
    portas[1].trancada = false;
    alarme.estado = 'disparado'; alarme.disparou = { quando: hoje(2, 14), por: 'pela porta da cozinha' };
    sensores[3].estado = 'disparado'; sensores[3].quando = hoje(2, 14);
  }
  if (cenario === 'sirene-desligada') sirene = 'desligada';
  return { portas, alarme, cameras, sensores, sirene, testes: { 'porta-frente': hoje(14, 10) } };
}

// Os avisos que pedem ação, na ordem da árvore (tela AV): segurança, casa vazia, cena nova, regra parada e, por
// último, o lembrete do mês (DEC-069, DEC-095, DEC-168). Quem vê cada um vem de "O que cada papel encontra".
function avisosDoCenario(cenario) {
  const todos = {
    seguranca: { id: 'fumaca-cozinha', tipo: 'seguranca', quando: hoje(19, 42), titulo: 'Fumaça na cozinha', sensor: 'O sensor de fumaça da cozinha', sirene: true },
    'casa-vazia': { id: 'casa-vazia', tipo: 'casa-vazia', quando: new Date(Date.now() - 10 * 60000).toISOString(), porta: { nome: 'Porta da frente', desde: hoje(8, 15) }, alarme: { pedido: 'A cena Sair pediu para armar' } },
    cena: { id: 'cena-leitura', tipo: 'cena', quando: hoje(-2, 10), cena: 'Leitura', onde: 'Living', porque: 'quase toda noite, a luz da poltrona fica a 40% e o resto do living se apaga', estados: [['Luz da poltrona', 'Acesa a 40%'], ['Luz do teto e pendentes', 'Apagadas']], rodaria: { dias: 'todo dia', hora: '21:00' } },
    regra: { id: 'regra-chegar', tipo: 'regra', quando: '2026-12-01T12:00:00-03:00', regra: 'Chegar em casa' },
    lembrete: { id: 'lembrete-sirene', tipo: 'lembrete', quando: hoje(10, 0) },
  };
  const por = {
    normal: ['cena'], vazio: [], seguranca: ['seguranca', 'cena'], 'casa-vazia': ['casa-vazia'],
    regra: ['regra'], lembrete: ['lembrete'],
  };
  return (por[cenario] || por.normal).map(k => todos[k]);
}

const PARA_QUEM = {
  seguranca: ['titular', 'morador', 'limites'],
  'casa-vazia': ['titular', 'morador'],
  cena: ['titular'],
  regra: ['titular'],
  lembrete: ['titular'],
};

export class CentralSimulada extends Central {
  constructor(parametros = new URLSearchParams()) {
    super();
    this.papel = PESSOAS[parametros.get('papel')] ? parametros.get('papel') : 'titular';
    this.rede = parametros.get('rede') || 'casa';
    this.cenario = parametros.get('cenario') || 'normal';
    this.falha = parametros.get('falha') || '';
    this.casa = casaInventada();
    this.avisos = avisosDoCenario(this.cenario);
    this.seg = segurancaInventada(this.cenario);
    // Quem ainda não autorizou o mordomo na nuvem não pede a foto, que é vista por ele (DEC-166)
    this.consentiuMordomo = parametros.get('mordomo') !== 'sem-consentimento';
    this.semMensalidade = parametros.get('mensalidade') === 'nao';
    for (const x of [...this.seg.portas, ...this.seg.cameras]) if (x.id === this.falha) x.responde = false;
    if (this.cenario === 'vazio') { this.casa.favoritas[this.papel] = []; this.casa.agiu = []; }
    // O instalador vê a casa em instalação: as cenas de entrega ainda vão ser montadas (DEC-117)
    if (this.papel === 'instalador') this.casa.cenas = [];
    for (const a of this.casa.ambientes) for (const ap of a.aparelhos) if (ap.id === this.falha) { ap.responde = false; ap.desde = hoje(16, 20); }
    this.ouvintes = [];
  }

  pessoa() { return PESSOAS[this.papel]; }

  ambientesVisiveis() {
    const p = this.pessoa();
    return p.papel === 'limites' ? this.casa.ambientes.filter(a => p.ambientes.includes(a.id)) : this.casa.ambientes;
  }

  async estado() {
    await new Promise(r => setTimeout(r, 0));
    if (this.rede === 'central-fora') throw new Error('A Central não respondeu');
    const p = this.pessoa();
    const ambientes = this.ambientesVisiveis();
    const ids = new Set(ambientes.map(a => a.id));
    // O morador com limites vê só as cenas que ficam inteiras nos ambientes liberados (DEC-026)
    const ondeFica = c => this.casa.ambientes.filter(a => a.cenas.includes(c.id)).map(a => a.id);
    const cenasVisiveis = this.casa.cenas.filter(c => p.papel !== 'limites' || (ondeFica(c).length && ondeFica(c).every(id => ids.has(id))));
    let favoritas = (this.casa.favoritas[this.papel] || []).map(id => cenasVisiveis.find(c => c.id === id)).filter(Boolean);
    let favoritasDaCasa = false;
    if (!favoritas.length) { favoritas = cenasVisiveis.filter(c => c.entrega && c.onde === 'A casa toda').slice(0, 2); favoritasDaCasa = true; }
    const avisos = this.avisos.filter(a => PARA_QUEM[a.tipo].includes(p.papel));
    const silencio = p.papel === 'titular' && this.cenario === 'normal' ? [
      { id: 'silencio-1', tipo: 'agiu', quando: hoje(2, 14), texto: 'O mordomo fechou a cortina da suíte', abre: '#/agiu' },
      { id: 'silencio-2', tipo: 'tentativa', quando: hoje(3, 40), texto: 'Uma mensagem de um número desconhecido pediu para abrir a porta. A casa não respondeu.' },
    ] : [];
    return {
      casa: { nome: this.casa.nome },
      pessoa: { nome: p.nome, papel: p.papel, ...(p.quarto ? { quarto: p.quarto } : {}) },
      rede: this.rede === 'fora-sem-mensalidade' ? 'fora' : this.rede,
      mensalidade: this.rede !== 'fora-sem-mensalidade' && !this.semMensalidade,
      seguranca: this.segurancaParaApp(),
      avisos, silencio, favoritas, favoritasDaCasa,
      ambientes: structuredClone(ambientes),
      cenas: cenasVisiveis.map(c => this.cenaParaApp(c, ondeFica(c))),
      favoritasDaPessoa: [...(this.casa.favoritas[this.papel] || [])],
      agiu: p.papel === 'limites' || p.papel === 'instalador' ? [] : structuredClone(this.casa.agiu),
    };
  }

  // O que cada papel vê da segurança (a árvore, "O que cada papel encontra"): o morador com limites só as câmeras dos
  // ambientes liberados e o alerta que está acontecendo; o instalador, as portas e o alarme para testar (DEC-030)
  segurancaParaApp() {
    const p = this.pessoa();
    const seg = { ...structuredClone(this.seg), fotoAutorizada: this.consentiuMordomo };
    if (p.papel === 'limites') return { fotoAutorizada: seg.fotoAutorizada, cameras: seg.cameras.filter(c => c.ambiente && p.ambientes.includes(c.ambiente)), sensores: seg.sensores.filter(x => x.estado === 'disparado'), portas: [], alarme: null, sirene: null };
    if (p.papel === 'instalador') return { portas: seg.portas, alarme: seg.alarme, testes: seg.testes, cameras: [], sensores: [], sirene: null };
    for (const c of seg.cameras) delete c.viu;
    return seg;
  }

  // Trancar ou destrancar uma porta (DEC-153); a fechadura que não responde fica como estava
  async porta(id, trancar) {
    if (!['titular', 'morador'].includes(this.papel)) return { ok: false, motivo: 'Só os adultos da casa trancam e destrancam.' };
    const x = this.seg.portas.find(y => y.id === id);
    if (!x) return { ok: false, motivo: 'Essa porta não está aqui.' };
    if (!x.responde) return { ok: false, motivo: `A ${x.nome.toLowerCase()} não respondeu. Ela continua ${x.trancada ? 'trancada' : 'destrancada'}.` };
    x.trancada = trancar; x.desde = new Date().toISOString();
    this.mudou();
    return { ok: true };
  }

  // Armar ou desarmar o alarme (DEC-096, DEC-153); desarmar também para o disparo
  async alarme(armar) {
    if (!['titular', 'morador'].includes(this.papel)) return { ok: false, motivo: 'Só os adultos da casa armam e desarmam.' };
    this.seg.alarme = { estado: armar ? 'armado' : 'desarmado' };
    if (!armar) this.seg.sensores.forEach(x => { if (x.tipo === 'Abertura' && x.estado === 'disparado') { x.estado = 'fechada'; delete x.quando; } });
    this.mudou();
    return { ok: true };
  }

  // A foto de agora de uma câmera, vista pelo mordomo (DEC-035, DEC-070): precisa da internet e da mensalidade, e não
  // fica guardada; a Central devolve a foto e o que o mordomo viu nela
  async pedirFoto(id) {
    const c = this.seg.cameras.find(x => x.id === id);
    const p = this.pessoa();
    if (!c || (p.papel === 'limites' && !p.ambientes.includes(c.ambiente))) return { ok: false, motivo: 'Essa câmera não está aqui.' };
    if (this.rede === 'sem-internet') return { ok: false, motivo: 'A foto é vista pelo mordomo, que precisa da internet.' };
    if (this.semMensalidade || this.rede === 'fora-sem-mensalidade') return { ok: false, motivo: 'A foto é vista pelo mordomo, que precisa da mensalidade.' };
    if (!this.consentiuMordomo) return { ok: false, motivo: 'A foto é vista pelo mordomo, que ainda não foi autorizado para você.' };
    if (!c.responde) return { ok: false, motivo: `A câmera da ${c.nome.toLowerCase()} não respondeu. Tente de novo daqui a pouco.` };
    return { ok: true, foto: { camera: c.id, nome: c.nome, quando: new Date().toISOString(), viu: c.viu } };
  }

  // Desligar a sirene (só a titular, DEC-154) e ligar de novo (DEC-158); a que estiver tocando para na hora
  async sirene(ligar) {
    if (this.papel !== 'titular') return { ok: false, motivo: 'Só a titular liga e desliga a sirene.' };
    this.seg.sirene = ligar ? 'ligada' : 'desligada';
    this.mudou();
    return { ok: true };
  }

  // O teste do instalador na casa em instalação (DEC-030): a porta tranca e destranca, o alarme arma e desarma
  async testar(id) {
    if (this.papel !== 'instalador') return { ok: false, motivo: 'Só o instalador testa, na casa em instalação.' };
    const x = this.seg.portas.find(y => y.id === id);
    if (x && !x.responde) return { ok: false, motivo: `A ${x.nome.toLowerCase()} não respondeu ao teste. Confira a fechadura e tente de novo.` };
    this.seg.testes[id] = new Date().toISOString();
    this.mudou();
    return { ok: true };
  }

  acharAparelho(id) {
    for (const a of this.casa.ambientes) {
      if (a.clima?.id === id) return { ...a.clima, tipo: 'clima', nome: 'Clima', responde: true, alvo: a.clima };
      const ap = a.aparelhos.find(x => x.id === id);
      if (ap) return { ...ap, alvo: ap };
    }
    return null;
  }

  mudou() { this.ouvintes.forEach(fn => fn()); }
  ouvir(fn) { this.ouvintes.push(fn); }

  // Uma cena como o app a vê: os estados com o nome do aparelho, e os ambientes onde ela fica
  cenaParaApp(c, ambientes) {
    const estados = c.estados.map(e => { const ap = this.acharAparelho(e.id); return ap ? { ...e, nome: ap.nome, tipo: ap.tipo, artigo: ap.artigo } : null; }).filter(Boolean);
    const { estados: _e, ...resto } = structuredClone(c);
    return { ...resto, estados, ambientes };
  }

  // Ligar uma cena: cada aparelho vai ao estado dela; o que não responde fica como estava, e a cena liga em parte.
  // A porta e o alarme só com o sim de quem liga (DEC-094): { porta: true } tranca e arma; sem ele, só os aparelhos.
  async ligarCena(id, { porta = false } = {}) {
    const c = this.casa.cenas.find(x => x.id === id);
    if (!c) return { ok: false, motivo: 'Essa cena não existe mais.' };
    const falhou = [];
    for (const e of c.estados) {
      const ap = this.acharAparelho(e.id);
      if (!ap) continue;
      if (!ap.responde) { falhou.push(ap); continue; }
      const { id: _id, ...valor } = e;
      Object.assign(ap.alvo, valor);
    }
    if (porta && c.porta) {
      if (c.porta.trancar) Object.assign(this.seg.portas[0], { trancada: true, desde: new Date().toISOString() });
      if (c.porta.armar) this.seg.alarme = { estado: 'armado' };
    }
    this.casa.cenas.forEach(x => { if (x.id !== id && x.onde === c.onde) x.ligada = false; });
    c.ligada = true;
    this.mudou();
    if (falhou.length) {
      const ap = falhou[0];
      const amb = this.casa.ambientes.find(a => a.aparelhos.includes(ap.alvo));
      const ele = { a: 'Ela', as: 'Elas', o: 'Ele', os: 'Eles' }[ap.artigo] || 'Ele';
      const como = ap.tipo === 'cortina' ? (ap.aberta ? 'aberta' : 'fechada') : ap.ligado ? (ap.artigo?.startsWith('a') ? 'acesa' : 'ligado') : (ap.artigo?.startsWith('a') ? 'apagada' : 'desligado');
      const plural = ap.artigo?.endsWith('s') ? 's' : '';
      return { ok: false, parcial: true, motivo: `A cena ${c.nome} ligou, mas ${ap.artigo || ''} ${ap.nome.toLowerCase()} ${amb ? `${amb.genero === 'f' ? 'da' : 'do'} ${amb.nome.toLowerCase()}` : ''} não respondeu. ${ele} continua ${como}${plural}.`.replace(/\s+/g, ' ') };
    }
    return { ok: true };
  }

  podeMudar(c) {
    const papel = this.papel;
    if (papel === 'titular') return true;
    if (papel === 'morador') return c.origem === 'familia';
    if (papel === 'instalador') return c.origem === 'entrega';
    return false;
  }

  // "Nas suas favoritas": até 4 de cada pessoa (DEC-067, DEC-150)
  async favorita(id, sim) {
    const lista = this.casa.favoritas[this.papel] ||= [];
    if (!sim) { this.casa.favoritas[this.papel] = lista.filter(x => x !== id); this.mudou(); return { ok: true }; }
    if (lista.includes(id)) return { ok: true };
    if (lista.length >= 4) return { ok: false, motivo: 'Você já tem 4 favoritas. Tire uma delas antes de escolher esta.' };
    lista.push(id);
    this.mudou();
    return { ok: true };
  }

  // Criar ou mudar uma cena (C2): { id?, nome, estados: [{ id, ligado | aberta }], porta?: { trancar, armar } }
  async salvarCena({ id, nome, estados, porta }) {
    if (this.papel === 'limites') return { ok: false, motivo: 'O morador com limites não muda as cenas.' };
    if (!String(nome || '').trim()) return { ok: false, motivo: 'Escreva um nome.' };
    const ondeDe = ests => {
      const ambs = this.casa.ambientes.filter(a => ests.some(e => a.aparelhos.some(x => x.id === e.id)));
      if (ambs.length >= 3 || !ambs.length) return [ambs, 'A casa toda'];
      return [ambs, ambs.map((a, i) => (i ? a.nome.toLowerCase() : a.nome)).join(' e ')];
    };
    const [ambs, onde] = ondeDe(estados);
    let c = id ? this.casa.cenas.find(x => x.id === id) : null;
    if (id && (!c || !this.podeMudar(c))) return { ok: false, motivo: 'Essa cena não pode ser mudada por você.' };
    if (!c) {
      const novo = String(nome).trim().toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'cena';
      let cid = novo; let n = 2;
      while (this.casa.cenas.some(x => x.id === cid)) cid = `${novo}-${n++}`;
      const entrega = this.papel === 'instalador';
      c = { id: cid, ligada: false, origem: entrega ? 'entrega' : 'familia', entrega, ...(entrega ? {} : { dono: PESSOAS[this.papel].nome }) };
      this.casa.cenas.push(c);
    }
    c.nome = String(nome).trim();
    c.onde = onde;
    c.estados = estados.map(e => ({ ...e }));
    if (c.origem === 'familia' && porta && (porta.trancar || porta.armar)) c.porta = { trancar: !!porta.trancar, armar: !!porta.armar };
    else delete c.porta;
    for (const a of this.casa.ambientes) {
      const tem = ambs.includes(a);
      if (tem && !a.cenas.includes(c.id)) a.cenas.push(c.id);
      if (!tem) a.cenas = a.cenas.filter(x => x !== c.id);
    }
    this.mudou();
    return { ok: true, id: c.id };
  }

  async apagarCena(id) {
    const c = this.casa.cenas.find(x => x.id === id);
    if (!c || !this.podeMudar(c)) return { ok: false, motivo: 'Essa cena não pode ser apagada por você.' };
    this.casa.cenas = this.casa.cenas.filter(x => x !== c);
    for (const a of this.casa.ambientes) a.cenas = a.cenas.filter(x => x !== id);
    for (const k of Object.keys(this.casa.favoritas)) this.casa.favoritas[k] = this.casa.favoritas[k].filter(x => x !== id);
    this.mudou();
    return { ok: true };
  }

  // O sim do titular para a cena do mordomo rodar sozinha (DEC-019); tirar o sim a deixa só para ligar
  async sozinha(id, sim) {
    const c = this.casa.cenas.find(x => x.id === id);
    if (this.papel !== 'titular' || !c?.sozinha) return { ok: false, motivo: 'Só a titular dá ou tira o sim.' };
    c.sozinha.sim = sim;
    this.mudou();
    return { ok: true };
  }

  async aparelho(id, comando) {
    const ap = this.acharAparelho(id);
    if (!ap) return { ok: false, motivo: 'Esse aparelho não existe mais.' };
    if (!ap.responde) return { ok: false, motivo: `${ap.nome} não respondeu.` };
    Object.assign(ap.alvo, comando);
    this.mudou();
    return { ok: true };
  }

  async renomear(id, nome) {
    if (this.papel !== 'titular') return { ok: false, motivo: 'Só a titular renomeia.' };
    const ap = this.acharAparelho(id);
    if (!ap || !nome.trim()) return { ok: false, motivo: 'Escreva um nome.' };
    ap.alvo.nome = nome.trim();
    this.mudou();
    return { ok: true };
  }

  async desfazer(id) {
    const ag = this.casa.agiu.find(x => x.id === id);
    if (!ag || ag.desfeito) return { ok: false, motivo: 'Isso já foi desfeito.' };
    const r = await this.aparelho(ag.aparelho, ag.antes);
    if (!r.ok) return r;
    ag.desfeito = true;
    this.mudou();
    return { ok: true };
  }

  async responderAviso(id, resposta) {
    const a = this.avisos.find(x => x.id === id);
    if (!a) return { ok: false, motivo: 'Esse aviso já foi resolvido.' };
    if (a.tipo === 'casa-vazia') {
      if (resposta === 'trancar') { a.porta = null; Object.assign(this.seg.portas[0], { trancada: true, desde: new Date().toISOString() }); }
      if (resposta === 'armar') { a.alarme = null; this.seg.alarme = { estado: 'armado' }; }
      if (!a.porta && !a.alarme) this.avisos = this.avisos.filter(x => x !== a);
    } else if (a.tipo !== 'seguranca') {
      this.avisos = this.avisos.filter(x => x !== a);
      // O sim à cena nova do mordomo: ela entra em Cenas, do mordomo, e roda sozinha (DEC-019)
      if (a.tipo === 'cena' && resposta === 'sim' && !this.casa.cenas.some(c => c.id === 'leitura')) {
        this.casa.cenas.push({ id: 'leitura', nome: a.cena, onde: a.onde, origem: 'mordomo', ligada: false, sozinha: { sim: true, ...a.rodaria },
          estados: [{ id: 'luz-poltrona', ligado: true, brilho: 40 }, { id: 'luz-teto', ligado: false }, { id: 'pendentes', ligado: false }] });
        this.casa.ambientes.find(x => x.id === 'living').cenas.push('leitura');
      }
    }
    this.mudou();
    return { ok: true };
  }
}
