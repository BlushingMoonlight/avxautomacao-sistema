// P · O início (frota.md, a árvore do painel): o que pede ação, um por vez, e depois a frota em números. Por enquanto,
// o que pede ação é a Central sem sinal há 24 horas (DEC-131); o pedido de entregar a casa e a versão esperando
// liberar entram com as seções deles (P6 e P2).

import { esc, num, hora, dia, horasDesde, ontem } from '../texto.js';
import { moldura } from './moldura.js';

export function inicio({ frota, pessoa }) {
  const sem = frota.centrais.filter(c => frota.semSinal(c)).sort((a, b) => new Date(a.ultimoSinal) - new Date(b.ultimoSinal));
  let pede = `<div class="estado"><p class="estado__titulo"><span class="selo selo--ok">Tudo em dia</span> Nada pede ação agora.</p><p class="estado__texto">Todas as Centrais mandaram sinal nas últimas 24 horas.</p></div>`;
  if (sem.length) {
    const c = sem[0];
    const desde = dia(c.ultimoSinal) === ontem() ? 'desde ontem' : `desde ${num(dia(c.ultimoSinal))}`;
    pede = `<div class="aviso aviso--alerta"><span class="selo selo--alerta">Sem sinal há ${num(horasDesde(c.ultimoSinal))} horas</span><p class="aviso__texto">A Central ${esc(c.codigo)} não manda sinal ${desde}, ${num(hora(c.ultimoSinal))}. A casa segue funcionando.</p><div class="pn-acoes"><a class="botao botao--principal" href="#/centrais/${esc(c.codigo)}">Abrir a Central</a><span class="texto-3">${num(1)} de ${num(sem.length)}</span></div></div>`;
  }
  const versoes = {};
  for (const c of frota.centrais) versoes[c.versao] = (versoes[c.versao] || 0) + 1;
  const linha = (nome, n) => `<li class="lista__linha"><div class="lista__texto"><span class="lista__nome">${esc(nome)}</span></div>${num(n)}</li>`;
  const numeros = `<div class="grupo"><p class="rotulo">A frota</p><ul class="lista">${linha('Ligadas', frota.centrais.length - sem.length)}${linha('Sem sinal', sem.length)}${Object.keys(versoes).sort().reverse().map(v => linha(`Na versão ${v}`, versoes[v])).join('')}</ul></div>`;
  return moldura({ pessoa, secao: 'inicio', eyebrow: 'Painel', titulo: 'Início', corpo: pede + numeros });
}
