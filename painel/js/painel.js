// O painel técnico da AVX (DEC-213): o roteador (#/, #/secoes, #/centrais, #/centrais/<código>) e as ações. A frota é a
// simulada (js/frota-simulada.js) até o servidor da AVX mandar a de verdade. Cada papel só chega ao que é dele
// (DEC-160): o que não é do papel volta ao início.

import { FrotaSimulada } from './frota-simulada.js';
import { secoes, secoesDo } from './telas/moldura.js';
import { inicio } from './telas/inicio.js';
import { centrais, achar, umaCentral } from './telas/centrais.js';

const frota = new FrotaSimulada(new URLSearchParams(location.search));
const raiz = document.getElementById('painel');
let resultado = null;

const ROTAS = { '': inicio, secoes: ctx => secoes(ctx.pessoa), centrais: (ctx, resto) => resto.length ? umaCentral(ctx, resto) : centrais(ctx) };

function mostrar() {
  // Um endereço malformado cai no início, sem quebrar
  let partes = [];
  try { partes = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent); } catch { partes = []; }
  const [secao = '', ...resto] = partes;
  const permitida = secao === '' || secao === 'secoes' || secoesDo(frota.papel).some(s => s[0] === secao);
  const tela = permitida && ROTAS[secao] ? ROTAS[secao] : inicio;
  raiz.innerHTML = tela({ frota, pessoa: frota.pessoa, resultado }, resto);
  resultado = null;
  document.title = `${raiz.querySelector('h1')?.textContent || 'Painel'} · Painel · AVX`;
}

window.addEventListener('hashchange', () => { mostrar(); raiz.querySelector('h1')?.focus(); });

raiz.addEventListener('input', e => { if (e.target.dataset.acao === 'achar') achar(e.target.value); });

raiz.addEventListener('click', async e => {
  const b = e.target.closest('[data-acao]');
  if (!b || b.tagName === 'INPUT') return;
  if (b.dataset.acao === 'entrar') { resultado = { ok: true, entrar: true }; mostrar(); }
  if (b.dataset.acao === 'voltar') {
    resultado = await frota.voltar(b.dataset.codigo);
    document.getElementById('anuncio').textContent = resultado.ok ? 'Pedido feito: volta nesta madrugada.' : resultado.motivo;
    if (location.hash !== `#/centrais/${b.dataset.codigo}`) location.hash = `#/centrais/${b.dataset.codigo}`; else mostrar();
  }
});

mostrar();
