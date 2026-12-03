// O mordomo simulado: a conversa da tela M com respostas prontas, só na memória da página, para construir e testar a
// tela antes de existir a IA de verdade (a OpenAI pela Central, DEC-009, DEC-020). Ele entende poucas frases, por
// palavras, e responde como a prancheta aprovada (DEC-169, DEC-170): diz primeiro o que fez, com o desfazer; pede o sim
// para a porta, a cena, a regra, o convite e o nome novo; diz o caminho do que não faz; e cuida só da casa. A voz, na
// simulação, vira uma frase fixa. Nada sai da página. A Central simulada (central-simulada.js) é quem chama.
//
// O que ele simula vem do endereço da página:
//   ?mordomo=vazia | sem-nome | openai | sem-consentimento   (a conversa vazia, sem nome, a OpenAI fora do ar, ou a
//   pessoa que ainda não autorizou o mordomo)

const agora = () => new Date().toISOString();
// O nome do ambiente no meio da frase: só a primeira letra muda (o quarto do Theo)
const minusculo = t => t.replace(/^./, m => m.toLowerCase());
const sem = t => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
// A voz vira texto na OpenAI (DEC-020); aqui, a frase é sempre a mesma
const FRASE_DA_VOZ = 'Apaga a luz do living.';

// A conversa de cada pessoa, como na prancheta (só a dela: ninguém vê a de outro, DEC-169)
function conversasInventadas() {
  const f = (quem, h, m, texto, extra = {}) => {
    // A hora de hoje no horário de Brasília, como as datas do produto
    const dia = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' });
    const quando = new Date(`${dia}T${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:00-03:00`).toISOString();
    return { id: `f-${quem}-${h}${m}`, quem, quando, texto, ...extra };
  };
  return {
    titular: [
      f('pessoa', 19, 2, 'Liga a cena Jantar.'),
      f('mordomo', 19, 2, 'Liguei a cena Jantar: a luz do living e da cozinha, e a cortina do living fechando.'),
      f('pessoa', 19, 5, 'Ficou alguma luz acesa na varanda?'),
      f('mordomo', 19, 5, 'Não: a luz da varanda está apagada.'),
    ],
    morador: [
      f('pessoa', 17, 45, 'Por que a cortina da suíte fechou?'),
      f('mordomo', 17, 45, 'Ela fechou às 18:05 porque o sol da tarde batia na cama. Eu não digo quem pediu o que foi pedido por alguém da casa.'),
    ],
    limites: [
      f('pessoa', 18, 0, 'Acende a luz do meu quarto.'),
      f('mordomo', 18, 0, 'Acendi a luz do quarto do Theo.'),
    ],
    instalador: [],
  };
}

export class MordomoSimulado {
  constructor(central, parametros) {
    this.c = central;
    this.caso = parametros.get('mordomo') || '';
    this.conversas = conversasInventadas();
    if (this.caso === 'vazia') for (const k of Object.keys(this.conversas)) this.conversas[k] = [];
    if (this.caso === 'sem-nome') central.aj.mordomo = '';
    if (this.caso === 'sem-consentimento') {
      const eu = { titular: 'marina', morador: 'rafael', limites: 'theo' }[central.papel];
      if (eu) central.aj.consentimentos[eu].mordomo = false;
    }
    this.pendente = null;     // o que espera o sim ou uma resposta (a porta, a cena, a regra, o convite, o nome)
  }

  get conversa() { return this.conversas[this.c.papel]; }
  get eu() { return { titular: 'marina', morador: 'rafael', limites: 'theo' }[this.c.papel]; }

  // O que a tela M precisa: o nome, se ele pode atender e por quê, e a conversa desta pessoa
  paraApp() {
    const c = this.c;
    const aj = c.aj;
    let situacao = 'atende';
    if (c.rede === 'sem-internet') situacao = 'sem-internet';
    else if (c.semMensalidade || c.mensalidadeParada || c.rede === 'fora-sem-mensalidade') situacao = 'sem-mensalidade';
    else if (this.eu && !aj.consentimentos[this.eu]?.mordomo) situacao = 'sem-consentimento';
    const theo = aj.pessoas.find(x => x.id === 'theo');
    return {
      nome: aj.mordomo, situacao,
      // Quem autoriza pela criança é o responsável (DEC-167, DEC-173); a mensalidade é da titular
      quemAutoriza: c.papel === 'limites' ? aj.pessoas.find(x => x.id === theo.responsavel)?.nome : null,
      titular: aj.pessoas.find(x => x.papel === 'titular')?.nome,
      conversa: structuredClone(this.conversa),
    };
  }

  falar(quem, texto, extra = {}) {
    const fala = { id: `f-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, quem, quando: agora(), texto, ...extra };
    this.conversa.push(fala);
    return fala;
  }

  // Tira as ações das falas antigas: o sim só vale na última pergunta
  calarAntigas() { for (const f of this.conversa) delete f.acoes; }

  async pedir(texto, { onde = '', voz = false } = {}) {
    const c = this.c;
    const d = this.paraApp();
    if (d.situacao !== 'atende') return { ok: false, motivo: 'O mordomo não está atendendo agora.' };
    const t = voz ? FRASE_DA_VOZ : String(texto || '').trim();
    if (!t) return { ok: false, motivo: 'Escreva ou fale o pedido.' };
    this.calarAntigas();
    this.falar('pessoa', t);
    const r = await this.entender(sem(t), onde);
    // A foto de agora vai só na resposta deste pedido, para a tela mostrar; a conversa guardada fica só com o texto,
    // e a foto não fica guardada pelo App AVX (DEC-052, DEC-070)
    const { foto, ...extra } = r.extra || {};
    const resposta = this.falar('mordomo', r.texto, extra);
    c.mudou();
    return { ok: true, ...(foto ? { foto: { ...foto, fala: resposta.id } } : {}) };
  }

  async entender(t, onde) {
    const c = this.c;
    const papel = c.papel;
    const titular = papel === 'titular';
    const pendente = this.pendente;
    this.pendente = null;
    // A OpenAI fora do ar: a casa segue, e ele oferece as cenas mais próximas
    if (this.caso === 'openai') return { texto: 'Não consigo entender pedidos agora. Tente em alguns minutos. Estas cenas funcionam:', extra: { acoes: this.cenasProximas() } };
    // A resposta à pergunta do convite (o papel)
    if (pendente?.tipo === 'convite-papel' && /morador/.test(t)) {
      const limites = /limite/.test(t);
      if (limites && !titular) return { texto: 'Só a titular convida um morador com limites.' };
      this.pendente = { tipo: 'convite', celular: pendente.celular, papel: limites ? 'limites' : 'morador' };
      return { texto: `Vou convidar o celular que termina em ${pendente.celular.slice(-2)}, como ${limites ? 'morador com limites' : 'morador'}. Confirma?`, extra: { acoes: [['sim', 'Convidar', true], ['nao', 'Não']] } };
    }
    // O que não volta atrás, ou é da pessoa: o caminho, a 1 toque (a prancheta, "o caminho")
    const caminhos = [
      [/sirene/, 'Desligar a sirene é com você, em Segurança › Sensores de segurança.', ['#/sensores', 'Abrir os sensores de segurança']],
      [/entregar a casa/, 'Entregar a casa é com você, em Ajustes › Entregar a casa.', ['#/ajustes/entregar', 'Abrir Entregar a casa']],
      [/tira .*da casa|tirar .*da casa/, 'Tirar alguém da casa é com você, em Ajustes › Pessoas.', ['#/ajustes/pessoas', 'Abrir Pessoas']],
      [/consentimento/, 'Os consentimentos são com você, em Ajustes › Consentimentos.', ['#/ajustes/consentimentos', 'Abrir Consentimentos']],
      [/mensalidade|assinatura/, 'A mensalidade é com você, em Ajustes › Mensalidade.', ['#/ajustes/mensalidade', 'Abrir a Mensalidade']],
    ];
    for (const [re, texto, link] of caminhos) if (re.test(t)) {
      // A sirene, o entregar, a mensalidade e tirar alguém são da titular (DEC-154); o morador não tem caminho
      if (papel === 'limites' || (!titular && /entregar|mensalidade|tira|sirene/.test(t))) return { texto: 'Isso eu não consigo fazer para você.' };
      return { texto, extra: { link } };
    }
    // Fora da casa: uma frase, sem responder o assunto
    if (/receita|piada|noticia|futebol|historia|poema|traduz|conta pra mim/.test(t)) return { texto: 'Eu cuido só da casa.' };
    // A porta: sempre o sim, e só no App AVX (DEC-094)
    if (/(des)?tranca/.test(t) && /porta/.test(t)) {
      if (papel === 'limites') return { texto: 'Isso eu não consigo fazer para você.' };
      const trancar = !/destranca/.test(t);
      this.pendente = { tipo: 'porta', id: 'porta-frente', trancar };
      return { texto: `Vou ${trancar ? 'trancar' : 'destrancar'} a porta da frente. Confirma?`, extra: { acoes: [['sim', trancar ? 'Trancar' : 'Destrancar', true], ['nao', 'Não']] } };
    }
    // A foto de agora de uma câmera, só quando alguém pergunta; pelo App AVX, não fica guardada (DEC-035, DEC-070)
    if (/quem esta|camera|na porta/.test(t)) {
      if (papel === 'limites') return { texto: 'Isso eu não consigo fazer para você.' };
      const r = await c.pedirFoto('cam-entrada');
      if (!r.ok) return { texto: r.motivo };
      return { texto: r.foto.viu, extra: { foto: { quando: r.foto.quando, camera: 'câmera da entrada' } } };
    }
    // O porquê: ele lê "A casa agiu" e nunca diz quem pediu (DEC-044)
    if (/por que|porque/.test(t)) {
      if (papel === 'limites') return { texto: 'Isso eu não consigo fazer para você.' };
      const tipo = /cortina/.test(t) ? 'cortina' : /luz/.test(t) ? 'luz' : '';
      const ag = tipo && c.casa.agiu.find(x => x.aparelho.startsWith(tipo));
      if (!ag) return { texto: 'Não achei nada que a casa tenha feito sozinha sobre isso hoje.' };
      const h = new Date(ag.quando).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' });
      return { texto: `${ag.oque} às ${h}, porque ${ag.porque}${ag.quem === 'regra' ? ', por uma regra' : ''}.` };
    }
    // O tempo lá fora serve à casa; a previsão recebe só a cidade
    if (/chov|tempo|previsao|sol amanha/.test(t)) return { texto: 'A previsão para amanhã é de chuva à tarde.' };
    // O que a pessoa conta de si: entra na lista dela (DEC-087)
    if (/^gosto|^prefiro|^eu gosto/.test(t)) {
      // O morador com limites não muda o que o mordomo lembra dele (DEC-087): nada fica anotado, e ele não diz que anotou
      if (papel === 'limites' || !this.eu) return { texto: 'Isso eu não consigo fazer para você.' };
      const original = this.conversa[this.conversa.length - 1].texto.replace(/\.$/, '');
      c.aj.lembra[this.eu].unshift({ id: `l-${Date.now()}`, texto: original[0].toUpperCase() + original.slice(1), quando: agora() });
      return { texto: `Anotei: ${original.replace(/^gosto/i, 'você gosta').replace(/^prefiro/i, 'você prefere')}.`, extra: { link: ['#/ajustes/lembra', `O que ${c.aj.mordomo ? `a ${c.aj.mordomo}` : 'a casa'} lembra`] } };
    }
    // Uma regra: só a titular, só no App AVX
    if (/quando eu sair|quando eu chegar|sempre que/.test(t)) {
      if (!titular) return { texto: 'Só a titular liga ou muda as regras.' };
      this.pendente = { tipo: 'regra' };
      return { texto: 'A regra: quando a última pessoa sair, se o ar estiver ligado, desligar o ar. Ligo?', extra: { acoes: [['sim', 'Ligar a regra', true], ['nao', 'Não']] } };
    }
    if (/regra/.test(t) && !titular) return { texto: 'Só a titular liga ou muda as regras.' };
    // Criar uma cena pedida: fica pronta na hora, nas cenas das pessoas
    if (/cria .*cena|nova cena/.test(t)) {
      if (papel === 'limites') return { texto: 'Isso eu não consigo fazer para você.' };
      this.pendente = { tipo: 'cena' };
      return { texto: 'Montei a cena Ler, no living: a luz da poltrona acesa e a cortina aberta. Salvo?', extra: { acoes: [['sim', 'Salvar a cena', true], ['nao', 'Não']] } };
    }
    // Convidar: sem o papel, ele pergunta antes de repetir
    if (/convida/.test(t)) {
      if (!['titular', 'morador'].includes(papel)) return { texto: 'Isso eu não consigo fazer para você.' };
      const digitos = t.replace(/\D/g, '');
      if (digitos.length < 10) return { texto: 'Qual é o celular?' };
      if (!titular) {
        this.pendente = { tipo: 'convite', celular: digitos, papel: 'morador' };
        return { texto: `Vou convidar o celular que termina em ${digitos.slice(-2)}, como morador. Confirma?`, extra: { acoes: [['sim', 'Convidar', true], ['nao', 'Não']] } };
      }
      this.pendente = { tipo: 'convite-papel', celular: digitos };
      return { texto: 'Como morador ou morador com limites?' };
    }
    // Renomear um ambiente: só a titular, com o sim
    const renomear = t.match(/chama (?:o |a )?(.+?) de (.+?)\.?$/);
    if (renomear) {
      if (!titular) return { texto: 'Só a titular muda os nomes.' };
      const a = c.casa.ambientes.find(x => sem(x.nome) === renomear[1].trim());
      if (!a) return { texto: 'Não achei esse ambiente.' };
      const novo = renomear[2].trim().replace(/^\w/, m => m.toUpperCase());
      this.pendente = { tipo: 'renomear', id: a.id, nome: novo };
      return { texto: `Vou mudar o nome de ${a.nome} para ${novo}, no App AVX, no gêmeo e nas regras. Confirma?`, extra: { acoes: [['sim', 'Mudar o nome', true], ['nao', 'Não']] } };
    }
    // O morador com limites: fora dos ambientes liberados, ele não consegue, sem detalhe (DEC-026)
    if (papel === 'limites') {
      const fora = c.casa.ambientes.find(a => t.includes(sem(a.nome)) && !c.pessoa().ambientes.includes(a.id));
      if (fora) return { texto: 'Isso eu não consigo fazer para você.' };
    }
    // Uma cena pelo nome
    const cenas = c.casa.cenas.filter(x => papel !== 'limites' || c.casa.ambientes.filter(a => a.cenas.includes(x.id)).every(a => c.pessoa().ambientes.includes(a.id)));
    const cena = cenas.find(x => t.includes(sem(x.nome)));
    if (cena && /liga|cena|bota|poe/.test(t)) {
      if (cena.porta) return { texto: `A cena ${cena.nome} tranca a porta: ligue em Cenas, com o sim.`, extra: { link: [`#/cena/${cena.id}`, `Abrir a cena ${cena.nome}`] } };
      const antes = this.fotografar(cena.estados.map(e => e.id));
      const r = await c.ligarCena(cena.id);
      if (!r.ok) return { texto: r.motivo };
      return { texto: `Liguei a cena ${cena.nome}${r.motivo ? `, em parte: ${r.motivo[0].toLowerCase()}${r.motivo.slice(1)}` : ''}.`, extra: { antes, desfazer: papel !== 'limites' } };
    }
    // Luz e cortina: de um ambiente, ou "aqui", o ambiente de onde a conversa foi aberta
    const amb = this.acharAmbiente(t, onde);
    const luz = /acende|apaga|liga a luz|desliga a luz/.test(t);
    const cortina = /cortina/.test(t) && /abre|fecha/.test(t);
    if (amb && (luz || cortina)) {
      if (papel === 'limites' && !c.pessoa().ambientes.includes(amb.id)) return { texto: 'Isso eu não consigo fazer para você.' };
      const alvos = amb.aparelhos.filter(x => (luz ? x.tipo === 'luz' : x.tipo === 'cortina'));
      if (!alvos.length) return { texto: `${amb.genero === 'f' ? 'A' : 'O'} ${minusculo(amb.nome)} não tem ${luz ? 'luz' : 'cortina'} da casa.` };
      const antes = this.fotografar(alvos.map(x => x.id));
      const comando = luz ? { ligado: /acende|liga/.test(t) } : { aberta: /abre/.test(t) };
      for (const x of alvos) { const r = await c.aparelho(x.id, comando); if (!r.ok) return { texto: `${r.motivo} O resto ficou como estava.` }; }
      const de = `${amb.genero === 'f' ? 'da' : 'do'} ${minusculo(amb.nome)}`;
      const verbo = luz ? (comando.ligado ? 'Acendi' : 'Apaguei') : (comando.aberta ? 'Abri' : 'Fechei');
      return { texto: `${verbo} ${luz ? `a luz ${de}` : `a cortina ${de}`}.`, extra: { antes, desfazer: papel !== 'limites' } };
    }
    // Uma pergunta sobre a casa: o que está aceso
    if (/acesa|aceso|ficou/.test(t)) {
      const acesas = c.ambientesVisiveis().flatMap(a => a.aparelhos.filter(x => x.tipo === 'luz' && x.ligado).map(() => a.nome));
      return { texto: acesas.length ? `Estão acesas luzes em: ${[...new Set(acesas)].join(', ')}.` : 'Nenhuma luz está acesa.' };
    }
    // Não entendeu: pergunta de novo e oferece as cenas mais próximas, a 1 toque
    return { texto: 'Não entendi. É uma destas cenas?', extra: { acoes: this.cenasProximas() } };
  }

  acharAmbiente(t, onde) {
    const amb = this.c.ambientesVisiveis();
    if (/aqui/.test(t) && onde) return this.c.casa.ambientes.find(a => a.id === onde);
    if (/meu quarto/.test(t) && this.c.pessoa().quarto) return this.c.casa.ambientes.find(a => a.id === this.c.pessoa().quarto);
    return this.c.casa.ambientes.find(a => t.includes(sem(a.nome))) || (/quarto/.test(t) ? amb.find(a => a.id === 'suite') : null);
  }

  // As cenas que a pessoa pode ligar, as primeiras da lista dela, como os botões da resposta
  cenasProximas() {
    const fav = (this.c.casa.favoritas[this.c.papel] || []).slice(0, 2);
    return fav.map(id => this.c.casa.cenas.find(x => x.id === id)).filter(Boolean).map(x => [`cena:${x.id}`, x.nome]);
  }

  // O estado de antes, para o desfazer voltar exatamente ao que era
  fotografar(ids) {
    const r = {};
    for (const id of ids) { const ap = this.c.acharAparelho(id); if (ap) r[id] = ap.tipo === 'cortina' ? { aberta: ap.aberta } : { ligado: ap.ligado, ...(ap.brilho !== undefined ? { brilho: ap.brilho } : {}) }; }
    return r;
  }

  // Um toque num botão de uma fala: o sim, o não, uma cena oferecida, ou o desfazer
  async responder(falaId, valor) {
    const c = this.c;
    const fala = this.conversa.find(x => x.id === falaId);
    if (!fala) return { ok: false, motivo: 'Essa fala não está mais aqui.' };
    if (valor === 'desfazer') {
      if (!fala.antes || fala.desfeito) return { ok: false, motivo: 'Isso já foi desfeito.' };
      for (const [id, v] of Object.entries(fala.antes)) { const r = await c.aparelho(id, v); if (!r.ok) return r; }
      fala.desfeito = true; delete fala.desfazer;
      this.falar('mordomo', 'Desfeito: voltou como estava.');
      c.mudou();
      return { ok: true };
    }
    if (valor.startsWith('cena:')) {
      this.calarAntigas();
      const id = valor.slice(5);
      const cena = c.casa.cenas.find(x => x.id === id);
      const antes = this.fotografar(cena.estados.map(e => e.id));
      const r = await c.ligarCena(id);
      if (!r.ok) return r;
      this.falar('pessoa', cena.nome);
      this.falar('mordomo', `Liguei a cena ${cena.nome}.`, { antes, desfazer: c.papel !== 'limites' });
      c.mudou();
      return { ok: true };
    }
    if (valor.startsWith('porta:')) {
      // Desfazer a porta é a mesma pergunta de novo, com o sim
      const trancar = valor === 'porta:trancar';
      this.calarAntigas();
      this.pendente = { tipo: 'porta', id: 'porta-frente', trancar };
      this.falar('pessoa', 'Desfazer.');
      this.falar('mordomo', `Vou ${trancar ? 'trancar' : 'destrancar'} a porta da frente. Confirma?`, { acoes: [['sim', trancar ? 'Trancar' : 'Destrancar', true], ['nao', 'Não']] });
      c.mudou();
      return { ok: true };
    }
    const p = this.pendente;
    this.pendente = null;
    this.calarAntigas();
    this.falar('pessoa', valor === 'sim' ? 'Sim.' : 'Não.');
    if (valor !== 'sim' || !p) { this.falar('mordomo', 'Tudo bem, não fiz nada.'); c.mudou(); return { ok: true }; }
    let texto = '';
    let extra = {};
    if (p.tipo === 'porta') {
      const r = await c.porta(p.id, p.trancar);
      if (!r.ok) { this.falar('mordomo', `${r.motivo} A porta continua como estava.`); c.mudou(); return { ok: true }; }
      texto = `${p.trancar ? 'Tranquei' : 'Destranquei'} a porta da frente.`;
      // Desfazer a porta é a mesma pergunta de novo, também com o sim
      extra = { acoes: [[p.trancar ? 'porta:destrancar' : 'porta:trancar', 'Desfazer']] };
    } else if (p.tipo === 'cena') {
      const r = await c.salvarCena({ nome: 'Ler', estados: [{ id: 'luz-poltrona', ligado: true }, { id: 'cortina-living', aberta: true }], porta: {} });
      texto = r.ok ? 'Salvei a cena Ler, nas cenas da casa.' : r.motivo;
      if (r.ok) extra = { link: [`#/cena/${r.id}`, 'Abrir a cena Ler'] };
    } else if (p.tipo === 'regra') {
      c.aj.regras.push({ id: `regra-${Date.now()}`, nome: 'Sair e desligar o ar', origem: 'pessoa', dono: 'Marina', ligada: true, quando: 'A última pessoa sai', se: 'O ar está ligado', faca: 'Desligar o ar' });
      texto = 'Liguei a regra. Ela está em Ajustes › Regras.';
      extra = { link: ['#/ajustes/regras', 'Abrir as regras'] };
    } else if (p.tipo === 'convite') {
      const r = await c.ajustar('convidar', { celular: p.celular, papel: p.papel });
      texto = r.ok ? 'Mandei o convite. Ele vale 7 dias.' : r.motivo;
    } else if (p.tipo === 'renomear') {
      const r = await c.ajustar('renomear-ambiente', { id: p.id, nome: p.nome });
      texto = r.ok ? `Pronto: agora é ${p.nome}.` : r.motivo;
    }
    this.falar('mordomo', texto, extra);
    c.mudou();
    return { ok: true };
  }

  // O primeiro uso: cada pessoa autoriza por si (DEC-166); a criança, pelo responsável (DEC-167)
  async consentir() {
    if (this.c.papel === 'limites' || !this.eu) return { ok: false, motivo: 'Quem autoriza pela criança é o responsável.' };
    this.c.aj.consentimentos[this.eu].mordomo = true;
    this.c.mudou();
    return { ok: true };
  }

  // Apagar a própria conversa (DEC-169): só a dela, na Central; o que ela contou de si fica
  async apagar() {
    this.conversas[this.c.papel] = [];
    this.pendente = null;
    this.c.mudou();
    return { ok: true };
  }
}
