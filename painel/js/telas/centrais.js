// P1 · As Centrais e P1a · Uma Central (frota.md, a árvore do painel; a prancheta aprovada, DEC-160): cada Central
// pelo código, sem nome de morador nem endereço; os sinais técnicos e a história deles; entrar para consertar (sem
// registro, sem comandar a casa nem falar com o mordomo, DEC-029, DEC-041); e, só ao administrador, mandar voltar à
// versão anterior, no fim (DEC-133).

import { esc, num, hora, dia, horasDesde } from '../texto.js';
import { moldura } from './moldura.js';

const ok = t => `<span class="selo selo--ok">${t}</span>`;
const alerta = t => `<span class="selo selo--alerta">${t}</span>`;
const linha = (nome, detalhe = '', selo = '') => `<li class="lista__linha"><div class="lista__texto"><span class="lista__nome">${nome}</span>${detalhe ? `<span class="lista__detalhe">${detalhe}</span>` : ''}</div>${selo}</li>`;
const VOLTAR = ['#/centrais', 'Centrais'];

export function centrais({ frota, pessoa }) {
  // A que pede ação primeiro; depois, pelo código
  const lista = [...frota.centrais].sort((a, b) => (frota.semSinal(b) - frota.semSinal(a)) || a.codigo.localeCompare(b.codigo));
  const itens = lista.map(c => `<li class="lista__linha" data-codigo="${esc(c.codigo)}"><div class="lista__texto"><a class="lista__nome link link--alvo" href="#/centrais/${esc(c.codigo)}">${esc(c.codigo)}</a><span class="lista__detalhe">Versão ${esc(c.versao)}</span></div>${frota.semSinal(c) ? alerta('Sem sinal') : ok('Ligada')}</li>`).join('');
  return moldura({ pessoa, secao: 'centrais', eyebrow: 'Centrais', titulo: 'As Centrais', corpo: `
    <label class="campo"><span class="rotulo">Achar pelo código</span><input class="campo__entrada" type="text" autocomplete="off" placeholder="Por exemplo, AVX-0142" data-acao="achar"></label>
    <div class="grupo"><p class="rotulo" id="quantas">${num(lista.length)} Centrais</p><ul class="lista" id="lista-centrais">${itens}</ul>
    <p class="texto-2" id="nenhuma" hidden>Nenhuma Central com esse código.</p></div>` });
}

// O campo de achar: os algarismos do que foi escrito batem com os do código (AVX-0142, 0142 ou 142)
export function achar(texto) {
  const digitos = texto.replace(/\D/g, '');
  const vazio = !texto.replace(/^\s*AVX-?\s*/i, '').trim();
  let vistas = 0;
  for (const li of document.querySelectorAll('#lista-centrais [data-codigo]')) {
    const ver = vazio || (!!digitos && li.dataset.codigo.replace(/\D/g, '').includes(digitos));
    li.hidden = !ver;
    vistas += ver;
  }
  document.getElementById('nenhuma').hidden = vistas > 0;
  document.getElementById('quantas').innerHTML = `${num(vistas)} ${vistas === 1 ? 'Central' : 'Centrais'}`;
}

export function umaCentral({ frota, pessoa, resultado }, [codigo, passo]) {
  const c = frota.um(codigo);
  if (!c) return moldura({ pessoa, secao: 'centrais', eyebrow: 'Central', titulo: 'Não está aqui', voltar: VOLTAR,
    corpo: '<div class="estado"><p class="estado__titulo">Essa Central não está na frota</p><p class="estado__texto">Confira o código que o titular mandou ao sac@.</p></div>' });
  const adm = pessoa.papel === 'administrador';
  if (passo === 'voltar' && adm && c.anterior && !c.voltar && !frota.semSinal(c)) {
    return moldura({ pessoa, secao: 'centrais', eyebrow: 'Central', titulo: c.codigo, voltar: [`#/centrais/${c.codigo}`, c.codigo], corpo: `
      <p class="titulo">Voltar a ${esc(c.codigo)} para a ${esc(c.anterior)}?</p>
      <p class="texto-2">Ela volta de madrugada, no horário da casa. A casa segue funcionando enquanto isso.</p>
      <div class="pn-acoes pn-acoes--pilha"><button class="botao botao--perigo botao--largo" type="button" data-acao="voltar" data-codigo="${esc(c.codigo)}">Voltar à versão anterior</button><a class="botao botao--largo" href="#/centrais/${esc(c.codigo)}">Agora não</a></div>` });
  }
  const falhou = resultado && !resultado.ok ? `<div class="aviso aviso--alerta" role="alert"><span class="selo selo--alerta">Não deu certo</span><p class="aviso__texto">${esc(resultado.motivo)}</p></div>` : '';
  const uso = linha('Espaço', `${num(c.espacoUsado)}% usado`, frota.semSinal(c) ? '' : c.espacoFolga === false ? alerta('Pouco espaço') : ok('Normal'));
  const temp = linha('Temperatura', `${num(c.temperatura)} °C`, frota.semSinal(c) ? '' : c.temperaturaNormal === false ? alerta('Quente') : ok('Normal'));
  if (frota.semSinal(c)) {
    return moldura({ pessoa, secao: 'centrais', eyebrow: 'Central', titulo: c.codigo, voltar: VOLTAR, corpo: `
      <div class="aviso aviso--alerta"><span class="selo selo--alerta">Sem sinal há ${num(horasDesde(c.ultimoSinal))} horas</span><p class="aviso__texto">Último sinal em ${num(dia(c.ultimoSinal))}, às ${num(hora(c.ultimoSinal))}. A casa segue funcionando; o titular não é avisado pela AVX.</p></div>
      <div class="grupo"><p class="rotulo">Últimos sinais</p><ul class="lista">${uso}${temp}${linha('Versão', esc(c.versao))}</ul></div>
      <div class="pn-acoes"><button class="botao" type="button" disabled>Entrar para consertar</button></div>
      <p class="texto-3">Entrar só funciona quando a Central voltar ao túnel. Se precisar de alguém na casa, é uma visita, pela casa vendida.</p>` });
  }
  const historia = c.historia.length ? `<div class="grupo"><p class="rotulo">A história</p><ul class="lista">${c.historia.map(h => linha(`${num(dia(h.quando))}, ${num(hora(h.quando))}`, esc(h.texto))).join('')}</ul></div>` : '';
  const entrou = resultado?.entrar ? '<div class="aviso" role="status"><span class="selo">Demonstração</span><p class="aviso__texto">Aqui a entrada não abre. No painel de verdade, abre o Home Assistant desta Central pelo túnel, numa aba nova, sem registro.</p></div>' : '';
  const perigo = !adm ? '' : c.voltar
    ? `<div class="pn-perigo"><p class="rotulo">Versão</p><p class="texto-2">Volta para a ${esc(c.voltar)} nesta madrugada, no horário da casa.</p></div>`
    : c.anterior ? `<div class="pn-perigo"><p class="rotulo">Versão</p><a class="botao botao--perigo" href="#/centrais/${esc(c.codigo)}/voltar">Voltar à versão anterior</a><p class="texto-3">Volta para a ${esc(c.anterior)} de madrugada, no horário da casa.</p></div>` : '';
  return moldura({ pessoa, secao: 'centrais', eyebrow: 'Central', titulo: c.codigo, voltar: VOLTAR, corpo: `${falhou}
    <div class="grupo"><p class="rotulo">Sinais de agora</p><ul class="lista">
      ${linha('Ligada', '', ok('Sim'))}${uso}${temp}
      ${linha('Internet', `Último sinal às ${num(hora(c.ultimoSinal))}`, c.internet ? ok('Com internet') : alerta('Sem internet'))}
      ${linha('Versão', `${esc(c.versao)}, desde ${num(dia(c.versaoDesde))}`)}</ul></div>
    ${historia}${entrou}
    <div class="pn-acoes"><button class="botao botao--principal" type="button" data-acao="entrar" data-codigo="${esc(c.codigo)}">Entrar para consertar</button></div>
    ${perigo}` });
}
