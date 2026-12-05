// A entrada do celular na casa, em código, a partir da prancheta aprovada (DEC-199, a variante A na tela sem o link;
// o fluxo é o da seção 2 do docs/fluxo/integracao.md, DEC-195 e DEC-198). O link da mensagem traz a casa e o código; a
// pessoa escreve o celular e entra: 2 toques. Cada recusa diz o que fazer, sem dizer se o celular está na casa. A
// entrada não tem a barra das seções: a pessoa ainda não está na casa. Nada da casa aparece antes de a Central conferir.
//
// A tela recebe { tela, link, celular, motivo, nome, casa }:
//   tela: 'link' (o celular para escrever), 'conferindo', 'entrou' (o lembrete do iPhone), 'espera', 'mensalidade',
//         'dentro', 'sem-central' ou 'sem-link'; link: { tipo, central, codigo }, lido do "#" e já fora do endereço.

import { esc } from '../texto.js';

const PELO = {
  convite: ['Pelo convite', 'O link do convite já trouxe a casa e o código. Escreva o celular para o qual o convite foi feito.', 'Código', 'Veio no link. Vale 7 dias a partir do convite.'],
  entrega: ['Na entrega', 'O link já trouxe a casa e o código de entrega. Escreva o seu celular para receber a casa.', 'Código de entrega', 'Vale 1 hora a partir da entrega.'],
  instalador: ['Para instalar', 'O link já trouxe a casa e o código do instalador. Escreva o seu celular.', 'Código', 'Veio no link. Vale 7 dias.'],
};

function casco(nome, apoio, corpo) {
  return `<header class="topo"><div class="topo__casa"><h1 class="topo__nome" tabindex="-1">${esc(nome)}</h1><span class="texto-3">${esc(apoio)}</span></div></header>
  <main class="conteudo">${corpo}</main>`;
}

const voltar = '<button class="botao botao--largo" type="button" data-acao="entrada-voltar">Voltar à entrada</button>';

export function entrada(e) {
  const pelo = PELO[e.link?.tipo] || PELO.convite;
  if (e.tela === 'sem-link' || !e.link) {
    // A variante A (DEC-199): sem campo nenhum; a casa só se acha pelo link (DEC-195)
    return casco('App AVX', 'Sem entrada neste celular', `<div class="estado"><p class="estado__titulo">Abra o link da mensagem</p>
      <p class="estado__texto">Para entrar na casa, abra o link do convite ou do código de entrega que você recebeu. Trocou de celular ou apagou o app? Peça um código novo ao titular da casa; se você é o único titular, peça à AVX.</p></div>`);
  }
  if (e.tela === 'conferindo') {
    return casco('Entrar na casa', pelo[0], `<div class="estado" role="status"><p class="estado__titulo">Conferindo com a Central</p>
      <p class="estado__texto">A Central da casa confere o celular e o código. Leva só alguns segundos.</p></div>`);
  }
  if (e.tela === 'entrou') {
    // Só no iPhone, fora da Tela de Início: o Safari apaga o que o site guarda depois de 7 dias sem uso (DEC-198)
    return casco(e.nome ? `Boas-vindas, ${e.nome}` : 'Boas-vindas', e.casa || '', `<div class="aviso"><span class="selo selo--ok">Entrou</span>
      <p class="aviso__texto">Ponha o App AVX na Tela de Início: toque em Compartilhar e depois em "Adicionar à Tela de Início". Fora dela, o iPhone apaga a sua entrada depois de 7 dias sem abrir o app, e você precisaria de um código novo.</p></div>
      <button class="botao botao--principal botao--largo" type="button" data-acao="entrada-casa">Ir para a casa</button>`);
  }
  if (e.tela === 'espera') {
    return casco('Entrar na casa', pelo[0], `<div class="aviso aviso--alerta" role="alert"><span class="selo selo--alerta">Espere</span>
      <p class="aviso__texto">Foram muitas tentativas. Espere 15 minutos e tente de novo.</p></div>${voltar}`);
  }
  if (e.tela === 'mensalidade') {
    return casco('Entrar na casa', pelo[0], `<div class="aviso" role="alert"><span class="selo">Dentro de casa</span>
      <p class="aviso__texto">O acesso de fora precisa da mensalidade. Entre de dentro de casa, na rede da casa, abrindo o link de novo quando estiver lá.</p></div>${voltar}`);
  }
  if (e.tela === 'dentro') {
    return casco('Entrar na casa', pelo[0], `<div class="aviso" role="alert"><span class="selo">Dentro de casa</span>
      <p class="aviso__texto">Esta entrada é feita dentro de casa, na rede da casa. O seu código continua valendo: abra o link de novo quando estiver lá.</p></div>${voltar}`);
  }
  if (e.tela === 'sem-central') {
    return casco('Entrar na casa', pelo[0], `<div class="aviso aviso--alerta" role="alert"><span class="selo selo--alerta">Sem resposta</span>
      <p class="aviso__texto">A Central da casa não respondeu. Confira a internet do celular e tente de novo. Na casa, ligue-se à rede dela.</p></div>
      <button class="botao botao--principal botao--largo" type="button" data-acao="entrada-tentar">Tentar de novo</button>`);
  }
  // O celular para escrever; o código vem preenchido e pode ser corrigido. O código que não confere: a mesma resposta
  // para errado, vencido ou já usado (DEC-195)
  const erro = !!e.motivo;
  return casco('Entrar na casa', pelo[0], `<p class="texto-2">${pelo[1]}</p>
    <form class="grupo" data-acao="entrar" novalidate>
      <label class="campo${erro ? ' campo--erro' : ''}"><span class="rotulo">Seu celular</span>
        <input class="campo__entrada" name="celular" type="tel" inputmode="tel" autocomplete="tel" value="${esc(e.celular || '')}" aria-describedby="en-celular"${erro ? ' aria-invalid="true"' : ''}>
        <span class="campo__ajuda" id="en-celular">${erro ? esc(e.motivo) : 'Com o DDD.'}</span></label>
      <label class="campo"><span class="rotulo">${pelo[2]}</span>
        <input class="campo__entrada numero" name="codigo" type="text" inputmode="numeric" autocomplete="one-time-code" value="${esc(e.codigo ?? e.link.codigo)}" aria-describedby="en-codigo">
        <span class="campo__ajuda" id="en-codigo">${pelo[3]}</span></label>
      <button class="botao botao--principal botao--largo" type="submit">Entrar</button>
    </form>${erro ? '<p class="texto-3">O código venceu ou já foi usado? Peça um novo a quem mandou o link.</p>' : ''}`);
}
