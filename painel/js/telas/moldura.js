// A moldura de toda tela do painel (a prancheta aprovada, variante A, DEC-160): o topo (a marca, quem entrou e, no
// estreito, "Seções"), as seções numa coluna à esquerda no largo e o conteúdo. Cada papel só encontra o que é dele:
// o suporte, Início e Centrais; o administrador, tudo (DEC-160). As outras seções entram com o PR de cada uma.

import { esc } from '../texto.js';

export const PAPEL = { administrador: 'Administrador', suporte: 'Suporte' };
const SECOES = [['inicio', 'Início', '#/', ['administrador', 'suporte']], ['centrais', 'Centrais', '#/centrais', ['administrador', 'suporte']]];

export const secoesDo = papel => SECOES.filter(s => s[3].includes(papel));

export function moldura({ pessoa, secao, eyebrow, titulo, voltar = null, corpo }) {
  const nav = secoesDo(pessoa.papel).map(([id, rotulo, href]) =>
    `<a class="pn-nav__item" href="${href}"${id === secao ? ' aria-current="page"' : ''}>${rotulo}</a>`).join('');
  const v = voltar ? `<a class="link link--alvo" href="${esc(voltar[0])}">‹ ${esc(voltar[1])}</a>` : '';
  return `<header class="pn-topo"><a class="pn-marca" href="#/">AVX<span class="pn-marca__ponto">.</span> Painel</a><span class="texto-3 pn-quem">${esc(pessoa.nome)} · ${PAPEL[pessoa.papel]}</span><a class="botao pn-abrir" href="#/secoes">Seções</a></header>
  <div class="pn-corpo">
    <nav class="pn-nav" aria-label="Seções do painel">${nav}</nav>
    <main class="pn-conteudo">${v}<div class="pn-cab"><p class="eyebrow">${esc(eyebrow)}</p><h1 class="titulo" tabindex="-1">${esc(titulo)}</h1></div>${corpo}</main>
  </div>`;
}

// As seções no celular, atrás de "Seções" (2 toques até qualquer seção)
export function secoes(pessoa) {
  return moldura({ pessoa, secao: '', eyebrow: 'Painel', titulo: 'Seções',
    corpo: `<nav class="pn-folha" aria-label="Seções do painel">${secoesDo(pessoa.papel).map(([, rotulo, href]) => `<a href="${href}">${rotulo}</a>`).join('')}</nav>` });
}
