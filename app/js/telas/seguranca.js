// A seção Segurança do App AVX, em código: a Segurança (S), uma porta (S1), o alarme (S2), as câmeras (S3) e os
// sensores de segurança (S4), com os estados aprovados na prancheta de Segurança (DEC-155, a variante A; o commit
// dcaa262 do avxautomacao). O fluxo é o da árvore (docs/fluxo/arvore.md): a porta e o alarme sempre com confirmação
// (DEC-153), a foto de agora pelo mordomo (DEC-070), a sirene que só a titular desliga e liga (DEC-154, DEC-158) e o que
// cada papel encontra. Cada função recebe o contexto e devolve a tela inteira.

import { esc, num, hora, saudacao, imagemDaFoto } from '../texto.js';
import { moldura } from './moldura.js';
import { inicio } from './casa.js';

const adulto = papel => papel === 'titular' || papel === 'morador';
const minuscula = t => t[0].toLowerCase() + t.slice(1);

// O aviso de um comando que não deu certo, com as palavras da prancheta ("Não respondeu")
// Com outra ação principal na tela, o "Tentar de novo" fica comum: uma ação principal por tela
function naoRespondeu(texto, principal = true) {
  return `<div class="aviso aviso--alerta" role="alert"><span class="selo selo--alerta">Não respondeu</span>
    <p class="aviso__texto">${esc(texto)}</p>
    <button class="botao${principal ? ' botao--principal' : ''}" type="button" data-acao="tentar">Tentar de novo</button></div>`;
}
const falhou = (resultado, principal = true) => (resultado && !resultado.ok ? naoRespondeu(resultado.motivo, principal) : '');

const seloPorta = x => (x.trancada ? '<span class="selo selo--ok">Trancada</span>' : '<span class="selo selo--alerta">Destrancada</span>');
const seloAlarme = a => ({ armado: '<span class="selo selo--ok">Armado</span>', desarmado: '<span class="selo">Desarmado</span>', disparado: '<span class="selo selo--alerta">Disparado</span>' }[a.estado]);
const disparou = a => `Disparou às ${num(hora(a.disparou.quando))}, ${esc(a.disparou.por)}`;

function apoioDaSecao(estado) {
  const { rede, pessoa, casa } = estado;
  if (rede === 'sem-internet') return 'Sem internet';
  if (rede === 'fora') return 'Vendo de longe';
  if (pessoa.papel === 'limites') return esc(saudacao(pessoa.nome, pessoa.papel));
  if (pessoa.papel === 'instalador') return 'Em instalação';
  return esc(casa.nome);
}

function alertaAgora(seg) {
  const s = seg.sensores.find(x => x.estado === 'disparado' && x.tipo !== 'Abertura');
  return s ? `O sensor de ${esc(s.tipo.toLowerCase())} disparou às ${num(hora(s.quando))}, em: ${esc(s.onde)}` : '';
}

// ---------- S · A Segurança ----------

export function seguranca(ctx) {
  const { estado, resultado } = ctx;
  if (!estado) return inicio(ctx);
  const { pessoa, rede, mensalidade } = estado;
  const seg = estado.seguranca;
  const apoio = apoioDaSecao(estado);

  if (rede === 'fora' && !mensalidade) {
    const ver = pessoa.papel === 'titular' ? '<a class="botao botao--principal" href="#/ajustes/mensalidade">Ver a mensalidade</a>' : '';
    return moldura({ nome: 'Segurança', apoio, secao: 'seguranca', corpo: `<div class="estado">
      <p class="estado__titulo">O acesso de fora precisa da mensalidade</p>
      <p class="estado__texto">Dentro de casa, as portas, o alarme e os sensores funcionam com ou sem ela; a foto das câmeras precisa dela.</p>${ver}</div>` });
  }

  // O morador com limites: só o alerta que está acontecendo, sem ação, e as câmeras dos ambientes liberados (DEC-069)
  if (pessoa.papel === 'limites') {
    const alerta = alertaAgora({ sensores: seg.sensores });
    const partes = [];
    if (alerta) partes.push(`<div class="aviso aviso--alerta" role="alert"><span class="selo selo--alerta">Atenção</span><p class="aviso__texto">${alerta}. Procure um adulto.</p></div>`);
    if (seg.cameras.length) partes.push(listaCameras(estado, seg.cameras, podePedir(estado)));
    else if (!alerta) partes.push('<div class="estado"><p class="estado__titulo">Nenhuma câmera nos seus ambientes</p></div>');
    return moldura({ nome: 'Segurança', apoio, secao: 'seguranca', corpo: partes.join('') });
  }

  // O instalador, na casa em instalação: testa as portas e o alarme (DEC-030); câmeras e sensores ficam fora
  if (pessoa.papel === 'instalador') {
    const linha = (id, nome, frase) => {
      const t = seg.testes[id];
      return `<li class="lista__linha"><div class="lista__texto"><span class="lista__nome">${esc(nome)}</span>
        ${t ? `<span class="lista__detalhe">Testad${id === 'alarme' ? 'o' : 'a'} às ${num(hora(t))}: ${frase}</span>` : ''}</div>
        ${t ? '<span class="selo selo--ok">Respondeu</span>' : `<button class="botao" type="button" data-acao="testar" data-id="${esc(id)}" aria-label="Testar ${esc(minuscula(nome))}">Testar</button>`}</li>`;
    };
    return moldura({ nome: 'Segurança', apoio, secao: 'seguranca', corpo: `${falhou(resultado)}
      <section class="grupo" aria-labelledby="g-portas"><h2 class="rotulo" id="g-portas">Portas</h2>
        <ul class="lista">${seg.portas.map(x => linha(x.id, x.nome, 'trancou e destrancou')).join('')}</ul></section>
      <section class="grupo" aria-labelledby="g-alarme"><h2 class="rotulo" id="g-alarme">Alarme</h2>
        <ul class="lista">${linha('alarme', 'Alarme', 'armou e desarmou')}</ul></section>` });
  }

  const partes = [falhou(resultado)];
  if (rede === 'sem-internet') {
    partes.push(`<div class="aviso"><span class="selo">Sem internet</span>
      <p class="aviso__texto">As portas, o alarme e os sensores seguem funcionando. Só a foto das câmeras espera a internet voltar.</p></div>`);
  }
  // Cada porta e o alarme com o estado em palavra e a ação ali mesmo, sempre com confirmação; o nome abre o item
  partes.push(`<section class="grupo" aria-labelledby="g-portas"><h2 class="rotulo" id="g-portas">Portas</h2><ul class="lista">${seg.portas.map(x => `<li class="lista__linha">
    <div class="lista__texto"><a class="lista__nome link link--alvo" href="#/porta/${esc(x.id)}">${esc(x.nome)}</a><span class="lista__detalhe">${seloPorta(x)}</span></div>
    <a class="botao" href="#/confirmar/${esc(x.id)}" aria-label="${x.trancada ? 'Destrancar' : 'Trancar'} a ${esc(minuscula(x.nome))}">${x.trancada ? 'Destrancar' : 'Trancar'}</a></li>`).join('')}</ul></section>`);
  const a = seg.alarme;
  partes.push(`<section class="grupo" aria-labelledby="g-alarme"><h2 class="rotulo" id="g-alarme">Alarme</h2><ul class="lista"><li class="lista__linha">
    <div class="lista__texto"><a class="lista__nome link link--alvo" href="#/alarme">Alarme</a><span class="lista__detalhe">${seloAlarme(a)}${a.disparou ? ` ${disparou(a)}` : ''}</span></div>
    <a class="botao" href="#/confirmar/alarme" aria-label="${a.estado === 'desarmado' ? 'Armar' : 'Desarmar'} o alarme">${a.estado === 'desarmado' ? 'Armar' : 'Desarmar'}</a></li></ul></section>`);
  const disparado = seg.sensores.find(x => x.estado === 'disparado');
  const seloSensores = disparado ? `<span class="selo selo--alerta">Disparou: ${esc(disparado.tipo.toLowerCase())}</span>` : '<span class="selo selo--ok">Tudo normal</span>';
  partes.push(`<ul class="lista">
    <li class="lista__linha"><div class="lista__texto"><a class="lista__nome link link--alvo" href="#/cameras">Câmeras</a>
      <span class="lista__detalhe">${rede === 'sem-internet' ? 'A foto espera a internet' : `${num(seg.cameras.length)} câmeras`}</span></div></li>
    <li class="lista__linha"><div class="lista__texto"><a class="lista__nome link link--alvo" href="#/sensores">Sensores de segurança</a></div>${seloSensores}</li></ul>`);
  return moldura({ nome: 'Segurança', apoio, secao: 'seguranca', corpo: partes.join('') });
}

// A confirmação ali mesmo, na Segurança (a confirmação conta como toque, DEC-153)
export function confirmar(ctx, id) {
  const { estado, resultado } = ctx;
  if (!estado) return inicio(ctx);
  if (!adulto(estado.pessoa.papel)) return seguranca(ctx);
  return confirmacao(estado, resultado, id, '#/seguranca', null);
}

function confirmacao(estado, resultado, id, volta, voltar) {
  // O comando que não deu certo volta à tela de onde veio, com o que aconteceu e o tentar de novo (prancheta, S erro)
  if (resultado && !resultado.ok) {
    const ctx = { estado, resultado };
    if (volta === '#/seguranca') return seguranca(ctx);
    if (volta === '#/alarme') return alarme(ctx);
    return porta(ctx, id);
  }
  const seg = estado.seguranca;
  const apoio = esc(estado.casa.nome);
  if (id === 'alarme') {
    const armar = seg.alarme.estado === 'desarmado';
    return moldura({ nome: voltar ? 'Alarme' : 'Segurança', apoio, secao: 'seguranca', voltar, corpo: `
      <p class="titulo">${armar ? 'Armar o alarme?' : 'Desarmar o alarme?'}</p>
      <button class="botao botao--principal botao--largo" type="button" data-acao="alarme" data-valor="${armar ? 'armar' : 'desarmar'}" data-depois="${volta}">${armar ? 'Armar' : 'Desarmar'}</button>
      <a class="botao botao--largo" href="${volta}">Agora não</a>` });
  }
  const x = seg.portas.find(y => y.id === id);
  if (!x) return seguranca({ estado });
  const acao = x.trancada ? 'Destrancar' : 'Trancar';
  return moldura({ nome: voltar ? x.nome : 'Segurança', apoio, secao: 'seguranca', voltar, corpo: `
    <p class="titulo">${acao} a ${esc(minuscula(x.nome))}?</p>
    <button class="botao botao--principal botao--largo" type="button" data-acao="porta" data-id="${esc(x.id)}" data-valor="${x.trancada ? 'destrancar' : 'trancar'}" data-depois="${volta}">${acao}</button>
    <a class="botao botao--largo" href="${volta}">Agora não</a>` });
}

// ---------- S1 · Uma porta ----------

const quandoFoi = iso => {
  const hojeEm = d => new Date(d).toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' });
  return hojeEm(iso) === hojeEm(new Date()) ? `Hoje, ${num(hora(iso))}` : `${num(hojeEm(iso))}, ${num(hora(iso))}`;
};

export function porta(ctx, id, passo) {
  const { estado, resultado } = ctx;
  if (!estado) return inicio(ctx);
  if (!adulto(estado.pessoa.papel)) return seguranca(ctx);
  const x = estado.seguranca.portas.find(y => y.id === id);
  const voltar = ['#/seguranca', 'Segurança'];
  if (!x) return moldura({ nome: 'Porta', secao: 'seguranca', voltar, corpo: '<div class="estado"><p class="estado__titulo">Essa porta não está aqui</p></div>' });
  if (passo === 'confirmar') return confirmacao(estado, resultado, x.id, `#/porta/${x.id}`, [`#/porta/${x.id}`, x.nome]);
  const apoio = esc(estado.casa.nome);
  // A fechadura que não responde: o último estado que ela mandou, com o tentar de novo
  if (!x.responde) {
    return moldura({ nome: x.nome, apoio, secao: 'seguranca', voltar, corpo: `<div class="estado">
      <p class="estado__titulo">A fechadura não responde</p>
      <p class="estado__texto">O último estado que ela mandou foi ${x.trancada ? 'trancada' : 'destrancada'}, às ${num(hora(x.desde))}.</p>
      <button class="botao botao--principal" type="button" data-acao="tentar">Tentar de novo</button></div>` });
  }
  // A biometria fica na fechadura: o App AVX só sabe se abriu ou não abriu, sem quem (DEC-014)
  const vezes = x.vezes.map(([o, q]) => `<li class="lista__linha"><div class="lista__texto"><span class="lista__nome">${o === 'abriu' ? 'Abriu' : 'Não abriu'}</span>
    <span class="lista__detalhe">${quandoFoi(q)}</span></div></li>`).join('');
  return moldura({ nome: x.nome, apoio, secao: 'seguranca', voltar, corpo: `${falhou(resultado, false)}
    <p>${seloPorta(x)}</p>
    <a class="botao botao--principal botao--largo" href="#/porta/${esc(x.id)}/confirmar">${x.trancada ? 'Destrancar' : 'Trancar'}</a>
    <section class="grupo" aria-labelledby="g-vezes"><h2 class="rotulo" id="g-vezes">Últimas vezes</h2><ul class="lista">${vezes}</ul></section>` });
}

// ---------- S2 · O alarme ----------

export function alarme(ctx, passo) {
  const { estado, resultado } = ctx;
  if (!estado) return inicio(ctx);
  if (!adulto(estado.pessoa.papel)) return seguranca(ctx);
  if (passo === 'confirmar') return confirmacao(estado, resultado, 'alarme', '#/alarme', ['#/alarme', 'Alarme']);
  const a = estado.seguranca.alarme;
  const voltar = ['#/seguranca', 'Segurança'];
  const topo = a.estado === 'disparado'
    ? `<div class="aviso aviso--alerta" role="alert"><span class="selo selo--alerta">Disparado</span><p class="aviso__texto">O alarme disparou às ${num(hora(a.disparou.quando))}, ${esc(a.disparou.por)}.</p></div>`
    : `<p>${seloAlarme(a)}</p>`;
  return moldura({ nome: 'Alarme', apoio: esc(estado.casa.nome), secao: 'seguranca', voltar, corpo: `${falhou(resultado, false)}${topo}
    <a class="botao botao--principal botao--largo" href="#/alarme/confirmar">${a.estado === 'desarmado' ? 'Armar' : 'Desarmar'}</a>
    ${a.estado === 'disparado' ? '<a class="link link--alvo" href="#/sensores">Ver o que disparou</a>' : ''}` });
}

// ---------- S3 · As câmeras ----------

// A foto é vista pelo mordomo: precisa da internet, da mensalidade e do consentimento do mordomo na nuvem de quem pede
// (DEC-011, DEC-015, DEC-166); a criança, pelo consentimento que o responsável deu (DEC-167, DEC-173)
const podePedir = estado => estado.rede !== 'sem-internet' && estado.mensalidade && estado.seguranca.fotoAutorizada;

function listaCameras(estado, cameras, comBotao = true) {
  return `<ul class="lista">${cameras.map(c => `<li class="lista__linha">
    <div class="lista__texto"><span class="lista__nome">${esc(c.nome)}</span>${c.onde ? `<span class="lista__detalhe">${esc(c.onde)}</span>` : ''}</div>
    ${comBotao ? `<button class="botao" type="button" data-acao="foto" data-id="${esc(c.id)}" aria-label="Pedir a foto da câmera da ${esc(c.nome.toLowerCase())}">Pedir a foto</button>` : ''}</li>`).join('')}</ul>`;
}

export function cameras(ctx) {
  const { estado, resultado } = ctx;
  if (!estado) return inicio(ctx);
  const { rede, mensalidade, pessoa } = estado;
  const cams = estado.seguranca.cameras;
  const voltar = ['#/seguranca', 'Segurança'];
  const apoio = rede === 'sem-internet' ? 'Sem internet' : esc(estado.casa.nome);
  if (!cams.length) {
    return moldura({ nome: 'Câmeras', apoio, secao: 'seguranca', voltar, corpo: `<div class="estado"><p class="estado__titulo">${pessoa.papel === 'limites' ? 'Nenhuma câmera nos seus ambientes' : 'Nenhuma câmera na casa'}</p></div>` });
  }
  // A foto é vista pelo mordomo: sem internet ou sem a mensalidade, a lista fica sem o pedir (DEC-011, DEC-015)
  if (rede === 'sem-internet' || !mensalidade) {
    const sem = rede === 'sem-internet'
      ? '<div class="aviso"><span class="selo">Sem internet</span><p class="aviso__texto">A foto é vista pelo mordomo, que precisa da internet.</p></div>'
      : `<div class="aviso"><span class="selo">Sem a mensalidade</span><p class="aviso__texto">A foto é vista pelo mordomo, que precisa da mensalidade. As portas, o alarme e os sensores seguem funcionando.</p>${pessoa.papel === 'titular' ? '<a class="link link--alvo" href="#/ajustes/mensalidade">Ver a mensalidade</a>' : ''}</div>`;
    return moldura({ nome: 'Câmeras', apoio, secao: 'seguranca', voltar, corpo: `${sem}${listaCameras(estado, cams, false)}` });
  }
  if (!estado.seguranca.fotoAutorizada) {
    const quem = pessoa.papel === 'limites' ? 'Quem autoriza é o seu responsável.' : 'Você autoriza em Ajustes › Consentimentos.';
    return moldura({ nome: 'Câmeras', apoio, secao: 'seguranca', voltar, corpo: `<div class="aviso"><span class="selo">Sem o consentimento</span>
      <p class="aviso__texto">A foto é vista pelo mordomo, que ainda não foi autorizado para você. ${quem}</p></div>${listaCameras(estado, cams, false)}` });
  }
  return moldura({ nome: 'Câmeras', apoio, secao: 'seguranca', voltar, corpo: `${falhou(resultado)}
    <p class="texto-2">Sem vídeo ao vivo. A foto é tirada na hora em que você pede.</p>${listaCameras(estado, cams)}` });
}

// A foto de agora e o que o mordomo viu nela (DEC-035, DEC-070); ela não fica guardada no App AVX
export function camera(ctx, id) {
  const { estado, fotos = {} } = ctx;
  if (!estado) return inicio(ctx);
  const c = estado.seguranca.cameras.find(x => x.id === id);
  const f = fotos[id];
  if (!c || !f) return cameras(ctx);
  return moldura({ nome: c.nome, apoio: esc(estado.casa.nome), secao: 'seguranca', voltar: ['#/cameras', 'Câmeras'], corpo: `
    ${imagemDaFoto(f.imagem, `Foto da câmera da ${c.nome.toLowerCase()}`) || `<div class="bloco foto" role="img" aria-label="Foto simulada da câmera da ${esc(c.nome.toLowerCase())}"><p class="texto-3">Foto simulada da câmera da ${esc(c.nome.toLowerCase())}</p></div>`}
    <p>${esc(f.viu)}</p>
    <p class="texto-3">Tirada às ${num(hora(f.quando))}. Ela não fica guardada.</p>
    <button class="botao botao--largo" type="button" data-acao="foto" data-id="${esc(c.id)}">Pedir outra</button>` });
}

// ---------- S4 · Os sensores de segurança e a sirene ----------

const SELO_SENSOR = { normal: '<span class="selo selo--ok">Normal</span>', fechada: '<span class="selo selo--ok">Fechada</span>', disparado: '<span class="selo selo--alerta">Disparado</span>' };
const SELO_SIRENE = { ligada: '<span class="selo selo--ok">Ligada</span>', desligada: '<span class="selo selo--alerta">Desligada</span>', tocando: '<span class="selo selo--alerta">Tocando</span>' };

export function sensores(ctx, passo) {
  const { estado, resultado } = ctx;
  if (!estado) return inicio(ctx);
  if (!adulto(estado.pessoa.papel)) return seguranca(ctx);
  const seg = estado.seguranca;
  const titular = estado.pessoa.papel === 'titular';
  const apoio = esc(estado.casa.nome);

  // Desligar a sirene: no fim e separado, só a titular, com o risco escrito antes do sim (DEC-154)
  if (passo === 'desligar' && titular && seg.sirene !== 'desligada') {
    return moldura({ nome: 'Sensores de segurança', apoio, secao: 'seguranca', voltar: ['#/sensores', 'Sensores de segurança'], corpo: `${falhou(resultado)}
      <p class="titulo">Desligar a sirene?</p>
      <p class="texto-2">Com a sirene desligada, ninguém dentro de casa ouve o alerta. O aviso no celular continua, e ele depende da internet.</p>
      <button class="botao botao--perigo botao--largo" type="button" data-acao="sirene" data-valor="desligar" data-depois="#/sensores">Desligar</button>
      <a class="botao botao--largo" href="#/sensores">Agora não</a>` });
  }

  const partes = [falhou(resultado)];
  const agora = alertaAgora(seg);
  if (agora) partes.push(`<div class="aviso aviso--alerta" role="alert"><span class="selo selo--alerta">Disparado</span>
    <p class="aviso__texto">${agora}. ${seg.sirene === 'tocando' ? 'A sirene está tocando, e os adultos da casa foram avisados.' : 'Os adultos da casa foram avisados.'}</p></div>`);
  partes.push(`<section class="grupo" aria-labelledby="g-sensores"><h2 class="rotulo" id="g-sensores">Sensores</h2><ul class="lista">${seg.sensores.map(x => `<li class="lista__linha">
    <div class="lista__texto"><span class="lista__nome">${esc(x.tipo)}</span><span class="lista__detalhe">${esc(x.onde)}</span></div>${SELO_SENSOR[x.estado]}</li>`).join('')}</ul></section>`);
  const frase = seg.sirene === 'desligada' ? 'Desligada até a titular ligar de novo' : 'Toca na hora, com ou sem internet';
  partes.push(`<section class="grupo" aria-labelledby="g-sirene"><h2 class="rotulo" id="g-sirene">A sirene</h2><ul class="lista"><li class="lista__linha">
    <div class="lista__texto"><span class="lista__nome">Sirene</span><span class="lista__detalhe">${frase}</span></div>${SELO_SIRENE[seg.sirene]}</li></ul></section>`);
  // Com a sirene desligada, no mesmo lugar, "ligar a sirene", sem confirmação (DEC-158)
  if (titular) {
    partes.push(seg.sirene === 'desligada'
      ? '<button class="botao botao--largo" type="button" data-acao="sirene" data-valor="ligar">Ligar a sirene</button>'
      : '<a class="botao botao--perigo botao--largo" href="#/sensores/desligar">Desligar a sirene</a>');
  }
  return moldura({ nome: 'Sensores de segurança', apoio, secao: 'seguranca', voltar: ['#/seguranca', 'Segurança'], corpo: partes.join('') });
}
