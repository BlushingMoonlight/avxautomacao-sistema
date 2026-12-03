// A Central simulada: a casa inventada das pranchetas (a cobertura da demonstração, com a Marina, titular, o Rafael,
// morador adulto, e o Theo, de 9 anos, morador com limites), guardada só na memória da página. Serve para construir e
// testar as telas antes de existir uma Central (DEC-110) e nunca tem dado de cliente.
//
// O que ela simula vem do endereço da página, para os testes e as capturas:
//   ?papel=titular | morador | limites | instalador
//   ?rede=casa | fora | fora-sem-mensalidade | sem-internet | central-fora
//   ?cenario=normal | vazio | seguranca | casa-vazia | regra | lembrete
//   ?falha=<id do aparelho que não responde>   (por exemplo, cortina-suite)

import { Central } from './central.js';

const PESSOAS = {
  titular: { nome: 'Marina', papel: 'titular' },
  morador: { nome: 'Rafael', papel: 'morador' },
  limites: { nome: 'Theo', papel: 'limites', ambientes: ['quarto-theo', 'living'] },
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
    { id: 'living', nome: 'Living', genero: 'm', presenca: true, clima: { id: 'clima-living', ligado: true, temperatura: 23.5 }, cenas: ['cinema', 'jantar'], aparelhos: [
      { id: 'luz-teto', nome: 'Luz do teto', tipo: 'luz', artigo: 'a', ligado: true, brilho: 70, responde: true },
      { id: 'pendentes', nome: 'Pendentes', artigo: 'os', tipo: 'luz', ligado: true, brilho: 100, responde: true },
      { id: 'luz-poltrona', nome: 'Luz da poltrona', tipo: 'luz', artigo: 'a', ligado: false, brilho: 40, responde: true },
      { id: 'cortina-living', nome: 'Cortina', tipo: 'cortina', artigo: 'a', aberta: true, responde: true },
      { id: 'tv-living', nome: 'TV e som', artigo: 'a', tipo: 'tv', ligado: false, responde: true },
    ] },
    { id: 'cozinha', nome: 'Cozinha', genero: 'f', presenca: false, cenas: ['jantar'], aparelhos: [
      { id: 'luz-cozinha', nome: 'Luz da bancada', tipo: 'luz', artigo: 'a', ligado: false, brilho: 100, responde: true },
    ] },
    { id: 'suite', nome: 'Suíte', genero: 'f', presenca: false, clima: { id: 'clima-suite', ligado: true, temperatura: 21 }, cenas: ['dormir'], aparelhos: [
      { id: 'luz-suite', nome: 'Luz da suíte', tipo: 'luz', artigo: 'a', ligado: false, brilho: 60, responde: true },
      { id: 'cortina-suite', nome: 'Cortina', tipo: 'cortina', artigo: 'a', aberta: false, responde: true },
    ] },
    { id: 'quarto-theo', nome: 'Quarto do Theo', genero: 'm', presenca: true, clima: { id: 'clima-theo', ligado: true, temperatura: 22 }, cenas: ['estudar', 'dormir-theo'], aparelhos: [
      { id: 'luz-theo', nome: 'Luz do quarto', tipo: 'luz', artigo: 'a', ligado: true, brilho: 80, responde: true },
    ] },
    { id: 'varanda', nome: 'Varanda', genero: 'f', presenca: false, cenas: [], aparelhos: [
      { id: 'luz-varanda', nome: 'Luz da varanda', tipo: 'luz', artigo: 'a', ligado: false, brilho: 100, responde: true },
    ] },
    { id: 'lavabo', nome: 'Lavabo', genero: 'm', presenca: false, cenas: [], aparelhos: [] },
  ];
  const cenas = [
    { id: 'jantar', nome: 'Jantar', onde: 'Living e cozinha', ligada: false, entrega: false },
    { id: 'cinema', nome: 'Cinema', onde: 'Living', ligada: true, entrega: true },
    { id: 'dormir', nome: 'Dormir', onde: 'A casa toda', ligada: false, entrega: true },
    { id: 'sair', nome: 'Sair', onde: 'A casa toda', ligada: false, entrega: true },
    { id: 'chegar', nome: 'Chegar', onde: 'A casa toda', ligada: false, entrega: true },
    { id: 'estudar', nome: 'Estudar', onde: 'Quarto do Theo', ligada: false, entrega: false },
    { id: 'dormir-theo', nome: 'Dormir', onde: 'Quarto do Theo', ligada: false, entrega: false },
  ];
  const favoritas = { titular: ['jantar', 'cinema', 'dormir', 'sair'], morador: ['cinema', 'dormir'], limites: ['estudar', 'dormir-theo'], instalador: [] };
  const agiu = [
    { id: 'agiu-1', quando: hoje(18, 5), oque: 'Fechou a cortina da suíte', porque: 'o sol da tarde batia na cama', quem: 'mordomo', aparelho: 'cortina-suite', antes: { aberta: true }, desfeito: false },
    { id: 'agiu-2', quando: hoje(7, 0), oque: 'Apagou a luz da varanda', porque: 'o dia clareou', quem: 'regra', aparelho: 'luz-varanda', antes: { ligado: true }, desfeito: false },
  ];
  return { nome: 'Cobertura', ambientes, cenas, favoritas, agiu };
}

// Os avisos que pedem ação, na ordem da árvore (tela AV): segurança, casa vazia, cena nova, regra parada e, por
// último, o lembrete do mês (DEC-069, DEC-095, DEC-168). Quem vê cada um vem de "O que cada papel encontra".
function avisosDoCenario(cenario) {
  const todos = {
    seguranca: { id: 'fumaca-cozinha', tipo: 'seguranca', quando: hoje(19, 42), titulo: 'Fumaça na cozinha', sensor: 'O sensor de fumaça da cozinha', sirene: true },
    'casa-vazia': { id: 'casa-vazia', tipo: 'casa-vazia', quando: new Date(Date.now() - 10 * 60000).toISOString(), porta: { nome: 'Porta da frente', desde: hoje(8, 15) }, alarme: { pedido: 'A cena Sair pediu para armar' } },
    cena: { id: 'cena-leitura', tipo: 'cena', quando: hoje(-2, 10), cena: 'Leitura', porque: 'quase toda noite, a luz da poltrona fica a 40% e o resto do living se apaga', estados: [['Luz da poltrona', 'Acesa a 40%'], ['Luz do teto e pendentes', 'Apagadas']] },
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
    if (this.cenario === 'vazio') { this.casa.favoritas[this.papel] = []; this.casa.agiu = []; }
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
    const cenasVisiveis = this.casa.cenas.filter(c => p.papel !== 'limites' || this.casa.ambientes.some(a => ids.has(a.id) && a.cenas.includes(c.id)));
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
      pessoa: { nome: p.nome, papel: p.papel },
      rede: this.rede === 'fora-sem-mensalidade' ? 'fora' : this.rede,
      mensalidade: this.rede !== 'fora-sem-mensalidade',
      avisos, silencio, favoritas, favoritasDaCasa,
      ambientes: structuredClone(ambientes),
      cenas: structuredClone(cenasVisiveis),
      agiu: p.papel === 'limites' || p.papel === 'instalador' ? [] : structuredClone(this.casa.agiu),
    };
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

  async ligarCena(id) {
    const c = this.casa.cenas.find(x => x.id === id);
    if (!c) return { ok: false, motivo: 'Essa cena não existe mais.' };
    this.casa.cenas.forEach(x => { if (x.id !== id && x.onde === c.onde) x.ligada = false; });
    c.ligada = true;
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
      if (resposta === 'trancar') a.porta = null;
      if (resposta === 'armar') a.alarme = null;
      if (!a.porta && !a.alarme) this.avisos = this.avisos.filter(x => x !== a);
    } else if (a.tipo !== 'seguranca') {
      this.avisos = this.avisos.filter(x => x !== a);
    }
    this.mudou();
    return { ok: true };
  }
}
