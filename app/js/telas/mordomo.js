// A conversa com o mordomo (a tela M), em código, a partir da prancheta aprovada (DEC-170, a variante B, os balões; o
// commit ed8bb75 do avxautomacao). O fluxo é o do mordomo.md e da árvore: o mordomo a 1 toque de qualquer tela (regra
// 2), aberto do ambiente ele sabe de onde a pessoa veio, diz primeiro o que fez, com o desfazer a 1 toque; porta, cena,
// regra, convite e nome novo pedem o sim; falar é a ação principal. Sem internet, sem a mensalidade ou sem o
// consentimento, a tela diz o porquê. Apagar a própria conversa: M › apagar › confirmar, 3 toques (DEC-169). A
// conversa não é uma seção: nenhuma das quatro fica marcada. O endereço é #/mordomo[/<ambiente>][/ouvindo|/apagar].

import { esc, hora, imagemDaFoto } from '../texto.js';
import { moldura } from './moldura.js';
import { inicio } from './casa.js';

const minusculo = t => t.replace(/^./, m => m.toLowerCase());

// Os números da fala (as horas e as porcentagens) com algarismos iguais, como no resto do app
const comNumeros = t => esc(t).replace(/(\d{1,2}:\d{2}|\d+%)/g, '<span class="numero">$1</span>');

function onde(estado, partes) {
  const [a, b] = partes;
  const passos = ['ouvindo', 'apagar'];
  const amb = a && !passos.includes(a) ? estado.ambientes.find(x => x.id === a) : null;
  return { amb, passo: passos.includes(a) ? a : b };
}

function fala(f, nome, { comPrincipal, foto: agora }) {
  const quem = f.quem === 'pessoa' ? 'Você' : nome;
  const acoes = [];
  for (const [valor, rotulo, principal] of f.acoes || []) {
    acoes.push(`<button class="botao${principal && comPrincipal ? ' botao--principal' : ''}" type="button" data-acao="mordomo" data-id="${esc(f.id)}" data-valor="${esc(valor)}">${esc(rotulo)}</button>`);
  }
  if (f.desfazer && !f.desfeito) acoes.push(`<button class="botao" type="button" data-acao="mordomo" data-id="${esc(f.id)}" data-valor="desfazer">Desfazer</button>`);
  // A foto de agora só na memória da tela, na resposta que a trouxe (DEC-070)
  const foto = agora?.fala === f.id ? `${imagemDaFoto(agora.imagem, `Foto da ${agora.camera}`) || `<div class="bloco foto" role="img" aria-label="Foto simulada da ${esc(agora.camera)}"><p class="texto-3">Foto simulada da ${esc(agora.camera)}</p></div>`}
    <p class="texto-3">Tirada às <span class="numero">${esc(hora(agora.quando))}</span>. Ela não fica guardada.</p>` : '';
  // Só caminhos do próprio app: o link pode vir do mordomo de verdade, de fora
  const link = f.link && /^#\/[\w/-]*$/.test(f.link[0]) ? `<a class="link link--alvo" href="${esc(f.link[0])}">${esc(f.link[1])}</a>` : '';
  return `<li class="fala${f.quem === 'pessoa' ? ' fala--pessoa' : ''}">
    <span class="rotulo">${esc(quem)} · <span class="numero">${esc(hora(f.quando))}</span></span><p>${comNumeros(f.texto)}</p>
    ${foto}${acoes.length ? `<div class="conversa__acoes">${acoes.join('')}</div>` : ''}${link}</li>`;
}

export function mordomo(ctx, partes) {
  const { estado, resultado } = ctx;
  if (!estado) return inicio(ctx);
  // O instalador não tem o mordomo (a árvore, linha M): o endereço leva ao início
  if (!estado.mordomo) return inicio(ctx);
  const m = estado.mordomo;
  const nome = m.nome || 'A casa';
  const para = m.nome ? `a ${esc(m.nome)}` : 'a casa';
  const { amb, passo } = onde(estado, partes);
  const de = amb ? `${amb.genero === 'f' ? 'na' : 'no'} ${minusculo(amb.nome)}` : 'no início';
  const base = amb ? `#/mordomo/${amb.id}` : '#/mordomo';
  const voltar = amb ? [`#/ambiente/${amb.id}`, `Voltar ${amb.genero === 'f' ? 'à' : 'ao'} ${minusculo(amb.nome)}`] : ['#/', 'Voltar ao início'];
  const tela = corpo => moldura({ nome, apoio: `Aberta ${esc(de)}`, secao: null, voltar, corpo, mordomo: false });
  const erro = resultado && !resultado.ok ? `<div class="aviso aviso--alerta" role="alert"><span class="selo selo--alerta">Não deu certo</span><p class="aviso__texto">${esc(resultado.motivo)}</p></div>` : '';

  // Sem a mensalidade: a titular vê o caminho, a 1 toque; o morador, de quem ela é (DEC-011)
  if (m.situacao === 'sem-mensalidade') {
    const titular = estado.pessoa.papel === 'titular';
    return tela(`<div class="aviso aviso--alerta"><span class="selo selo--alerta">Parada</span>
      <p class="aviso__texto">${esc(nome)} precisa da mensalidade${titular ? '' : `, que é ${/a$/.test(m.titular || '') ? 'da' : 'do'} ${esc(m.titular || 'titular')}`}. A casa segue funcionando dentro de casa.</p></div>
      ${titular ? '<a class="botao botao--principal botao--largo" href="#/ajustes/mensalidade">Ver a mensalidade</a>' : ''}`);
  }
  // O primeiro uso: cada pessoa autoriza por si (DEC-166); a criança, pelo responsável (DEC-167, DEC-173)
  if (m.situacao === 'sem-consentimento') {
    if (estado.pessoa.papel === 'limites') {
      return tela(`<div class="aviso"><span class="selo">Parada</span><p class="aviso__texto">${esc(nome)} ainda não foi autorizada para você. Quem autoriza é ${/a$/.test(m.quemAutoriza || '') ? 'a' : 'o'} ${esc(m.quemAutoriza || 'responsável')}.</p></div>`);
    }
    return tela(`${erro}<p class="titulo">Para ${para} entender você</p>
      <p>A sua voz, os seus pedidos e o que a casa sabe, com os nomes e o histórico de quem autorizou, vão à OpenAI, nos Estados Unidos, só na hora. As fotos das câmeras, só quando você pede. A voz não fica guardada.</p>
      <p class="texto-3">Você retira quando quiser, em Ajustes › Consentimentos. Sem isso, a casa funciona inteira; só ${para} fica parada para você.</p>
      <div class="conversa__acoes"><button class="botao botao--principal" type="button" data-acao="consentir-mordomo">Autorizar</button><a class="botao" href="${esc(voltar[0])}">Agora não</a></div>`);
  }
  if (passo === 'apagar') {
    return tela(`<p class="titulo">Apagar a sua conversa com ${para}?</p>
      <p>Os pedidos e as respostas saem da Central, e não voltam. A conversa por mensagem fica guardada na AVX até você retirar aquele consentimento ou sair da casa; o que está no seu celular fica com você. O que ${para} lembra de você fica em O que o mordomo lembra.</p>
      <button class="botao botao--perigo botao--largo" type="button" data-acao="apagar-conversa" data-depois="${esc(base)}">Apagar</button>
      <a class="botao botao--largo" href="${esc(base)}">Agora não</a>`);
  }

  const conversa = m.conversa;
  const ultima = conversa[conversa.length - 1];
  // Quando a última fala pede o sim, ele é a ação principal; senão, falar (a prancheta)
  const pergunta = !!ultima?.acoes?.some(a => a[2]);
  const lista = conversa.length
    ? `<ol class="conversa" aria-label="A conversa com ${para}">${conversa.map(f => fala(f, nome, { comPrincipal: f === ultima && m.situacao === 'atende' && passo !== 'ouvindo', foto: ctx.fotos?.mordomo })).join('')}</ol>`
    : `<div class="estado"><p class="estado__titulo">Peça em uma frase</p><p class="estado__texto">${m.nome ? `A ${esc(m.nome)}` : 'A casa'} liga as cenas, acende e apaga, abre e fecha, diz como está a casa e o tempo lá fora. ${m.nome ? 'Ela' : 'O mordomo'} cuida só da casa.</p></div>`;
  const apagar = conversa.length ? `<a class="botao botao--perigo botao--largo" href="${esc(base)}/apagar">Apagar a conversa</a>` : '';

  // Sem internet: a conversa antiga fica para ler, sem a entrada; o resto do app funciona
  if (m.situacao === 'sem-internet') {
    return tela(`${lista}<div class="aviso"><span class="selo">Sem internet</span><p class="aviso__texto">${esc(nome)} precisa da internet. A casa segue funcionando: os interruptores, as cenas e o App AVX aqui dentro.</p></div>${apagar}`);
  }
  // Ouvindo: a ação principal passa a ser enviar; a voz vai à OpenAI só para virar texto (DEC-012, DEC-020)
  if (passo === 'ouvindo') {
    return tela(`${lista}<div class="aviso"><span class="selo">Ouvindo</span><p class="aviso__texto">Fale o pedido, em até <span class="numero">60</span> segundos. O áudio vai à OpenAI só para virar texto e não fica guardado.</p></div>
      <div class="conversa__acoes"><button class="botao botao--principal" type="button" data-acao="voz" data-id="${esc(amb?.id || '')}">Enviar</button><a class="botao" href="${esc(base)}">Cancelar</a></div>`);
  }
  const entrada = `<form class="conversa__entrada" data-acao="pedir" data-id="${esc(amb?.id || '')}" novalidate>
    <div class="campo"><input class="campo__entrada" name="texto" type="text" placeholder="Escreva aqui" aria-label="Escrever para ${para}" autocomplete="off" enterkeyhint="send"></div>
    <a class="botao${pergunta ? '' : ' botao--principal'}" href="${esc(base)}/ouvindo">Falar</a><button class="botao" type="submit">Enviar</button></form>`;
  return tela(`${erro}${lista}${entrada}${apagar}`);
}
