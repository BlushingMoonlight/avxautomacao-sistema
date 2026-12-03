// A moldura de toda tela do App AVX: o topo (o nome, uma linha de apoio e o mordomo a 1 toque, regra 2 da árvore), o
// miolo e a barra de baixo com as quatro seções (Casa, Cenas, Segurança, Ajustes). É o desenho aprovado nas pranchetas
// (componentes .topo, .conteudo e .barra).

import { esc } from '../texto.js';

const SECOES = [['casa', 'Casa', '#/'], ['cenas', 'Cenas', '#/cenas'], ['seguranca', 'Segurança', '#/seguranca'], ['ajustes', 'Ajustes', '#/ajustes']];

// O instalador não tem o mordomo (a árvore, "O que cada papel encontra", linha M); o app diz quem entrou
let comMordomo = true;
export function quemEntrou(papel) { comMordomo = papel !== 'instalador'; }

// O apoio já vem pronto em HTML (com os números marcados): quem chama escapa o texto que vem da Central
export function moldura({ nome, apoio = '', secao = 'casa', voltar = null, corpo, mordomo = comMordomo }) {
  const v = voltar ? `<a class="link link--alvo" href="${esc(voltar[0])}">${esc(voltar[1])}</a>` : '';
  // Aberto de um ambiente, o mordomo sabe de onde a pessoa veio ("apaga aqui" vale para ele, a prancheta M)
  const de = (typeof location !== 'undefined' && location.hash.match(/^#\/ambiente\/([\w-]+)/)) || null;
  const m = mordomo ? `<a class="botao" href="#/mordomo${de ? `/${esc(de[1])}` : ''}">Mordomo</a>` : '';
  const barra = SECOES.map(([id, rotulo, href]) =>
    `<a class="barra__item" href="${href}"${id === secao ? ' aria-current="page"' : ''}>${rotulo}</a>`).join('');
  return `<header class="topo">
    <div class="topo__casa"><h1 class="topo__nome" tabindex="-1">${esc(nome)}</h1><span class="texto-3">${apoio}</span></div>
    ${m}
  </header>
  <main class="conteudo">${v}${corpo}</main>
  <nav class="barra" aria-label="Seções do App AVX">${barra}</nav>`;
}

// O aviso de um comando que não deu certo, com o tentar de novo
export function naoDeuCerto(texto, tentar) {
  return `<div class="aviso aviso--alerta" role="alert">
    <span class="selo selo--alerta">Não deu certo</span>
    <p class="aviso__texto">${esc(texto)}</p>
    ${tentar ? `<button class="botao botao--principal" type="button" data-acao="tentar">Tentar de novo</button>` : ''}
  </div>`;
}

// A cena que ligou em parte: o que não respondeu ficou como estava, com o tentar de novo (prancheta de Cenas)
export function emParte(texto) {
  return `<div class="aviso aviso--alerta" role="alert">
    <span class="selo selo--alerta">Em parte</span>
    <p class="aviso__texto">${esc(texto)}</p>
    <button class="botao botao--principal" type="button" data-acao="tentar">Tentar de novo</button>
  </div>`;
}
