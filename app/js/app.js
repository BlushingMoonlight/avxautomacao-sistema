// O App AVX: escolhe a tela pelo endereço (#/, #/ambiente/living, #/aparelho/luz-teto, #/agiu, #/aviso/<id>), pede o
// estado à Central e manda os comandos dela. As telas são funções que devolvem o HTML (js/telas/); os toques chegam
// aqui por data-acao. Nada da casa fica guardado no celular: o estado vive só na memória, enquanto o app está aberto.

import { abrirCentral } from './central.js';
import * as casa from './telas/casa.js';
import { aindaNao } from './telas/outras.js';
import { quemEntrou } from './telas/moldura.js';

const raiz = document.getElementById('app');
const anuncio = document.getElementById('anuncio');
const parametros = new URLSearchParams(location.search);
const central = await abrirCentral(parametros);

let estado = null;
let ultimo = null;          // a casa e a pessoa da última resposta, para o topo do erro
let erro = null;
let resultado = null;      // o último comando que não deu certo, para a tela mostrar com o tentar de novo
let repetir = null;        // o comando que o "Tentar de novo" repete

async function carregar() {
  try { estado = await central.estado(); erro = null; ultimo = { casa: estado.casa, pessoa: estado.pessoa }; } catch (e) { estado = null; erro = e; }
  quemEntrou(estado?.pessoa.papel || ultimo?.pessoa.papel);
  desenhar();
}

function desenhar() {
  const [tela = '', id, passo] = location.hash.replace(/^#\/?/, '').split('/');
  const ctx = { estado, erro, resultado, ultimo };
  let html;
  if (tela === '' || tela === 'casa') html = casa.inicio(ctx);
  else if (tela === 'aviso') html = casa.aviso(ctx, id, passo);
  else if (tela === 'agiu') html = casa.agiu(ctx);
  else if (tela === 'silencio') html = casa.silencio(ctx);
  else if (tela === 'ambiente') html = casa.ambiente(ctx, id);
  else if (tela === 'aparelho') html = casa.aparelho(ctx, id, passo);
  else html = aindaNao(ctx, tela);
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
  const b = e.target.closest('[data-acao]');
  if (!b || b.tagName === 'FORM' || !estado && b.dataset.acao !== 'tentar') return;
  const { acao, id, valor, campo, depois } = b.dataset;
  if (acao === 'tentar') { resultado = null; if (repetir) repetir(); else carregar(); return; }
  if (acao === 'cena') return comandar(() => central.ligarCena(id), 'Cena ligada.');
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
  const f = e.target.closest('form[data-acao="renomear"]');
  if (!f) return;
  e.preventDefault();
  const nome = new FormData(f).get('nome');
  comandar(() => central.renomear(f.dataset.id, String(nome || '')), 'Nome salvo.', `#/aparelho/${f.dataset.id}`);
});

window.addEventListener('hashchange', () => { resultado = null; repetir = null; desenhar(); window.scrollTo(0, 0); raiz.querySelector('h1')?.focus({ preventScroll: true }); });
central.ouvir(() => carregar());

if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');

await carregar();
