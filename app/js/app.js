// O App AVX: escolhe a tela pelo endereço (#/, #/ambiente/living, #/aparelho/luz-teto, #/agiu, #/aviso/<id>, #/cenas,
// #/cena/<id>[/porta|apagar|mudar], #/cenas/criar, #/cenas/mordomo, #/seguranca, #/confirmar/<porta|alarme>,
// #/porta/<id>[/confirmar], #/alarme[/confirmar], #/cameras, #/camera/<id>, #/sensores[/desligar],
// #/ajustes[/<assunto>[/<item>[/<passo>]]], #/mordomo[/<ambiente>][/ouvindo|/apagar]), pede o
// estado à Central e manda os comandos dela. As telas são funções que devolvem o HTML (js/telas/); os toques chegam
// aqui por data-acao. Nada da casa fica guardado no celular: o estado vive só na memória, enquanto o app está aberto.
// Com a Central de verdade, o celular que ainda não entrou vê a entrada (js/telas/entrada.js): o link da mensagem
// (#/entrar/<tipo>/<código da Central>/<código>) é lido e tirado do endereço na hora (DEC-198, DEC-201).

import { abrirCentral, CentralReal, lerLink, entradaGuardada } from './central.js';
import { entrada as telaEntrada } from './telas/entrada.js';
import * as casa from './telas/casa.js';
import * as cenas from './telas/cenas.js';
import * as seg from './telas/seguranca.js';
import { ajustes, AVISO_HOSPEDES } from './telas/ajustes.js';
import { mordomo } from './telas/mordomo.js';
import { quemEntrou } from './telas/moldura.js';
import * as voz from './voz.js';

const raiz = document.getElementById('app');
const anuncio = document.getElementById('anuncio');
const parametros = new URLSearchParams(location.search);
// O link: lido e tirado do endereço antes de tudo, para não ficar no histórico do navegador (DEC-198)
const link = lerLink(location.hash);
if (link) history.replaceState(null, '', `${location.pathname}${location.search}#/`);
let central = await abrirCentral(parametros);
const real = !central || central instanceof CentralReal;
// Com o link, a entrada nova manda: a guardada (que pode já não valer) nem liga, para não derrubar a tela do link
if (real && link) central = null;
// A entrada (null quando a pessoa já está na casa): com o link, o celular para escrever; sem entrada guardada, a orientação
let ent = real && link ? { tela: 'link', link } : real && !central ? { tela: 'sem-link' } : null;

let estado = null;
let ultimo = null;          // a casa e a pessoa da última resposta, para o topo do erro
let erro = null;
let resultado = null;      // o último comando que não deu certo, para a tela mostrar com o tentar de novo
let repetir = null;        // o comando que o "Tentar de novo" repete
let rascunho = null;       // o que a pessoa escreveu num formulário que não passou, para não perder
let fotos = {};            // a foto de agora de cada câmera, só enquanto a tela dela está aberta (DEC-070)
let foraDaCena = null;     // a cena de entrega guardada sem um aparelho: { cena, ids }, para a C2 avisar (DEC-198)

// A entrada deixou de valer (a pessoa foi tirada, a casa foi entregue): sai a chave, e volta a orientação. Só vale o
// aviso da Central que está em uso: uma Central largada não muda mais a tela.
function sairDaCasa(c = central) {
  if (c !== central) return;
  central?.largar?.();
  entradaGuardada.apagar(); central = null; estado = null; ent = { tela: 'sem-link' }; desenhar();
}

function ligar(c) {
  if (central && central !== c) central.largar?.();
  central = c;
  if (c instanceof CentralReal) c.saiu = () => sairDaCasa(c);
  c.ouvir(() => { if (!ent && central === c) carregar(); });
}

// No iPhone, fora da Tela de Início, o lembrete de pôr o app lá (DEC-198)
const iphone = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const naTelaDeInicio = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;

async function entrarNaCasa(celular, codigo) {
  ent = { ...ent, tela: 'conferindo', celular, codigo, motivo: null };
  desenhar();
  const c = new CentralReal(ent.link.central);
  const r = await c.entrar(celular, codigo);
  if (!r.ok) {
    const tela = ['espera', 'mensalidade', 'dentro', 'sem-central'].includes(r.por) ? r.por : 'link';
    ent = { ...ent, tela, motivo: tela === 'link' ? r.motivo : null };
    desenhar();
    raiz.querySelector(tela === 'link' ? '[name="celular"]' : 'h1')?.focus();
    return;
  }
  entradaGuardada.guardar(ent.link.central, c.chave);
  ligar(c);
  if (iphone() && !naTelaDeInicio()) {
    let e = null;
    try { e = await c.estado(); } catch { /* o nome vem depois */ }
    ent = { tela: 'entrou', link: ent.link, nome: e?.pessoa?.nome, casa: e?.casa?.nome };
    desenhar();
    raiz.querySelector('h1')?.focus();
    return;
  }
  ent = null;
  await carregar();
  raiz.querySelector('h1')?.focus();
}

async function carregar() {
  if (ent || !central) return desenhar();
  try { estado = await central.estado(); erro = null; ultimo = { casa: estado.casa, pessoa: estado.pessoa }; } catch (e) {
    estado = null; erro = e;
    if (e.entrar) return;               // a CentralReal já avisou (saiu) e a tela já voltou à entrada
  }
  quemEntrou(estado?.pessoa.papel || ultimo?.pessoa.papel);
  desenhar();
}

function desenhar() {
  if (ent) {
    raiz.innerHTML = telaEntrada(ent);
    document.title = `${raiz.querySelector('h1')?.textContent || 'App AVX'} · App AVX`;
    return;
  }
  const partes = location.hash.replace(/^#\/?/, '').split('/');
  const [tela = '', id, passo] = partes;
  const ctx = { estado, erro, resultado, ultimo, fotos, rascunho, foraDaCena };
  let html;
  // De fora, sem a mensalidade, a Central manda só o nome da casa e da pessoa (DEC-011, DEC-201): todas as telas mostram
  // o início, que diz o porquê; só a mensalidade abre, para o titular
  const semAcesso = estado?.rede === 'fora' && !estado.mensalidade && !(tela === 'ajustes' && id === 'mensalidade');
  if (semAcesso || tela === '' || tela === 'casa') html = casa.inicio(ctx);
  else if (tela === 'aviso') html = casa.aviso(ctx, id, passo);
  else if (tela === 'agiu') html = casa.agiu(ctx);
  else if (tela === 'silencio') html = casa.silencio(ctx);
  else if (tela === 'ambiente') html = casa.ambiente(ctx, id);
  else if (tela === 'aparelho') html = casa.aparelho(ctx, id, passo);
  else if (tela === 'cenas' && id === 'criar') html = cenas.criar(ctx);
  else if (tela === 'cenas' && id === 'mordomo') html = cenas.doMordomo(ctx);
  else if (tela === 'cenas') html = cenas.lista(ctx);
  else if (tela === 'cena') html = cenas.cena(ctx, id, passo);
  else if (tela === 'seguranca') html = seg.seguranca(ctx);
  else if (tela === 'confirmar') html = seg.confirmar(ctx, id);
  else if (tela === 'porta') html = seg.porta(ctx, id, passo);
  else if (tela === 'alarme') html = seg.alarme(ctx, id);
  else if (tela === 'cameras') html = seg.cameras(ctx);
  else if (tela === 'camera') html = seg.camera(ctx, id);
  else if (tela === 'sensores') html = seg.sensores(ctx, id);
  else if (tela === 'ajustes') html = ajustes(ctx, partes.slice(1));
  else if (tela === 'mordomo') html = mordomo(ctx, partes.slice(1));
  else html = casa.inicio(ctx);
  raiz.innerHTML = html;
  document.title = `${raiz.querySelector('h1')?.textContent || 'App AVX'} · App AVX`;
}

function avisar(texto) { anuncio.textContent = ''; requestAnimationFrame(() => { anuncio.textContent = texto; }); }

// Depois de um comando, a tela é desenhada de novo: o foco volta ao mesmo controle, para o teclado e o leitor de tela
function guardarFoco() {
  const e = document.activeElement?.closest?.('[data-acao]');
  return e ? `[data-acao="${e.dataset.acao}"][data-id="${e.dataset.id}"]${e.dataset.valor ? `[data-valor="${e.dataset.valor}"]` : ''}` : null;
}

async function comandar(fazer, deuCerto, depois) {
  const foco = guardarFoco();
  const r = await fazer();
  resultado = r.ok ? null : r;
  repetir = r.ok ? null : () => comandar(fazer, deuCerto, depois);
  if (r.ok && deuCerto) avisar(deuCerto);
  if (r.ok && typeof depois === 'function') depois = await depois();
  if (r.ok && depois && location.hash !== depois) { location.hash = depois; return; }
  await carregar();
  if (foco) raiz.querySelector(foco)?.focus();
}

// O pedido ao mordomo: a foto de agora, quando vem, fica só na memória, enquanto a conversa está aberta (DEC-070)
async function pedirAoMordomo(texto, contexto) {
  const r = await central.pedir(texto, contexto);
  if (r.ok) fotos = r.foto ? { mordomo: r.foto } : {};
  return r;
}

// Depois de um pedido ao mordomo, a última fala aparece e o foco volta ao campo, para o próximo pedido
function irAoFim() {
  const ultima = raiz.querySelector('.conversa > li:last-child');
  if (ultima) { ultima.scrollIntoView({ block: 'nearest' }); avisar(ultima.querySelector('p')?.textContent || ''); }
  raiz.querySelector('form[data-acao="pedir"] input')?.focus({ preventScroll: true });
}

const LIMITES = { temperatura: [16, 30], brilho: [10, 100] };
function valorAtual(id, campo) {
  for (const a of estado.ambientes) {
    if (a.clima?.id === id) return a.clima[campo];
    const x = a.aparelhos.find(y => y.id === id);
    if (x) return x[campo];
  }
  return null;
}

raiz.addEventListener('click', e => {
  // O "Falar" abre o microfone no próprio toque, que o iPhone exige; a Central simulada não grava nada
  if (e.target.closest('a[href$="/ouvindo"]') && central instanceof CentralReal) voz.comecar();
  const b = e.target.closest('[data-acao]');
  // A entrada: voltar ao celular, tentar de novo e ir para a casa
  if (b?.dataset.acao === 'entrada-voltar') { ent = { ...ent, tela: 'link', motivo: null }; desenhar(); raiz.querySelector('[name="celular"]')?.focus(); return; }
  if (b?.dataset.acao === 'entrada-tentar') return entrarNaCasa(ent.celular, ent.codigo);
  if (b?.dataset.acao === 'entrada-casa') { ent = null; return carregar().then(() => raiz.querySelector('h1')?.focus()); }
  // Na C2, marcar um estado só muda o formulário; a cena vai à Central no "Salvar"
  // No convite, a titular escolhe o papel: muda só o formulário, que vai no "Enviar"
  if (b?.dataset.acao === 'escolher') {
    const f = b.closest('form');
    f.querySelectorAll('[data-acao="escolher"]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    f.querySelector('[name="papel"]').value = b.dataset.valor;
    f.querySelector('[data-escolhido]').textContent = `Escolhido: ${b.textContent.toLowerCase()}.`;
    return;
  }
  if (b?.dataset.acao === 'marcar') {
    const sim = b.getAttribute('aria-checked') !== 'true';
    b.setAttribute('aria-checked', String(sim));
    b.querySelector('.interruptor__estado').textContent = sim ? b.dataset.sim : b.dataset.nao;
    return;
  }
  if (!b || b.tagName === 'FORM' || !estado && b.dataset.acao !== 'tentar') return;
  const { acao, id, valor, campo, depois } = b.dataset;
  if (acao === 'tentar') { resultado = null; if (repetir) repetir(); else carregar(); return; }
  if (acao === 'cena') {
    // Com a porta ou o alarme, o sim vem na tela da cena (DEC-094): com-porta tranca e arma; sem-porta, só os aparelhos
    return comandar(() => central.ligarCena(id, { porta: valor === 'com-porta' }), valor === 'com-porta' ? 'Cena ligada, porta trancada e alarme armado.' : 'Cena ligada.', depois);
  }
  if (acao === 'favorita') {
    const sim = b.getAttribute('aria-checked') !== 'true';
    return comandar(() => central.favorita(id, sim), sim ? 'Nas suas favoritas.' : 'Fora das suas favoritas.');
  }
  if (acao === 'sozinha') return comandar(() => central.sozinha(id, valor === 'sim'), valor === 'sim' ? 'A cena roda sozinha.' : 'A cena não roda mais sozinha.');
  if (acao === 'porta') return comandar(() => central.porta(id, valor === 'trancar'), valor === 'trancar' ? 'Porta trancada.' : 'Porta destrancada.', depois);
  if (acao === 'alarme') return comandar(() => central.alarme(valor === 'armar'), valor === 'armar' ? 'Alarme armado.' : 'Alarme desarmado.', depois);
  if (acao === 'sirene') return comandar(() => central.sirene(valor === 'ligar'), valor === 'ligar' ? 'Sirene ligada.' : 'Sirene desligada.', depois);
  if (acao === 'testar') return comandar(() => central.testar(id), 'Respondeu ao teste.');
  if (acao === 'foto') {
    return comandar(async () => { const r = await central.pedirFoto(id); if (r.ok) fotos = { [id]: r.foto }; return r; }, 'A foto chegou.', `#/camera/${id}`);
  }
  if (acao === 'ajuste') {
    // Um ajuste (J): os dados vêm do próprio botão (data-oque, data-id, data-pessoa, data-qual...)
    const { oque, ...d } = b.dataset;
    for (const k of ['dar', 'sim', 'ligada', 'desistir']) if (k in d) d[k] = d[k] === 'true';
    const textos = { 'cancelar-convite': 'Convite cancelado.', 'reenviar-convite': 'Convite reenviado.', consentimento: d.dar ? 'Consentimento dado.' : 'Consentimento retirado.',
      tirar: 'A pessoa saiu da casa.', responsavel: 'Responsável marcado.', titularidade: 'A titularidade passou.', regra: d.ligada ? 'Regra ligada.' : 'Regra desligada.', aviso: 'Aviso salvo.',
      lembrete: d.sim ? 'Lembrete ligado.' : 'Lembrete desligado.', silencio: 'Horário de silêncio salvo.', 'lembra-apagar': 'Apagado.',
      'cancelar-mensalidade': 'Mensalidade cancelada.', 'adicionar-aparelho': 'Aparelho adicionado.', 'por-no-lugar': 'Aparelho no lugar.',
      entregar: d.desistir ? 'Você desistiu de entregar a casa.' : 'Pedido feito.' };
    // O convite reenviado leva um código novo: sai pelo compartilhar do celular, como o convite (DEC-156)
    if (oque === 'reenviar-convite') {
      let texto = '';
      return comandar(async () => { const r = await central.ajustar(oque, d); texto = r.texto || ''; return r; }, textos[oque], async () => {
        if (navigator.share && texto) navigator.share({ text: texto }).catch(() => {}); return depois; });
    }
    return comandar(() => central.ajustar(oque, d), textos[oque] || 'Salvo.', depois);
  }
  // A conversa com o mordomo: o toque num botão de uma fala, a voz, o primeiro consentimento e apagar a conversa
  if (acao === 'mordomo') return comandar(() => central.responderMordomo(id, valor), valor === 'desfazer' ? 'Desfeito.' : null).then(() => setTimeout(irAoFim, 50));
  // A voz: o que o celular gravou desde o "Falar"; sem gravação (a Central simulada, ou o microfone fechado), vai só o
  // aviso de voz, e a Central de verdade responde que o microfone não gravou nada
  if (acao === 'voz') return comandar(async () => pedirAoMordomo('', { onde: id, voz: (await voz.parar()) || true }), null, id ? `#/mordomo/${id}` : '#/mordomo').then(() => setTimeout(irAoFim, 50));
  if (acao === 'consentir-mordomo') return comandar(() => central.consentirMordomo(), 'Autorizado.');
  if (acao === 'apagar-conversa') return comandar(() => central.apagarConversa(), 'Conversa apagada.', depois);
  if (acao === 'compartilhar') {
    // O aviso para hóspedes e funcionários vai pelo compartilhar do celular; sem ele, o texto fica na tela para copiar
    avisar('O aviso para hóspedes e funcionários está pronto para compartilhar.');
    if (navigator.share) navigator.share({ text: AVISO_HOSPEDES }).catch(() => {});
    return;
  }
  if (acao === 'apagar-cena') return comandar(() => central.apagarCena(id), 'Cena apagada.', '#/cenas');
  if (acao === 'ligar') {
    const ligado = b.getAttribute('aria-checked') !== 'true';
    return comandar(() => central.aparelho(id, { ligado }), ligado ? 'Ligado.' : 'Desligado.');
  }
  if (acao === 'cortina') return comandar(() => central.aparelho(id, { aberta: valor === 'abrir' }), valor === 'abrir' ? 'Abrindo.' : 'Fechando.');
  if (acao === 'passo') {
    const [min, max] = LIMITES[campo];
    const novo = Math.min(max, Math.max(min, Number(valorAtual(id, campo)) + Number(valor)));
    const texto = campo === 'brilho' ? `Brilho em ${novo}%.` : `${String(novo).replace('.', ',')} graus.`;
    return comandar(() => central.aparelho(id, { [campo]: novo }), texto);
  }
  if (acao === 'desfazer') return comandar(() => central.desfazer(id), 'Desfeito.');
  if (acao === 'aviso') {
    const textos = { trancar: 'Porta trancada.', armar: 'Alarme armado.', sim: 'A cena está pronta para usar.', nao: 'A cena não foi criada.', dispensar: 'Lembrete dispensado.' };
    // Da casa vazia, volta ao aviso se ainda falta trancar ou armar; resolvido, volta ao início
    const volta = valor === 'trancar' || valor === 'armar'
      ? async () => ((await central.estado()).avisos.some(a => a.id === id) ? `#/aviso/${id}` : '#/')
      : '#/';
    return comandar(() => central.responderAviso(id, valor), textos[valor], depois || volta);
  }
});

raiz.addEventListener('submit', e => {
  const en = e.target.closest('form[data-acao="entrar"]');
  if (en) {
    e.preventDefault();
    const d = new FormData(en);
    return entrarNaCasa(String(d.get('celular') || ''), String(d.get('codigo') || ''));
  }
  const c = e.target.closest('form[data-acao="salvar-cena"]');
  if (c) {
    e.preventDefault();
    const nome = String(new FormData(c).get('nome') || '').trim();
    if (!nome) {
      // O nome em branco: o campo diz o que falta, sem perder os estados marcados
      const campo = c.querySelector('.campo');
      campo.classList.add('campo--erro');
      campo.querySelector('input').setAttribute('aria-invalid', 'true');
      campo.querySelector('.campo__ajuda').textContent = 'Escreva um nome.';
      campo.querySelector('input').focus();
      return;
    }
    const estados = [...c.querySelectorAll('[data-acao="marcar"][data-id]')].map(x => {
      const sim = x.getAttribute('aria-checked') === 'true';
      return x.dataset.tipo === 'cortina' ? { id: x.dataset.id, aberta: sim } : { id: x.dataset.id, ligado: sim };
    });
    const porta = Object.fromEntries([...c.querySelectorAll('[data-porta]')].map(x => [x.dataset.porta, x.getAttribute('aria-checked') === 'true']));
    const salvar = () => central.salvarCena({ id: c.dataset.id || undefined, nome, estados, porta });
    let novo = null;
    // Guardada sem um aparelho (DEC-198): a C2 continua aberta, com o aviso do que ficou de fora
    comandar(async () => {
      const r = await salvar(); novo = r.id;
      foraDaCena = r.ok && r.deFora?.length ? { cena: r.id, ids: r.deFora } : null;
      return r;
    }, 'Cena salva.', async () => (foraDaCena ? `#/cena/${novo}/mudar` : `#/cena/${novo}`));
    return;
  }
  const pedido = e.target.closest('form[data-acao="pedir"]');
  if (pedido) {
    e.preventDefault();
    const texto = String(new FormData(pedido).get('texto') || '');
    return comandar(() => pedirAoMordomo(texto, { onde: pedido.dataset.id }), null).then(() => setTimeout(irAoFim, 50));
  }
  const j = e.target.closest('form[data-acao="convidar"], form[data-acao="pessoa"], form[data-acao="nome-mordomo"], form[data-acao="lembra-corrigir"], form[data-acao="renomear-ambiente"], form[data-acao="criar-ambiente"]');
  if (j) {
    e.preventDefault();
    const dados = Object.fromEntries(new FormData(j));
    const oque = j.dataset.acao;
    if (oque === 'convidar') {
      // O convite sai pelo compartilhar do celular, com o texto e o código prontos (DEC-156)
      rascunho = dados;
      let texto = '';
      return comandar(async () => { const r = await central.ajustar('convidar', dados); texto = r.texto || ''; return r; }, 'Convite enviado.', async () => {
        rascunho = null; if (navigator.share && texto) navigator.share({ text: texto }).catch(() => {}); return '#/ajustes/pessoas'; });
    }
    if (oque === 'pessoa') {
      const limites = j.querySelector('[data-limites]').getAttribute('aria-checked') === 'true';
      const amb = [...j.querySelectorAll('[data-ambiente]')].filter(x => x.getAttribute('aria-checked') === 'true').map(x => x.dataset.ambiente);
      return comandar(() => central.ajustar('pessoa', { id: j.dataset.id, limites, ambientes: amb }), 'Salvo.', '#/ajustes/pessoas');
    }
    const valor = String(dados.valor || '');
    if (oque === 'nome-mordomo') return comandar(() => central.ajustar(oque, { nome: valor }), 'Nome salvo.', '#/ajustes');
    if (oque === 'lembra-corrigir') {
      const base = dados.pessoa ? `#/ajustes/pessoas/${dados.pessoa}/lembra` : '#/ajustes/lembra';
      return comandar(() => central.ajustar(oque, { id: j.dataset.id, pessoa: dados.pessoa, texto: valor }), 'Corrigido.', base);
    }
    if (oque === 'renomear-ambiente') return comandar(() => central.ajustar(oque, { id: j.dataset.id, nome: valor }), 'Nome salvo.', '#/ajustes/ambientes');
    rascunho = dados;
    return comandar(() => central.ajustar('criar-ambiente', { nome: valor }), 'Ambiente criado.', async () => { rascunho = null; return '#/ajustes/ambientes'; });
  }
  const f = e.target.closest('form[data-acao="renomear"]');
  if (!f) return;
  e.preventDefault();
  const nome = new FormData(f).get('nome');
  comandar(() => central.renomear(f.dataset.id, String(nome || '')), 'Nome salvo.', `#/aparelho/${f.dataset.id}`);
});

window.addEventListener('hashchange', () => {
  // Saiu do "Ouvindo" sem enviar: o áudio é jogado fora e o microfone fecha (DEC-020)
  if (!location.hash.endsWith('/ouvindo')) voz.cancelar();
  // A foto não fica guardada: saiu da tela da câmera, ela some da memória
  if (!location.hash.startsWith('#/camera/') && !location.hash.startsWith('#/mordomo')) fotos = {};
  if (foraDaCena && location.hash !== `#/cena/${foraDaCena.cena}/mudar`) foraDaCena = null;
  resultado = null; repetir = null; rascunho = null; desenhar(); window.scrollTo(0, 0); raiz.querySelector('h1')?.focus({ preventScroll: true }); });
if (central) ligar(central);

if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');

await carregar();
