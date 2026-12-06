// A Central: o único lugar de onde o App AVX tira os dados da casa e para onde manda os comandos (DEC-120, DEC-137).
// Este arquivo é o **contrato**: o que o app pede, com os nomes do dicionário (docs/fluxo/dados.md). Quem atende é a
// integração da AVX no Home Assistant (DEC-121, central/integracao/), pela CentralReal, no fim deste arquivo; nos testes
// e fora do endereço do app, a Central simulada (central-simulada.js), a mesma casa inventada das pranchetas.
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
// motivo }; quem desenha a resposta é a tela. A cena de entrega guardada sem um aparelho que a Central não sabe pôr numa
// cena (o clima que não diz o modo) volta { ok: true, id, deFora: [id do aparelho] } (DEC-198).

export class Central {
  async estado() { throw new Error('contrato'); }
  async ligarCena(_id, _opcoes) { throw new Error('contrato'); }   // { porta: true } tranca e arma, com o sim (DEC-094)
  async favorita(_id, _sim) { throw new Error('contrato'); }       // até 4 (DEC-150)
  async salvarCena(_cena) { throw new Error('contrato'); }         // { id?, nome, estados, porta? } (DEC-151) → { ok, id, deFora? }
  async apagarCena(_id) { throw new Error('contrato'); }
  async sozinha(_id, _sim) { throw new Error('contrato'); }        // o sim da titular à cena do mordomo (DEC-019)
  async porta(_id, _trancar) { throw new Error('contrato'); }      // sempre depois da confirmação na tela (DEC-153)
  async alarme(_armar) { throw new Error('contrato'); }
  async pedirFoto(_id) { throw new Error('contrato'); }            // { ok, foto: { quando, camera, viu, imagem } }; não fica guardada; só com o consentimento
  async sirene(_ligar) { throw new Error('contrato'); }            // só a titular (DEC-154, DEC-158)
  async testar(_id) { throw new Error('contrato'); }               // o instalador, na casa em instalação (DEC-030)
  // Os ajustes (J): convidar, cancelar-convite, reenviar-convite, pessoa, responsavel, consentimento, tirar, titularidade, regra,
  // aviso, lembrete, silencio, nome-mordomo, lembra-corrigir, lembra-apagar, cancelar-mensalidade, renomear-ambiente,
  // criar-ambiente, adicionar-aparelho, por-no-lugar e entregar, cada um com os dados dele
  async ajustar(_oque, _dados) { throw new Error('contrato'); }
  // A conversa com o mordomo (M, DEC-169, DEC-170): o pedido (escrito, ou a voz já em texto) com o ambiente de onde
  // a conversa foi aberta; o toque num botão de uma fala (sim, nao, desfazer, cena:<id>); o primeiro consentimento
  // de quem usa (DEC-166); e apagar a própria conversa
  // { onde: <id do ambiente>, voz: { audio: base64, tipo } (até 60 segundos, que vira texto na OpenAI) } → { ok, foto?:
  // { fala, quando, camera, viu, imagem: 'data:image/...;base64,...' } }: a foto de agora vem só nesta resposta e nunca
  // entra na conversa guardada (DEC-070, DEC-217)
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

// ---------- A Central de verdade (DEC-137, DEC-145, DEC-201) ----------
//
// A Central da casa atende na porta da integração (central/integracao/, a 8124), por dois caminhos, com a mesma
// conversa: direto, dentro de casa, no nome da Central (<código>.casa.avxautomacao.com.br), e de fora pelo portão do
// servidor da AVX (app.avxautomacao.com.br/portao/<código>), que repassa pelo túnel. O app acha o caminho com uma
// pergunta leve (o estado), que pode ir pelos dois: sem resposta em poucos segundos, o outro. Um comando vai só pelo
// caminho achado e nunca é mandado duas vezes: sem resposta, a pessoa vê o erro e tenta de novo. A recusa de fora (sem
// a mensalidade, o morador com limites) não prende o app no portão: o caminho de dentro continua sendo tentado. No
// celular fica só o código da Central e a chave da entrada (DEC-195): nunca dado da casa.

const APP = 'https://app.avxautomacao.com.br';
export const CODIGO_CENTRAL = /^AVX-\d{4,6}$/;          // o código da Central (DEC-132)
const TIPOS = ['convite', 'entrega', 'instalador'];      // os códigos de entrada (integracao.md, seção 2)
const GUARDADO = 'avx.entrada';
const PRAZO = 4000;                                       // a pergunta leve: sem resposta nisso, o outro caminho
const PRAZO_COMANDO = 15000;                              // o comando: mais que os 10 s que a Central espera o aparelho
// Os pedidos que passam pela OpenAI esperam mais
const DO_MORDOMO = new Set(['pedir', 'pedirFoto']);
const PRAZO_MORDOMO = 110000;                             // o mordomo: a voz, a conversa e a foto, abaixo dos 2 min do portão (DEC-217)
export const SEM_RESPOSTA = 'A Central da casa não respondeu. Confira a internet do celular e tente de novo. Na casa, ligue-se à rede dela.';

// O link da mensagem: #/entrar/<tipo>/<código da Central>/<código>, depois do "#", que não vai a servidor nenhum (DEC-198)
export function lerLink(hash) {
  const m = String(hash || '').match(/^#\/entrar\/([a-z]+)\/(AVX-\d{4,6})\/(\d{6})$/);
  return m && TIPOS.includes(m[1]) ? { tipo: m[1], central: m[2], codigo: m[3] } : null;
}

// A entrada guardada neste celular: só o código da Central e a chave. Sem o armazenamento do navegador (a janela privada),
// a entrada dura enquanto o app está aberto.
export const entradaGuardada = {
  ler() {
    try {
      const v = JSON.parse(localStorage.getItem(GUARDADO) || 'null');
      return v && CODIGO_CENTRAL.test(v.central) && typeof v.chave === 'string' && v.chave ? v : null;
    } catch { return null; }
  },
  guardar(central, chave) { try { localStorage.setItem(GUARDADO, JSON.stringify({ central, chave })); } catch { /* fica só na memória */ } },
  apagar() { try { localStorage.removeItem(GUARDADO); } catch { /* nada guardado */ } },
};

export class CentralReal extends Central {
  constructor(central, chave = null, { buscar = (...a) => fetch(...a), prazo = PRAZO, prazoComando = PRAZO_COMANDO } = {}) {
    super();
    this.central = central;
    this.chave = chave;
    this.buscar = buscar;
    this.prazo = prazo;
    this.prazoComando = prazoComando;
    this.caminhos = [`https://${central.toLowerCase()}.casa.avxautomacao.com.br:8124/avx/v1`, `${APP}/portao/${central}/avx/v1`];
    this.via = 0;              // o caminho que respondeu por último
    this.achou = false;        // se o caminho já foi achado por uma pergunta leve
    this.ouvintes = [];
    this.largada = false;      // a Central largada (a pessoa saiu, ou entrou de novo) não ouve nem avisa mais
    this.escuta = null;        // a ligação aberta do ouvir, para largar
    this.saiu = () => {};      // a entrada deixou de valer (a pessoa foi tirada, a casa foi entregue)
  }

  largar() {
    this.largada = true;
    this.ouvintes = [];
    this.escuta?.abort();
  }

  cabecalhos(json) {
    const h = json ? { 'Content-Type': 'application/json' } : {};
    if (this.chave) h.Authorization = `Bearer ${this.chave}`;
    return h;
  }

  // Um pedido à Central: o caminho de antes primeiro, depois o outro. A pergunta leve (leve: true) pode ir pelos dois;
  // o comando que ficou sem resposta não vai de novo pelo outro caminho, porque pode já ter chegado. Sem resposta, lança
  // o erro. A recusa de fora (por: 'fora') não prende o caminho: só volta se o de dentro também não atender.
  async chamar(rota, corpo, { leve = false, longo = false } = {}) {
    let deFora = null;
    for (const i of [this.via, 1 - this.via]) {
      const parar = new AbortController();
      const prazo = setTimeout(() => parar.abort(), leve ? this.prazo : longo ? PRAZO_MORDOMO : this.prazoComando);
      let r;
      try {
        r = await this.buscar(this.caminhos[i] + rota, { method: 'POST', headers: this.cabecalhos(true), body: JSON.stringify(corpo), signal: parar.signal, cache: 'no-store' });
      } catch {
        clearTimeout(prazo);
        // Sem ligação (o nome não chega, a rede recusa): o pedido não saiu, e o outro caminho pode ir. Passou do prazo
        // com a ligação aberta: o comando pode ter chegado, e só a pergunta leve vai de novo.
        if (parar.signal.aborted && !leve) throw new Error(SEM_RESPOSTA);
        continue;
      }
      const dados = await r.json().catch(() => null);
      clearTimeout(prazo);
      // O comando que chegou a uma resposta (mesmo de erro do servidor ou cortada no meio) pode ter sido feito: não vai
      // de novo pelo outro caminho
      if (!leve && (r.status >= 500 || (!dados && parar.signal.aborted))) throw new Error(SEM_RESPOSTA);
      // O caminho que não chega a esta Central (403 da porta, 404 do portão) conta como sem resposta
      if (!dados || r.status === 403 || r.status === 404 || r.status >= 500) continue;
      if (dados.por === 'fora') { deFora = deFora || { status: r.status, dados }; continue; }
      this.via = i;
      this.achou = true;
      return { status: r.status, dados };
    }
    if (deFora) return deFora;
    throw new Error(SEM_RESPOSTA);
  }

  // Achar o caminho antes de um comando, com a pergunta leve (o estado, que sem chave a Central só recusa)
  async achar() {
    if (this.achou) return;
    try { await this.chamar('/pedido/estado', { args: [] }, { leve: true }); } catch { /* o comando tenta assim mesmo */ }
  }

  // A entrada: o celular e o código → { ok, chave } ou { ok: false, motivo, por } (DEC-201)
  async entrar(celular, codigo) {
    try {
      await this.achar();
      const { dados } = await this.chamar('/entrar', { celular: String(celular || '').replace(/\D/g, ''), codigo: String(codigo || '').replace(/\D/g, '') });
      if (dados.ok && typeof dados.chave === 'string') { this.chave = dados.chave; return { ok: true }; }
      return { ok: false, motivo: dados.motivo || SEM_RESPOSTA, por: dados.por || 'codigo' };
    } catch { return { ok: false, motivo: SEM_RESPOSTA, por: 'sem-central' }; }
  }

  async pedido(nome, args) {
    const leve = nome === 'estado';
    let r;
    try {
      if (!leve) await this.achar();
      r = (await this.chamar(`/pedido/${nome}`, { args }, { leve, longo: DO_MORDOMO.has(nome) })).dados;
    } catch (e) { return { ok: false, motivo: e.message }; }
    // Só a chave que a Central não conhece mais tira a entrada do celular (a recusa de fora, não)
    if (r.entrar === true) { this.chave = null; this.largar(); this.saiu(); }
    return r;
  }

  async estado() {
    const r = await this.pedido('estado', []);
    if (!r.ok) throw Object.assign(new Error(r.motivo), { entrar: !!r.entrar, por: r.por });
    return r.estado;
  }

  async ligarCena(id, opcoes) { return this.pedido('ligarCena', [id, opcoes || {}]); }
  async favorita(id, sim) { return this.pedido('favorita', [id, sim]); }
  async salvarCena(cena) { return this.pedido('salvarCena', [cena]); }
  async apagarCena(id) { return this.pedido('apagarCena', [id]); }
  async sozinha(id, sim) { return this.pedido('sozinha', [id, sim]); }
  async porta(id, trancar) { return this.pedido('porta', [id, trancar]); }
  async alarme(armar) { return this.pedido('alarme', [armar]); }
  async pedirFoto(id) { return this.pedido('pedirFoto', [id]); }
  async sirene(ligar) { return this.pedido('sirene', [ligar]); }
  async testar(id) { return this.pedido('testar', [id]); }
  async ajustar(oque, dados) { return this.pedido('ajustar', [oque, dados]); }
  async pedir(texto, contexto) { return this.pedido('pedir', [texto, contexto]); }
  async responderMordomo(falaId, valor) { return this.pedido('responderMordomo', [falaId, valor]); }
  async consentirMordomo() { return this.pedido('consentirMordomo', []); }
  async apagarConversa() { return this.pedido('apagarConversa', []); }
  async aparelho(id, comando) { return this.pedido('aparelho', [id, comando]); }
  async renomear(id, nome) { return this.pedido('renomear', [id, nome]); }
  async desfazer(id) { return this.pedido('desfazer', [id]); }
  async responderAviso(id, resposta) { return this.pedido('responderAviso', [id, resposta]); }

  // Ouvir a casa: uma ligação aberta com a Central, que manda "mudou" a cada mudança. Caiu, o app pede o estado de novo
  // e liga outra vez, esperando cada vez mais (até 30 segundos).
  ouvir(fn) {
    if (this.largada) return;
    this.ouvintes.push(fn);
    if (this.ouvintes.length === 1) this.escutar(1000);
  }

  // A ligação vai pelo caminho de antes e, se ele não atender (ou recusar de fora), pelo outro. A Central manda um sinal
  // de vida a cada 25 segundos: 60 segundos sem nada, a ligação conta como caída.
  async escutar(espera) {
    if (!this.chave || this.largada) return;
    const avisar = () => { if (!this.largada) this.ouvintes.forEach(f => f()); };
    for (const i of [this.via, 1 - this.via]) {
      if (this.largada) return;
      const parar = new AbortController();
      this.escuta = parar;
      let quieto = setTimeout(() => parar.abort(), this.prazo);
      try {
        const r = await this.buscar(this.caminhos[i] + '/ouvir', { headers: this.cabecalhos(false), cache: 'no-store', signal: parar.signal });
        if (r.ok && r.body) {
          espera = 1000;
          const leitor = r.body.pipeThrough(new TextDecoderStream()).getReader();
          let resto = '';
          for (;;) {
            clearTimeout(quieto);
            quieto = setTimeout(() => parar.abort(), 60000);
            const { value, done } = await leitor.read();
            if (done) break;
            const linhas = (resto + value).split('\n');
            resto = linhas.pop();
            if (linhas.includes('mudou')) avisar();
          }
          break;
        }
        const dados = await r.json().catch(() => null);
        if (r.status === 401 && dados?.entrar === true) { this.chave = null; this.largar(); this.saiu(); return; }
      } catch { /* a ligação caiu ou não chegou: o outro caminho */ } finally { clearTimeout(quieto); }
    }
    if (this.largada) return;
    avisar();
    setTimeout(() => this.escutar(Math.min(espera * 2, 30000)), espera);
  }
}

// Qual Central o app usa: a de verdade no endereço do App AVX (ou com ?central=real, para testar), com a entrada
// guardada; null quando este celular ainda não entrou (a tela de entrada). Fora disso, a simulada das pranchetas.
export async function abrirCentral(parametros, onde = globalThis.location) {
  const pedida = parametros.get('central');
  const real = pedida === 'real' || (pedida !== 'simulada' && onde?.hostname === new URL(APP).hostname);
  if (!real) {
    const { CentralSimulada } = await import('./central-simulada.js');
    return new CentralSimulada(parametros);
  }
  const g = entradaGuardada.ler();
  return g ? new CentralReal(g.central, g.chave) : null;
}
