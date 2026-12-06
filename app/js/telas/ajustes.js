// A seção Ajustes do App AVX, em código: os assuntos (J), convidar alguém (JC), as pessoas (J1, J1a), as regras (J2,
// J2a), os avisos (J3), os consentimentos (J4), o nome do mordomo (J5), o que o mordomo lembra (J10), a mensalidade
// (J6), a Central (J7), os ambientes (J9), montar a casa (J11, o instalador) e entregar a casa (J8), com os estados
// aprovados na prancheta de Ajustes (DEC-159, a variante A; o commit d1fb9ca do avxautomacao). O fluxo é o da árvore
// (docs/fluxo/arvore.md): o que cada tela mostra, o que cada papel encontra e os toques. O endereço é
// #/ajustes/<assunto>/<item>/<passo>; cada função recebe o contexto e as partes do endereço e devolve a tela inteira.

import { esc, num, hora, saudacao, conta } from '../texto.js';
import { moldura } from './moldura.js';
import { inicio } from './casa.js';

const AJUSTES = ['#/ajustes', 'Ajustes'];
const data = iso => new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', timeZone: 'America/Sao_Paulo' });
const linhaLer = (nome, detalhe = '', fim = '') => `<li class="lista__linha"><div class="lista__texto"><span class="lista__nome">${nome}</span>${detalhe ? `<span class="lista__detalhe">${detalhe}</span>` : ''}</div>${fim}</li>`;
const linhaAbrir = (href, nome, detalhe = '', fim = '') => `<li class="lista__linha"><div class="lista__texto"><a class="lista__nome link link--alvo" href="${href}">${nome}</a>${detalhe ? `<span class="lista__detalhe">${detalhe}</span>` : ''}</div>${fim}</li>`;
const grupo = (id, titulo, miolo) => `<section class="grupo" aria-labelledby="g-${id}"><h2 class="rotulo" id="g-${id}">${titulo}</h2>${miolo}</section>`;
const interruptor = (nome, sim, attrs, palavras = ['Sim', 'Não']) => `<button class="interruptor" type="button" role="switch" aria-checked="${sim}" ${attrs}>
  <span class="interruptor__nome">${nome}</span><span class="interruptor__trilho" aria-hidden="true"></span><span class="interruptor__estado" aria-hidden="true">${sim ? palavras[0] : palavras[1]}</span></button>`;
const falhou = r => (r && !r.ok ? `<div class="aviso aviso--alerta" role="alert"><span class="selo selo--alerta">Não deu certo</span><p class="aviso__texto">${esc(r.motivo)}</p></div>` : '');
const horario = ([de, ate]) => `Das ${num(de)} às ${num(ate)}`;
const SELO_MENSALIDADE = { ativa: '<span class="selo selo--ok">Ativa</span>', parada: '<span class="selo selo--alerta">Parada</span>', sem: '<span class="selo">Sem mensalidade</span>' };

function apoio(estado) {
  const { rede, pessoa, casa } = estado;
  if (rede === 'sem-internet') return 'Sem internet';
  if (pessoa.papel === 'limites') return esc(saudacao(pessoa.nome, pessoa.papel));
  if (pessoa.papel === 'instalador') return 'Em instalação';
  return esc(casa.nome);
}
const tela = (estado, nome, corpo, voltar = AJUSTES) => moldura({ nome, apoio: apoio(estado), secao: 'ajustes', voltar, corpo });
const naoEsta = (estado, nome = 'Ajustes') => tela(estado, nome, '<div class="estado"><p class="estado__titulo">Isso não está aqui</p><p class="estado__texto">Pode ter mudado ou não ser do seu papel.</p></div>');
// Um formulário de um campo só (o nome do mordomo, o nome de um ambiente, corrigir o que o mordomo lembra)
const formulario = (acao, id, rotulo, valor, ajuda, r, extra = '') => `<form class="grupo" data-acao="${acao}" data-id="${esc(id)}" novalidate>${extra}
  <label class="campo${r && !r.ok ? ' campo--erro' : ''}"><span class="rotulo">${rotulo}</span>
    <input class="campo__entrada" name="valor" type="text" value="${esc(valor)}" maxlength="60" autocomplete="off" aria-describedby="ajuda-${acao}"${r && !r.ok ? ' aria-invalid="true"' : ''}>
    <span class="campo__ajuda" id="ajuda-${acao}">${r && !r.ok ? esc(r.motivo) : ajuda}</span></label>
  <button class="botao botao--principal botao--largo" type="submit">Salvar</button></form>`;
// A confirmação do que não volta atrás (regra 7 da árvore): o que acontece escrito antes do sim
const confirmacao = (estado, nome, voltar, titulo, texto, botao, attrs, perigo = true) => tela(estado, nome, `
  <p class="titulo">${titulo}</p>${texto ? `<p class="texto-2">${texto}</p>` : ''}
  <button class="botao ${perigo ? 'botao--perigo' : 'botao--principal'} botao--largo" type="button" ${attrs}>${botao}</button>
  <a class="botao botao--largo" href="${esc(voltar[0])}">Agora não</a>`, voltar);

// ---------- J · Os assuntos ----------

function assuntos(ctx) {
  const { estado } = ctx;
  const aj = estado.ajustes;
  const papel = estado.pessoa.papel;
  const partes = [];
  if (estado.rede === 'sem-internet') {
    partes.push('<div class="aviso"><span class="selo">Sem internet</span><p class="aviso__texto">Dentro de casa, o App AVX segue funcionando. Só o mordomo espera a internet voltar.</p></div>');
  }
  if (papel === 'titular' || papel === 'morador') partes.push('<a class="botao botao--largo" href="#/ajustes/convidar">Convidar alguém</a>');
  const L = [];
  if (papel === 'instalador') {
    const prontos = aj.montar.filter(m => m.aparelhos.length && m.aparelhos.every(x => x.lugar)).length;
    L.push(linhaAbrir('#/ajustes/montar', 'Montar a casa', `${num(prontos)} de ${num(aj.montar.length)} ambientes prontos`));
    L.push(linhaAbrir('#/ajustes/regras', 'Regras', 'As da instalação'));
    L.push(linhaAbrir('#/ajustes/central', 'A Central', 'Os sinais técnicos'));
    L.push(linhaAbrir('#/ajustes/ambientes', 'Ambientes', `${num(estado.ambientes.length)} ambientes`));
    return tela(estado, 'Ajustes', `${partes.join('')}<ul class="lista">${L.join('')}</ul>`, null);
  }
  if (papel !== 'limites') {
    const n = aj.pessoas.length; const k = aj.convites.length;
    L.push(linhaAbrir('#/ajustes/pessoas', 'Pessoas', `${esc(conta(n, 'pessoa', 'pessoas'))}${k ? ` · ${esc(conta(k, 'convite pendente', 'convites pendentes'))}` : ''}`));
    const lig = aj.regras.filter(r => r.ligada).length; const des = aj.regras.length - lig;
    L.push(linhaAbrir('#/ajustes/regras', 'Regras', `${esc(conta(lig, 'ligada', 'ligadas'))}${des ? `, ${esc(conta(des, 'desligada', 'desligadas'))}` : ''}`));
  }
  L.push(linhaAbrir('#/ajustes/avisos', 'Avisos', papel === 'limites' ? 'Só no App AVX' : `Silêncio ${horario(aj.avisos.silencio).replace('Das', 'das')}`));
  if (papel === 'limites') L.push(linhaAbrir('#/ajustes/consentimentos', 'Consentimentos', `Autorizados ${/a$/.test(aj.quemAutorizou || '') ? 'pela' : 'pelo'} ${esc(aj.quemAutorizou || 'responsável')}`));
  else {
    const c = Object.values(aj.consentimentos); const dados = c.filter(Boolean).length;
    L.push(linhaAbrir('#/ajustes/consentimentos', 'Consentimentos', `${esc(conta(dados, 'dado', 'dados'))}${c.length - dados ? `, ${num(c.length - dados)} não` : ''}`));
  }
  L.push(linhaAbrir('#/ajustes/mordomo', 'Nome do mordomo', aj.mordomo ? esc(aj.mordomo) : 'Sem nome'));
  L.push(linhaAbrir('#/ajustes/lembra', 'O que o mordomo lembra', aj.lembra.length ? esc(conta(aj.lembra.length, 'item', 'itens')) : 'Nada ainda'));
  if (papel === 'titular') {
    L.push(linhaAbrir('#/ajustes/mensalidade', 'Mensalidade', SELO_MENSALIDADE[aj.mensalidade]));
    L.push(linhaAbrir('#/ajustes/central', 'A Central', aj.central.internet ? '<span class="selo selo--ok">Tudo certo</span>' : '<span class="selo selo--alerta">Sem internet</span>'));
    L.push(linhaAbrir('#/ajustes/ambientes', 'Ambientes', `${num(estado.ambientes.length)} ambientes`));
  }
  partes.push(`<ul class="lista">${L.join('')}</ul>`);
  // O entregar a casa fica no fim, separado: só a titular (DEC-029, DEC-134)
  if (papel === 'titular') partes.push(`<ul class="lista">${linhaAbrir('#/ajustes/entregar', 'Entregar a casa', aj.entrega ? '<span class="selo">Pedido feito</span>' : 'Para passar a casa a um novo dono')}</ul>`);
  return tela(estado, 'Ajustes', partes.join(''), null);
}

// ---------- JC · Convidar alguém ----------

function convidar(ctx) {
  const { estado, resultado } = ctx;
  const papel = estado.pessoa.papel;
  if (papel !== 'titular' && papel !== 'morador') return assuntos(ctx);
  const erro = resultado && !resultado.ok;
  // O papel: morador, já escolhido, ou morador com limites, que só a titular vê (DEC-156)
  const como = papel === 'titular' ? `<div class="grupo"><p class="rotulo" id="jc-como">Como</p>
    <div class="fileira" role="group" aria-labelledby="jc-como">
      <button class="botao" type="button" aria-pressed="true" data-acao="escolher" data-valor="morador">Morador</button>
      <button class="botao" type="button" aria-pressed="false" data-acao="escolher" data-valor="limites">Morador com limites</button></div>
    <p class="texto-3" aria-live="polite" data-escolhido>Escolhido: morador.</p></div>` : '';
  return tela(estado, 'Convidar alguém', `<form class="grupo" data-acao="convidar" novalidate>
    <label class="campo${erro ? ' campo--erro' : ''}"><span class="rotulo">Celular</span>
      <input class="campo__entrada" name="celular" type="tel" inputmode="tel" autocomplete="off" value="${esc(ctx.rascunho?.celular || '')}" aria-describedby="jc-ajuda"${erro ? ' aria-invalid="true"' : ''}>
      <span class="campo__ajuda" id="jc-ajuda">${erro ? esc(resultado.motivo) : `Quem você convidar entra pelo celular, com um código${papel === 'morador' ? ', como morador' : ''}.`}</span></label>
    ${como}<input type="hidden" name="papel" value="morador">
    <button class="botao botao--principal botao--largo" type="submit">Enviar</button></form>`);
}

// ---------- J1 · Pessoas e J1a · Uma pessoa ----------

const PAPEL = { titular: 'Titular', morador: 'Morador', limites: 'Morador com limites' };
const oA = p => (p.genero === 'f' ? 'a' : 'o');

function pessoas(ctx, [id, passo]) {
  const { estado, resultado } = ctx;
  const aj = estado.ajustes;
  const papel = estado.pessoa.papel;
  if (papel !== 'titular' && papel !== 'morador') return assuntos(ctx);
  if (id) return umaPessoa(ctx, id, passo);
  const partes = [falhou(resultado)];
  const convite = c => linhaLer(`O celular que termina em ${num(c.final)}`,
    `${PAPEL[c.papel]}${papel === 'titular' ? ` · convidado ${/a$/.test(c.porNome) ? 'pela' : 'pelo'} ${esc(c.porNome)}` : ''} · ${new Date(c.vence) < new Date() ? 'venceu' : 'vale até'} ${num(data(c.vence))}`,
    papel === 'titular' ? `${c.por === aj.eu ? `<button class="botao" type="button" data-acao="ajuste" data-oque="reenviar-convite" data-id="${esc(c.id)}" aria-label="Reenviar o convite do celular que termina em ${esc(c.final)}">Reenviar</button>` : ''}<button class="botao" type="button" data-acao="ajuste" data-oque="cancelar-convite" data-id="${esc(c.id)}" aria-label="Cancelar o convite do celular que termina em ${esc(c.final)}">Cancelar</button>`
      : `<button class="botao" type="button" data-acao="ajuste" data-oque="reenviar-convite" data-id="${esc(c.id)}">Reenviar</button>`);
  if (papel === 'titular') {
    const tit = aj.pessoas.filter(x => x.papel === 'titular');
    partes.push(grupo('titular', 'Titular', `<ul class="lista">${tit.map(x => linhaLer(esc(x.nome), x.id === aj.eu ? 'Você' : '')).join('')}</ul>`));
    const mor = aj.pessoas.filter(x => x.papel !== 'titular');
    if (mor.length) partes.push(grupo('moradores', 'Moradores', `<ul class="lista">${mor.map(x => linhaAbrir(`#/ajustes/pessoas/${esc(x.id)}`, esc(x.nome), PAPEL[x.papel])).join('')}</ul>`));
    if (aj.convites.length) partes.push(grupo('convites', 'Convites', `<ul class="lista">${aj.convites.map(convite).join('')}</ul>`));
  } else {
    // O pai ou a mãe marcado pela titular cuida dos consentimentos da criança (DEC-167, DEC-173)
    const filhos = aj.pessoas.filter(x => x.papel === 'limites' && x.responsavel === aj.eu);
    if (filhos.length) partes.push(grupo('criancas', 'De quem você é o responsável', `<ul class="lista">${filhos.map(x => linhaAbrir(`#/ajustes/pessoas/${esc(x.id)}`, esc(x.nome), `Os consentimentos ${x.genero === 'f' ? 'dela' : 'dele'}`)).join('')}</ul>`));
    if (aj.convites.length) partes.push(grupo('convites', 'Seus convites', `<ul class="lista">${aj.convites.map(convite).join('')}</ul>`));
  }
  partes.push('<a class="botao botao--principal botao--largo" href="#/ajustes/convidar">Convidar</a>');
  partes.push('<button class="botao botao--largo" type="button" data-acao="compartilhar">Compartilhar o aviso para hóspedes e funcionários</button>');
  return tela(estado, 'Pessoas', partes.join(''));
}

const CONSENTIMENTOS = {
  mordomo: ['O mordomo na nuvem', 'A voz, os pedidos, o contexto e as fotos das câmeras vão à OpenAI, só na hora.', 'O mordomo para de atender, e a casa segue funcionando.'],
  mensagens: ['As mensagens com o mordomo', 'As conversas e as fotos ficam guardadas fora da casa, até você retirar.', 'As conversas e as fotos com o mordomo por mensagem são apagadas.'],
  localizacao: ['A localização do celular', 'Para a regra de chegar e sair.', 'A regra de chegar e sair para de usar o seu celular.'],
};

function umaPessoa(ctx, id, passo) {
  const { estado, resultado } = ctx;
  const aj = estado.ajustes;
  const x = aj.pessoas.find(y => y.id === id);
  if (!x || x.papel === 'titular') return naoEsta(estado, 'Pessoas');
  const titular = estado.pessoa.papel === 'titular';
  const voltar = ['#/ajustes/pessoas', 'Pessoas'];
  const responsavel = x.papel === 'limites' && x.responsavel === aj.eu;
  const dele = x.genero === 'f' ? 'dela' : 'dele';
  const eu = aj.pessoas.find(y => y.id === aj.eu);
  // Os consentimentos da criança: com quem é o responsável, que declara ser o responsável legal ao dar (DEC-167, DEC-173)
  const consent = () => grupo('consent', `Consentimentos ${dele}`, `<ul class="lista">${Object.entries(x.consentimentos || {}).map(([k, dado]) => linhaLer(CONSENTIMENTOS[k][0],
    dado ? '<span class="selo selo--ok">Dado</span>' : '<span class="selo">Não dado</span>',
    responsavel ? `<button class="botao" type="button" data-acao="ajuste" data-oque="consentimento" data-pessoa="${esc(x.id)}" data-qual="${k}" data-dar="${!dado}">${dado ? 'Retirar' : 'Dar'}</button>` : '')).join('')}</ul>
    ${responsavel ? `<p class="texto-3">Ao dar, você declara que é ${eu?.genero === 'f' ? 'a' : 'o'} responsável legal ${x.genero === 'f' ? 'pela' : 'pelo'} ${esc(x.nome)}.</p>`
    : !x.responsavel ? `<p class="texto-3">Primeiro, marque quem é ${x.genero === 'f' ? 'responsável por ela' : 'responsável por ele'}.</p>`
    : `<p class="texto-3">Quem dá e retira é ${/a$/.test(aj.pessoas.find(y => y.id === x.responsavel)?.nome || '') ? 'a' : 'o'} ${esc(aj.pessoas.find(y => y.id === x.responsavel)?.nome || 'responsável')}, ${x.genero === 'f' ? 'a responsável por ela' : 'o responsável por ele'}.</p>`}`);

  // Quem é o responsável legal pela criança: a titular declara, e marca o pai ou a mãe que mora na casa (DEC-167,
  // DEC-173); quem estiver marcado dá e retira os consentimentos dela
  const responsavelPor = () => grupo('responsavel', `${x.genero === 'f' ? 'Quem é responsável por ela' : 'Quem é responsável por ele'}`, `<div class="grupo" role="group" aria-labelledby="g-responsavel">${aj.pessoas.filter(y => y.papel !== 'limites').map(y =>
    `<button class="botao botao--largo" type="button" aria-pressed="${x.responsavel === y.id}" data-acao="ajuste" data-oque="responsavel" data-id="${esc(x.id)}" data-quem="${esc(y.id)}">${y.id === aj.eu ? 'Você' : esc(y.nome)}</button>`).join('')}</div>
    <p class="texto-3">Você, se for responsável legal; se não, o pai ou a mãe que mora na casa. Quem estiver marcado dá e retira os consentimentos ${dele}.</p>`);
  if (!titular) {
    if (!responsavel) return naoEsta(estado, 'Pessoas');
    return tela(estado, x.nome, `${falhou(resultado)}${consent()}`, voltar);
  }
  const voltarPessoa = [`#/ajustes/pessoas/${x.id}`, x.nome];
  if (passo === 'tirar') {
    return confirmacao(estado, x.nome, voltarPessoa, `Tirar ${oA(x)} ${esc(x.nome)} da casa?`,
      `${x.genero === 'f' ? 'Ela' : 'Ele'} perde o acesso à casa. As conversas e as fotos ${x.genero === 'f' ? 'dela' : 'dele'} com o mordomo por mensagem são apagadas, e o que ${x.genero === 'f' ? 'ela' : 'ele'} contou ao mordomo também. Não volta atrás.`,
      'Tirar', `data-acao="ajuste" data-oque="tirar" data-id="${esc(x.id)}" data-depois="#/ajustes/pessoas"`);
  }
  if (passo === 'titularidade' && x.papel === 'morador') {
    return confirmacao(estado, x.nome, voltarPessoa, `Passar a titularidade ${x.genero === 'f' ? 'à' : 'ao'} ${esc(x.nome)}?`,
      `Você continua como ${eu?.genero === 'f' ? 'moradora' : 'morador'}, até ${oA(x)} ${esc(x.nome)} tirar você.`, 'Passar a titularidade',
      `data-acao="ajuste" data-oque="titularidade" data-id="${esc(x.id)}" data-depois="#/ajustes"`, false);
  }
  if (passo === 'lembra' && x.papel === 'limites') return lembraLista(ctx, x);
  const limites = x.papel === 'limites';
  const ambientes = limites ? grupo('liberados', 'Ambientes liberados', estado.ambientes.map(a =>
    interruptor(esc(a.nome), (x.ambientes || []).includes(a.id), `data-acao="marcar" data-ambiente="${esc(a.id)}" data-sim="Sim" data-nao="Não"`)).join('')) : '';
  return tela(estado, x.nome, `${falhou(resultado)}
    <form class="grupo" data-acao="pessoa" data-id="${esc(x.id)}" novalidate>
      ${grupo('papel', 'Papel', interruptor('Com limites', limites, 'data-acao="marcar" data-limites data-sim="Sim" data-nao="Não"'))}
      ${ambientes}
      ${x.papel === 'morador' ? `<a class="botao botao--largo" href="#/ajustes/pessoas/${esc(x.id)}/titularidade">Passar a titularidade ${x.genero === 'f' ? 'à' : 'ao'} ${esc(x.nome)}</a>` : ''}
      <button class="botao botao--principal botao--largo" type="submit">Salvar</button>
    </form>
    ${limites ? responsavelPor() : ''}
    ${limites ? consent() : ''}
    ${limites ? `<a class="link link--alvo" href="#/ajustes/pessoas/${esc(x.id)}/lembra">O que o mordomo lembra ${dele}</a>` : ''}
    <a class="botao botao--perigo botao--largo" href="#/ajustes/pessoas/${esc(x.id)}/tirar">Tirar ${oA(x)} ${esc(x.nome)} da casa</a>`, voltar);
}

// ---------- J2 · Regras e J2a · Uma regra ----------

function regras(ctx, [id]) {
  const { estado, resultado } = ctx;
  const aj = estado.ajustes;
  const papel = estado.pessoa.papel;
  if (papel === 'limites') return assuntos(ctx);
  const titular = papel === 'titular';
  const origem = r => (r.origem === 'instalacao' ? 'Da instalação' : `${/a$/.test(r.dono) ? 'Da' : 'Do'} ${esc(r.dono)}`);
  // A regra de chegar e sair para sem a mensalidade, com o motivo escrito (DEC-060)
  const parada = r => r.chegarSair && aj.mensalidade !== 'ativa';
  // A regra que a Central não acha agora (desativada ou com erro no Home Assistant) não se liga nem desliga (DEC-214)
  const muda = r => r.responde === false;
  // A regra sem descrição diz isso, em vez de uma linha vazia (DEC-214)
  const parte = t => (t ? esc(t) : 'Sem descrição: o instalador escreve na Central');
  if (id === 'montar' && papel === 'instalador') {
    return tela(estado, 'Montar uma regra', `<div class="estado"><p class="estado__titulo">Esta parte ainda não está no código</p>
      <p class="estado__texto">Montar uma regra chega com a integração da AVX no Home Assistant, que liga o app à Central de verdade.</p></div>`, ['#/ajustes/regras', 'Regras']);
  }
  if (id) {
    const r = aj.regras.find(x => x.id === id);
    if (!r || !titular) return naoEsta(estado, 'Regras');
    const partes = muda(r) ? [`<div class="aviso aviso--alerta" role="status"><span class="selo selo--alerta">Sem resposta</span><p class="aviso__texto">A Central não acha esta regra agora. Ela volta a ligar e desligar quando responder.</p></div>`] : [];
    partes.push(grupo('quando', 'Quando', `<ul class="lista">${linhaLer(parte(r.quando), r.comoQuando ? esc(r.comoQuando) : '')}</ul>`));
    if (r.se) partes.push(grupo('se', 'Se', `<ul class="lista">${linhaLer(esc(r.se).replace(/(\d\d:\d\d)/g, '<span class="numero">$1</span>'))}</ul>`));
    if (r.faca) partes.push(grupo('faca', 'Faça', `<ul class="lista">${linhaLer(esc(r.faca))}</ul>`));
    if (r.chegarSair) {
      // Na de chegar e sair, o consentimento de cada pessoa e a mensalidade (DEC-059, DEC-060, DEC-064)
      const adultos = aj.pessoas.filter(x => x.papel !== 'limites');
      partes.push(grupo('celular', 'O celular de cada um', `<ul class="lista">${adultos.map(x => linhaLer(esc(x.nome),
        (x.id === aj.eu ? aj.consentimentos.localizacao : x.localizacao) ? '<span class="selo selo--ok">Consentiu</span>' : '<span class="selo">Ainda não</span>')).join('')}</ul>`));
      partes.push(grupo('mens', 'Mensalidade', `<ul class="lista">${linhaLer(aj.mensalidade === 'ativa' ? 'Ativa' : aj.mensalidade === 'parada' ? 'Parada' : 'Sem mensalidade', 'A regra de chegar e sair precisa dela')}</ul>`));
    }
    if (!muda(r)) partes.push(`<button class="botao botao--principal botao--largo" type="button" data-acao="ajuste" data-oque="regra" data-id="${esc(r.id)}" data-ligada="${r.ligada}" data-depois="#/ajustes/regras">Salvar</button>`);
    return tela(estado, r.nome, partes.join(''), ['#/ajustes/regras', 'Regras']);
  }
  const voltar = AJUSTES;
  const linhas = aj.regras.map(r => {
    const detalhe = parada(r) ? 'Parada: precisa da mensalidade' : origem(r);
    const fim = muda(r) ? '<span class="selo selo--alerta">Sem resposta</span>' : parada(r) ? (titular ? '<a class="botao" href="#/ajustes/mensalidade">Assinar</a>' : '<span class="selo">Parada</span>')
      : titular ? interruptor('Ligada', r.ligada, `data-acao="ajuste" data-oque="regra" data-id="${esc(r.id)}" data-ligada="${!r.ligada}" aria-label="${esc(r.nome)}: ligada"`)
        : r.ligada ? '<span class="selo selo--ok">Ligada</span>' : '<span class="selo">Desligada</span>';
    return titular ? linhaAbrir(`#/ajustes/regras/${esc(r.id)}`, esc(r.nome), detalhe, fim) : linhaLer(esc(r.nome), detalhe, fim);
  }).join('');
  const montar = papel === 'instalador' ? '<a class="botao botao--principal botao--largo" href="#/ajustes/regras/montar">Montar uma regra</a>' : '';
  return tela(estado, 'Regras', `${falhou(resultado)}<ul class="lista">${linhas}</ul>${montar}`, voltar);
}

// ---------- J3 · Avisos ----------

const HORARIOS = [['22:00', '07:00'], ['23:00', '07:00'], ['22:00', '06:00'], ['21:00', '07:00'], ['23:00', '08:00']];
const TIPOS_AVISO = [['cena', 'A cena nova do mordomo'], ['agiu', 'O que o mordomo fez'], ['casa-vazia', 'A casa vazia, destrancada ou desarmada']];

function avisos(ctx) {
  const { estado, resultado } = ctx;
  const aj = estado.ajustes;
  const papel = estado.pessoa.papel;
  if (papel === 'instalador') return assuntos(ctx);
  const pref = aj.avisos;
  const partes = [falhou(resultado)];
  if (papel !== 'limites') {
    partes.push(grupo('seg', 'Segurança', `<ul class="lista">${linhaLer('Os sensores de segurança', 'Sempre, por todos os canais que você usa. Não se desliga nem silencia.')}</ul>`));
    for (const [tipo, titulo] of TIPOS_AVISO) {
      if (!pref[tipo]) continue;
      partes.push(grupo(`av-${tipo}`, titulo, ['app', 'mensagem'].map(canal => interruptor(canal === 'app' ? 'No App AVX' : 'Por mensagem', pref[tipo][canal],
        `data-acao="ajuste" data-oque="aviso" data-tipo="${tipo}" data-canal="${canal}" data-sim="${!pref[tipo][canal]}" aria-label="${titulo}, ${canal === 'app' ? 'no App AVX' : 'por mensagem'}"`)).join('')));
    }
    // O lembrete de testar a sirene e os sensores: só a titular, e se desliga (DEC-168)
    if (papel === 'titular' && 'lembrete' in pref) {
      partes.push(grupo('lembrete', 'O lembrete de testar a sirene', `${interruptor('Uma vez por mês', pref.lembrete, `data-acao="ajuste" data-oque="lembrete" data-sim="${!pref.lembrete}"`, ['Ligado', 'Desligado'])}
        <p class="texto-3">No dia da entrega, às ${num('10:00')}, para testar a sirene e os sensores. No mês sem esse dia, no último dia do mês.</p>`));
    }
  }
  // O horário de silêncio: os horários direto aqui, e o escolhido vale na hora (DEC-083; 3 toques, a árvore, DEC-174)
  partes.push(grupo('silencio', 'Horário de silêncio', `<p class="texto-3">${papel === 'limites' ? 'Os avisos que chegarem nesse tempo esperam no início.' : 'O que chegar nesse tempo espera no início. O aviso de segurança nunca silencia.'}</p>
    <div class="grupo" role="group" aria-label="Horário de silêncio">${HORARIOS.map(h => {
      const e = h[0] === pref.silencio[0] && h[1] === pref.silencio[1];
      return `<button class="botao botao--largo" type="button" aria-pressed="${e}" data-acao="ajuste" data-oque="silencio" data-horario="${h.join('-')}" data-depois="#/ajustes/avisos">Das ${num(h[0])} às ${num(h[1])}${e ? ' · agora' : ''}</button>`;
    }).join('')}</div>`));
  if (papel === 'limites') partes.push('<p class="texto-3">Os seus avisos chegam só pela notificação do App AVX.</p>');
  return tela(estado, 'Avisos', partes.join(''));
}

// ---------- J4 · Consentimentos ----------

function consentimentos(ctx, [qual, passo]) {
  const { estado, resultado } = ctx;
  const aj = estado.ajustes;
  const papel = estado.pessoa.papel;
  if (papel === 'instalador') return assuntos(ctx);
  if (papel === 'limites') {
    // Ele vê o que está autorizado; quem dá e retira é o responsável (DEC-072, DEC-167)
    return tela(estado, 'Consentimentos', `<ul class="lista">${Object.entries(aj.consentimentos).map(([k, dado]) => linhaLer(CONSENTIMENTOS[k][0],
      `${dado ? `Autorizado ${/a$/.test(aj.quemAutorizou || '') ? 'pela' : 'pelo'} ${esc(aj.quemAutorizou || 'responsável')}.` : 'Não autorizado.'}<br>${dado ? '<span class="selo selo--ok">Dado</span>' : '<span class="selo">Não dado</span>'}`)).join('')}</ul>`);
  }
  if (qual && passo === 'retirar' && CONSENTIMENTOS[qual]) {
    return confirmacao(estado, 'Consentimentos', ['#/ajustes/consentimentos', 'Consentimentos'], `Retirar: ${CONSENTIMENTOS[qual][0].toLowerCase()}?`,
      `${CONSENTIMENTOS[qual][2]} Você pode dar de novo quando quiser.`, 'Retirar',
      `data-acao="ajuste" data-oque="consentimento" data-qual="${qual}" data-dar="false" data-depois="#/ajustes/consentimentos"`);
  }
  return tela(estado, 'Consentimentos', `${falhou(resultado)}<ul class="lista">${Object.entries(aj.consentimentos).map(([k, dado]) => linhaLer(CONSENTIMENTOS[k][0],
    `${CONSENTIMENTOS[k][1]}<br>${dado ? '<span class="selo selo--ok">Dado</span>' : '<span class="selo">Não dado</span>'}`,
    dado ? `<a class="botao" href="#/ajustes/consentimentos/${k}/retirar" aria-label="Retirar: ${CONSENTIMENTOS[k][0].toLowerCase()}">Retirar</a>`
      : `<button class="botao" type="button" data-acao="ajuste" data-oque="consentimento" data-qual="${k}" data-dar="true" aria-label="Dar: ${CONSENTIMENTOS[k][0].toLowerCase()}">Dar</button>`)).join('')}</ul>
    <p class="texto-3">Um por finalidade. Sem um deles, a casa funciona, e só aquela parte para.</p>`);
}

// ---------- J5 · Nome do mordomo ----------

function nomeMordomo(ctx) {
  const { estado, resultado } = ctx;
  if (estado.pessoa.papel === 'instalador') return assuntos(ctx);
  const nome = estado.ajustes.mordomo;
  return tela(estado, 'Nome do mordomo', formulario('nome-mordomo', '', 'Nome', nome,
    nome ? 'É o nome que aparece na conversa e que ele atende pela voz.' : 'Ainda sem nome: ele atende por mordomo.', resultado));
}

// ---------- J10 · O que o mordomo lembra ----------

function lembraLista(ctx, crianca = null) {
  const { estado, resultado } = ctx;
  const papel = estado.pessoa.papel;
  const itens = crianca ? crianca.lembra : estado.ajustes.lembra;
  const base = crianca ? `#/ajustes/pessoas/${crianca.id}/lembra` : '#/ajustes/lembra';
  const voltar = crianca ? [`#/ajustes/pessoas/${crianca.id}`, crianca.nome] : AJUSTES;
  const pessoa = crianca ? ` data-pessoa="${esc(crianca.id)}"` : '';
  if (!itens.length) {
    return tela(estado, 'O que o mordomo lembra', `<div class="estado"><p class="estado__titulo">O mordomo ainda não guardou nada sobre ${crianca ? esc(crianca.nome) : 'você'}</p>
      <p class="estado__texto">Quando ${crianca ? 'ele contar' : 'você contar'} algo de si, como a temperatura de que gosta, aparece aqui.</p></div>`, voltar);
  }
  // O morador com limites vê a própria lista, sem mudar; a titular corrige e apaga, por Pessoas (DEC-087)
  if (papel === 'limites') {
    return tela(estado, 'O que o mordomo lembra', `<ul class="lista">${itens.map(x => linhaLer(esc(x.texto), num(data(x.quando)))).join('')}</ul>`);
  }
  return tela(estado, 'O que o mordomo lembra', `${falhou(resultado)}
    <p class="texto-2">O que ${crianca ? `${esc(crianca.nome)} contou` : 'você contou'} de si, do mais novo para o mais antigo.</p>
    <ul class="lista">${itens.map(x => linhaAbrir(`${esc(base)}/${esc(x.id)}`, esc(x.texto), num(data(x.quando)),
      `<button class="botao" type="button" data-acao="ajuste" data-oque="lembra-apagar" data-id="${esc(x.id)}"${pessoa} aria-label="Apagar: ${esc(x.texto)}">Apagar</button>`)).join('')}</ul>
    <a class="botao botao--perigo botao--largo" href="${esc(base)}/tudo">Apagar tudo</a>`, voltar);
}

function lembra(ctx, [id], crianca = null) {
  const { estado, resultado } = ctx;
  if (estado.pessoa.papel === 'instalador') return assuntos(ctx);
  if (!id || estado.pessoa.papel === 'limites') return lembraLista(ctx, crianca);
  const base = crianca ? `#/ajustes/pessoas/${crianca.id}/lembra` : '#/ajustes/lembra';
  const pessoa = crianca ? ` data-pessoa="${esc(crianca.id)}"` : '';
  if (id === 'tudo') {
    return confirmacao(estado, 'O que o mordomo lembra', [base, 'O que o mordomo lembra'], 'Apagar tudo o que o mordomo lembra?',
      `O mordomo esquece tudo o que ${crianca ? `${esc(crianca.nome)} contou` : 'você contou'} de si. Não volta atrás.`, 'Apagar tudo',
      `data-acao="ajuste" data-oque="lembra-apagar"${pessoa} data-depois="${esc(base)}"`);
  }
  const it = (crianca ? crianca.lembra : estado.ajustes.lembra).find(x => x.id === id);
  if (!it) return lembraLista(ctx, crianca);
  return tela(estado, 'O que o mordomo lembra', formulario('lembra-corrigir', it.id, 'O que o mordomo lembra', it.texto, 'Corrija com as suas palavras.', resultado,
    crianca ? `<input type="hidden" name="pessoa" value="${esc(crianca.id)}">` : ''), [base, 'O que o mordomo lembra']);
}

// ---------- J6 · Mensalidade ----------

function mensalidade(ctx, [passo]) {
  const { estado } = ctx;
  if (estado.pessoa.papel !== 'titular') return assuntos(ctx);
  const m = estado.ajustes.mensalidade;
  const libera = grupo('libera', 'O que ela libera', `<ul class="lista">${['O mordomo na nuvem', 'O acesso de fora de casa', 'A regra de chegar e sair'].map(x => linhaLer(x)).join('')}</ul>`);
  const voltar = ['#/ajustes/mensalidade', 'Mensalidade'];
  // Cancelar: no fim, com confirmação e o que para escrito antes do sim (DEC-157)
  if (passo === 'cancelar' && m === 'ativa') {
    return confirmacao(estado, 'Mensalidade', voltar, 'Cancelar a mensalidade?',
      'Param o mordomo na nuvem, o acesso de fora de casa e a regra de chegar e sair. Dentro de casa, tudo segue funcionando.', 'Cancelar a mensalidade',
      'data-acao="ajuste" data-oque="cancelar-mensalidade" data-depois="#/ajustes/mensalidade"');
  }
  if (passo === 'assinar') {
    return tela(estado, 'Assinar', `<div class="estado"><p class="estado__titulo">Esta parte ainda não está no código</p>
      <p class="estado__texto">A assinatura chega com a cobrança da AVX, num PR próprio do plano.</p></div>`, voltar);
  }
  if (m === 'parada') {
    return tela(estado, 'Mensalidade', `<div class="aviso aviso--alerta"><span class="selo selo--alerta">Parada</span>
      <p class="aviso__texto">O último pagamento não passou. O mordomo na nuvem, o acesso de fora e a regra de chegar e sair pararam.</p></div>
      <a class="botao botao--principal botao--largo" href="#/ajustes/mensalidade/assinar">Assinar de novo</a>`);
  }
  if (m === 'sem') {
    return tela(estado, 'Mensalidade', `<p>${SELO_MENSALIDADE.sem}</p>${libera}
      <a class="botao botao--principal botao--largo" href="#/ajustes/mensalidade/assinar">Assinar</a>`);
  }
  return tela(estado, 'Mensalidade', `<p>${SELO_MENSALIDADE.ativa}</p>${libera}
    <a class="botao botao--largo" href="#/ajustes/mensalidade/cancelar">Cancelar a mensalidade</a>`);
}

// ---------- J7 · A Central ----------

function central(ctx) {
  const { estado } = ctx;
  const papel = estado.pessoa.papel;
  if (papel !== 'titular' && papel !== 'instalador') return assuntos(ctx);
  const c = estado.ajustes.central;
  // O instalador vê os sinais técnicos daquela Central, até a entrega (DEC-030)
  // Os sinais técnicos que a Central ainda não manda ficam "Sem a medida", nunca inventados
  const SEM = 'Sem a medida';
  const tem = v => v !== undefined && v !== null;
  // O juízo (com folga, normal) vem da Central, com os limites dela (DEC-212); "em dia" só quando ela sabe
  const espacoSelo = c.espacoFolga === false ? '<span class="selo selo--alerta">Pouco espaço</span>' : '<span class="selo selo--ok">Com folga</span>';
  const tempSelo = c.temperaturaNormal === false ? '<span class="selo selo--alerta">Quente</span>' : '<span class="selo selo--ok">Normal</span>';
  if (papel === 'instalador') {
    return tela(estado, 'A Central', `<ul class="lista">
      ${linhaLer('Ligada', tem(c.ligadaHa) ? (c.ligadaHa ? `Há ${num(c.ligadaHa)} ${c.ligadaHa === 1 ? 'dia' : 'dias'}` : 'Desde hoje') : '', '<span class="selo selo--ok">Sim</span>')}
      ${linhaLer('Internet', 'Pelo cabo', c.internet ? '<span class="selo selo--ok">Conectada</span>' : '<span class="selo selo--alerta">Sem internet</span>')}
      ${linhaLer('Espaço', tem(c.espaco) ? `${num(`${c.espaco}%`)} livre` : SEM, tem(c.espaco) && c.espacoFolga === false ? espacoSelo : '')}
      ${linhaLer('Temperatura', tem(c.temperatura) ? num(`${c.temperatura} °C`) : SEM, tem(c.temperatura) && c.temperaturaNormal === false ? tempSelo : '')}
      ${linhaLer('Versão', tem(c.versao) ? num(c.versao) : SEM)}</ul>`);
  }
  const resumo = `<ul class="lista">
    ${linhaLer('Ligada', '', '<span class="selo selo--ok">Sim</span>')}
    ${linhaLer('Internet', '', c.internet ? '<span class="selo selo--ok">Conectada</span>' : '<span class="selo selo--alerta">Sem internet</span>')}
    ${linhaLer('Espaço', tem(c.espaco) ? '' : SEM, tem(c.espaco) ? espacoSelo : '')}
    ${c.internet ? `${linhaLer('Temperatura', tem(c.temperatura) ? '' : SEM, tem(c.temperatura) ? tempSelo : '')}${linhaLer('Versão', c.versaoEmDia === true ? '' : SEM, c.versaoEmDia === true ? '<span class="selo selo--ok">Em dia</span>' : '')}` : ''}</ul>`;
  const horas = c.semInternetDesde ? Math.max(1, Math.round((Date.now() - new Date(c.semInternetDesde)) / 3600000)) : null;
  const atencao = c.espacoFolga === false || (c.internet && c.temperaturaNormal === false);
  const topo = !c.internet
    ? `<div class="aviso aviso--alerta"><span class="selo selo--alerta">Sem internet</span><p class="aviso__texto">A Central está sem internet${horas ? ` há ${num(horas)} ${horas === 1 ? 'hora' : 'horas'}` : ''}. A casa segue funcionando dentro de casa.</p></div>`
    : atencao ? '<div class="aviso aviso--alerta"><span class="selo selo--alerta">Precisa de atenção</span><p class="aviso__texto">A casa segue funcionando. Para pedir ajuda, escreva com o código abaixo.</p></div>'
    : '<p><span class="selo selo--ok">Tudo certo</span></p>';
  return tela(estado, 'A Central', `${topo}${resumo}
    ${grupo('codigo', 'O código da Central', `<p class="numero">${esc(c.codigo)}</p><p class="texto-3">Para pedir ajuda, escreva para sac@avxautomacao.com.br com este código.</p>`)}`);
}

// ---------- J9 · Ambientes ----------

const TIPO_NOME = { luz: 'Luz', cortina: 'cortina', tv: 'TV e som' };
function doQueTem(a) {
  const t = [...new Set(a.aparelhos.map(x => x.tipo))].map(x => TIPO_NOME[x] || x);
  if (a.clima) t.push('clima');
  if (!t.length) return 'Sem aparelhos';
  const f = t.map((x, i) => (i ? x.replace(/^Luz/, 'luz') : x[0].toUpperCase() + x.slice(1)));
  return f.length > 1 ? `${f.slice(0, -1).join(', ')} e ${f[f.length - 1]}` : f[0];
}

function ambientes(ctx, [id]) {
  const { estado, resultado } = ctx;
  const papel = estado.pessoa.papel;
  if (papel !== 'titular' && papel !== 'instalador') return assuntos(ctx);
  const voltar = ['#/ajustes/ambientes', 'Ambientes'];
  if (id === 'criar') {
    return tela(estado, 'Criar ambiente', formulario('criar-ambiente', '', 'Nome', ctx.rascunho?.valor || '', 'É o nome que aparece em toda a casa e que o mordomo entende pela voz.', resultado), voltar);
  }
  if (id) {
    const a = estado.ambientes.find(x => x.id === id);
    if (!a) return naoEsta(estado, 'Ambientes');
    return tela(estado, a.nome, formulario('renomear-ambiente', a.id, 'Nome', a.nome, 'É o nome que aparece em toda a casa e que o mordomo entende pela voz.', resultado), voltar);
  }
  return tela(estado, 'Ambientes', `<ul class="lista">${estado.ambientes.map(a => linhaAbrir(`#/ajustes/ambientes/${esc(a.id)}`, esc(a.nome), esc(doQueTem(a)))).join('')}</ul>
    <a class="botao botao--principal botao--largo" href="#/ajustes/ambientes/criar">Criar ambiente</a>
    <p class="texto-3">A planta e o lugar dos aparelhos mudam com a equipe da AVX: peça pelo sac@avxautomacao.com.br.</p>`);
}

// ---------- J11 · Montar a casa (o instalador, na casa em instalação) ----------

function montar(ctx, [amb, passo, qual]) {
  const { estado, resultado } = ctx;
  if (estado.pessoa.papel !== 'instalador') return assuntos(ctx);
  const aj = estado.ajustes;
  const nomeDe = id => estado.ambientes.find(a => a.id === id)?.nome || id;
  if (amb) {
    const m = aj.montar.find(x => x.ambiente === amb);
    if (!m) return naoEsta(estado, 'Montar a casa');
    const voltarAmb = [`#/ajustes/montar/${amb}`, nomeDe(amb)];
    if (passo === 'adicionar') {
      // Do catálogo da AVX ou do cliente, sem a garantia da AVX (DEC-049)
      const escolher = (modelo, rotulo = modelo) => `<button class="botao" type="button" data-acao="ajuste" data-oque="adicionar-aparelho" data-ambiente="${esc(amb)}" data-modelo="${esc(modelo)}" data-depois="#/ajustes/montar/${esc(amb)}" aria-label="Escolher ${esc(rotulo)}">Escolher</button>`;
      return tela(estado, nomeDe(amb), `${falhou(resultado)}
        ${grupo('catalogo', 'Do catálogo da AVX', `<ul class="lista">${aj.catalogo.map(x => linhaLer(esc(x), '', escolher(x))).join('')}</ul>`)}
        ${grupo('cliente', 'Do cliente', `<ul class="lista">${linhaLer('Outro aparelho', 'Sem a garantia da AVX', escolher('Outro aparelho'))}</ul>`)}`, voltarAmb);
    }
    const fora = m.aparelhos.filter(x => !x.lugar);
    if (passo === 'lugar' && !qual) {
      // Pôr no lugar: primeiro qual aparelho, entre os que estão fora do lugar
      if (!fora.length) return tela(estado, nomeDe(amb), '<div class="estado"><p class="estado__titulo">Todos os aparelhos estão no lugar</p></div>', voltarAmb);
      return tela(estado, nomeDe(amb), `<p>Qual aparelho vai para o lugar?</p>
        <ul class="lista">${fora.map(x => linhaAbrir(`#/ajustes/montar/${esc(amb)}/lugar/${esc(x.id)}`, esc(x.nome), 'Fora do lugar no gêmeo')).join('')}</ul>`, voltarAmb);
    }
    if (passo === 'lugar') {
      // Pôr no lugar: tocar no lugar do aparelho no gêmeo, montado pela equipe da AVX pela planta (DEC-115)
      const x = m.aparelhos.find(y => y.id === qual);
      if (!x) return naoEsta(estado, 'Montar a casa');
      return tela(estado, nomeDe(amb), `${falhou(resultado)}<p>Toque no lugar ${x.nome.startsWith('Sensor') ? 'do' : 'de'} ${esc(x.nome.toLowerCase())} no gêmeo.</p>
        <button class="bloco gemeo" type="button" data-acao="ajuste" data-oque="por-no-lugar" data-ambiente="${esc(amb)}" data-id="${esc(x.id)}" data-depois="#/ajustes/montar/${esc(amb)}" aria-label="O gêmeo simulado ${amb === 'cozinha' ? 'da' : 'do'} ${esc(nomeDe(amb).toLowerCase())}: tocar aqui põe ${esc(x.nome.toLowerCase())} no lugar">
          <span class="texto-3">O gêmeo simulado ${amb === 'cozinha' ? 'da' : 'do'} ${esc(nomeDe(amb).toLowerCase())}</span></button>`, voltarAmb);
    }
    if (passo) return naoEsta(estado, 'Montar a casa');
    const linhas = m.aparelhos.map(x => linhaLer(esc(x.nome), x.lugar ? 'No lugar' : 'Fora do lugar no gêmeo',
      x.lugar ? '<span class="selo selo--ok">Pronto</span>' : '<span class="selo selo--alerta">Falta</span>')).join('');
    return tela(estado, nomeDe(amb), `${linhas ? `<ul class="lista">${linhas}</ul>` : '<div class="estado"><p class="estado__titulo">Nenhum aparelho aqui ainda</p></div>'}
      ${fora.length ? `<a class="botao botao--largo" href="#/ajustes/montar/${esc(amb)}/lugar">Pôr no lugar</a>` : ''}
      <a class="botao botao--principal botao--largo" href="#/ajustes/montar/${esc(amb)}/adicionar">Adicionar aparelho</a>`, ['#/ajustes/montar', 'Montar a casa']);
  }
  const amb_ = aj.montar.map(m => {
    const fora = m.aparelhos.filter(x => !x.lugar).length;
    const pronto = m.aparelhos.length && !fora;
    const detalhe = !m.aparelhos.length ? 'Nenhum aparelho' : `${esc(conta(m.aparelhos.length, 'aparelho', 'aparelhos'))}, ${fora ? `${num(fora)} fora do lugar` : 'todos no lugar'}`;
    return linhaAbrir(`#/ajustes/montar/${esc(m.ambiente)}`, esc(nomeDe(m.ambiente)), detalhe, pronto ? '<span class="selo selo--ok">Pronto</span>' : '<span class="selo selo--alerta">Falta</span>');
  }).join('');
  return tela(estado, 'Montar a casa', `${grupo('amb', 'Ambientes', `<ul class="lista">${amb_}</ul>`)}
    ${grupo('cam', 'As câmeras do cliente', `<ul class="lista">${aj.cameras.map(c => linhaLer(esc(c.nome), c.onde ? esc(c.onde) : '', '<span class="selo selo--ok">Ligada</span>')).join('')}</ul>`)}
    ${grupo('sens', 'Os sensores de segurança', `<ul class="lista">${aj.sensores.map(x => linhaLer(esc(x.tipo), esc(x.onde), '<span class="selo selo--ok">Instalado</span>')).join('')}</ul>`)}`);
}

// ---------- J8 · Entregar a casa (só a titular) ----------

function entregar(ctx, [passo]) {
  const { estado } = ctx;
  if (estado.pessoa.papel !== 'titular') return assuntos(ctx);
  const e = estado.ajustes.entrega;
  const voltar = ['#/ajustes/entregar', 'Entregar a casa'];
  if (e) {
    // Depois do pedido, a ação da tela passa a ser desistir (DEC-134)
    const ate = new Date(new Date(e.pedido).getTime() + 15 * 86400000).toISOString();
    return tela(estado, 'Entregar a casa', `<p><span class="selo">Pedido feito</span></p>
      <p class="texto-2">Pedido em ${num(data(e.pedido))}. A AVX faz até ${num(data(ate))}. Até lá, a casa segue como está.</p>
      <button class="botao botao--principal botao--largo" type="button" data-acao="ajuste" data-oque="entregar" data-desistir="true">Desistir</button>`);
  }
  if (passo === 'confirmar') {
    return confirmacao(estado, 'Entregar a casa', voltar, 'Pedir para entregar a casa?',
      'Quando a AVX fizer o pedido, tudo o que está na Central sai, e não volta atrás.', 'Pedir',
      'data-acao="ajuste" data-oque="entregar" data-depois="#/ajustes/entregar"');
  }
  return tela(estado, 'Entregar a casa', `<p class="titulo">Para passar a casa a um novo dono</p>
    ${grupo('sai', 'O que sai', `<ul class="lista">${linhaLer('Tudo o que está na Central', 'Pessoas, cenas, inclusive as de entrega, regras, o que o mordomo lembra e o histórico')}${linhaLer('As conversas da casa com o mordomo')}${linhaLer('A mensalidade', 'A assinatura é cancelada')}</ul>`)}
    ${grupo('fica', 'O que fica', `<ul class="lista">${linhaLer('O projeto da casa, na AVX', 'Para o novo dono começar como numa entrega')}</ul>`)}
    <p class="texto-2">A AVX faz o pedido em até ${num(15)} dias, e você pode desistir enquanto isso.</p>
    <a class="botao botao--perigo botao--largo" href="#/ajustes/entregar/confirmar">Pedir para entregar a casa</a>`);
}

// ---------- O caminho de cada assunto ----------

const ASSUNTOS = { convidar, pessoas, regras, avisos, consentimentos, mordomo: nomeMordomo, lembra, mensalidade, central, ambientes, montar, entregar };

export function ajustes(ctx, partes) {
  if (!ctx.estado) return inicio(ctx);
  const [assunto, ...resto] = partes;
  if (!assunto) return assuntos(ctx);
  // O que o mordomo lembra da criança, pela titular (DEC-087): #/ajustes/pessoas/<id>/lembra[/<item>]
  if (assunto === 'pessoas' && resto[1] === 'lembra' && resto[2] && ctx.estado.pessoa.papel === 'titular') {
    const x = ctx.estado.ajustes.pessoas.find(y => y.id === resto[0] && y.papel === 'limites');
    if (x) return lembra(ctx, [resto[2]], x);
  }
  const f = ASSUNTOS[assunto];
  return f ? f(ctx, resto) : naoEsta(ctx.estado);
}

// O texto do aviso para hóspedes e funcionários (DEC-012, DEC-093), que o compartilhar do celular leva pronto
export const AVISO_HOSPEDES = 'Aviso: esta casa tem automação da AVX, com sensores de presença e, nas áreas indicadas, câmeras. Os sensores não identificam ninguém. Se tiver alguma dúvida, fale com quem mora aqui.';
