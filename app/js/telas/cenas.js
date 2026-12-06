// A seção Cenas do App AVX, em código: a lista (C), a cena (C1), criar ou mudar uma cena (C2) e as cenas que o mordomo
// criou (C3), com os estados aprovados na prancheta de Cenas (DEC-152, a variante A; o commit 6f75b7e do avxautomacao).
// O fluxo é o da árvore (docs/fluxo/arvore.md): o que cada tela mostra, a ação principal, o que cada papel encontra
// (DEC-150, DEC-151) e os toques. Cada função recebe o contexto e devolve a tela inteira.

import { esc, num, saudacao } from '../texto.js';
import { moldura, naoDeuCerto, emParte } from './moldura.js';
import { inicio } from './casa.js';

const ORIGENS = [['entrega', 'Da entrega'], ['familia', 'Da família'], ['mordomo', 'Do mordomo']];

// Quem muda e apaga cada cena (DEC-151): a titular, todas; o morador adulto, as das pessoas; o instalador, as de entrega
export function podeMudar(c, papel) {
  if (papel === 'titular') return true;
  if (papel === 'morador') return c.origem === 'familia';
  if (papel === 'instalador') return c.origem === 'entrega';
  return false;
}
const podeCriar = papel => papel !== 'limites';
// A porta e o alarme numa cena pedem o sim de quem liga (DEC-094): só a titular e o morador adulto
const pedePorta = (c, papel) => c.porta && (papel === 'titular' || papel === 'morador');

const daPessoa = nome => (/a$/.test(nome) ? `da ${nome}` : `do ${nome}`);
const comPorta = c => (c.porta ? `, com ${c.porta.trancar && c.porta.armar ? 'a porta e o alarme' : c.porta.trancar ? 'a porta' : 'o alarme'}` : '');

// A linha de uma cena na lista: o nome abre a cena (C1); "Ligar" liga com 1 toque, e a ligada mostra o estado
function linha(c, papel) {
  let detalhe = esc(c.onde) + esc(comPorta(c));
  if (c.origem === 'familia' && c.dono && papel !== 'limites') detalhe += ` · ${esc(daPessoa(c.dono))}`;
  if (c.origem === 'mordomo' && c.sozinha?.sim) detalhe += ` · roda sozinha às ${num(c.sozinha.hora)}`;
  const acao = c.ligada ? '<span class="selo selo--ok">Ligada</span>'
    : pedePorta(c, papel) ? `<a class="botao" href="#/cena/${esc(c.id)}/porta" aria-label="Ligar ${esc(c.nome)}">Ligar</a>`
      : `<button class="botao" type="button" data-acao="cena" data-id="${esc(c.id)}" aria-label="Ligar ${esc(c.nome)}">Ligar</button>`;
  return `<li class="lista__linha"><div class="lista__texto"><a class="lista__nome link link--alvo" href="#/cena/${esc(c.id)}">${esc(c.nome)}</a>
    <span class="lista__detalhe">${detalhe}</span></div>${acao}</li>`;
}

function grupo(titulo, cenas, papel, n) {
  if (!cenas.length) return '';
  return `<section class="grupo" aria-labelledby="g-cenas-${n}"><h2 class="rotulo" id="g-cenas-${n}">${esc(titulo)}</h2>
    <ul class="lista">${cenas.map(c => linha(c, papel)).join('')}</ul></section>`;
}

function semMensalidade(estado, secao) {
  const ver = estado.pessoa.papel === 'titular' ? '<a class="botao botao--principal" href="#/ajustes/mensalidade">Ver a mensalidade</a>' : '';
  return moldura({ nome: 'Cenas', apoio: 'Fora de casa', secao, corpo: `<div class="estado">
    <p class="estado__titulo">O acesso de fora precisa da mensalidade</p>
    <p class="estado__texto">Dentro de casa, tudo segue funcionando como sempre.</p>${ver}</div>` });
}

function apoioDaSecao(estado) {
  const { rede, pessoa, casa } = estado;
  if (rede === 'sem-internet') return 'Sem internet';
  if (rede === 'fora') return 'Vendo de longe';
  if (pessoa.papel === 'limites') return esc(saudacao(pessoa.nome, pessoa.papel));
  if (pessoa.papel === 'instalador') return 'Em instalação';
  return esc(casa.nome);
}

// ---------- C · A lista das cenas ----------

export function lista(ctx) {
  const { estado, resultado } = ctx;
  if (!estado) return inicio(ctx);
  if (estado.rede === 'fora' && !estado.mensalidade) return semMensalidade(estado, 'cenas');
  const papel = estado.pessoa.papel;
  const partes = [];
  if (resultado && !resultado.ok) partes.push(resultado.parcial ? emParte(resultado.motivo) : naoDeuCerto(resultado.motivo, true));
  if (estado.rede === 'sem-internet') {
    partes.push(`<div class="aviso"><span class="selo">Sem internet</span>
      <p class="aviso__texto">As cenas seguem funcionando. Só o mordomo espera a internet voltar.</p></div>`);
  }
  // A cena nova do mordomo que espera o sim: só a titular (C3)
  if (papel === 'titular' && estado.avisos.some(a => a.tipo === 'cena')) {
    partes.push(`<div class="aviso"><span class="selo">Do mordomo</span>
      <p class="aviso__texto">Uma cena nova espera o seu sim.</p><a class="link link--alvo" href="#/cenas/mordomo">Ver a cena</a></div>`);
  }

  if (papel === 'instalador' && !estado.cenas.length) {
    partes.push(`<div class="estado"><p class="estado__titulo">Nenhuma cena de entrega ainda</p>
      <p class="estado__texto">Monte as cenas que a casa vai ter no dia da entrega, ambiente por ambiente.</p>
      <a class="botao botao--principal" href="#/cenas/criar">Criar cena de entrega</a></div>`);
    return moldura({ nome: 'Cenas', apoio: apoioDaSecao(estado), secao: 'cenas', corpo: partes.join('') });
  }

  if (papel === 'limites') {
    // O morador com limites: as cenas do quarto dele primeiro, depois as dos outros ambientes liberados
    const quarto = estado.pessoa.quarto;
    const doQuarto = estado.cenas.filter(c => c.ambientes.includes(quarto));
    const outras = estado.cenas.filter(c => !c.ambientes.includes(quarto));
    partes.push(grupo('Do seu quarto', doQuarto, papel, 1));
    const porAmbiente = new Map();
    for (const c of outras) {
      const a = estado.ambientes.find(x => x.id === c.ambientes[0]);
      if (!a) continue;   // um ambiente que não veio na lista não vira grupo
      if (!porAmbiente.has(a)) porAmbiente.set(a, []);
      porAmbiente.get(a).push(c);
    }
    let n = 2;
    for (const [a, cs] of porAmbiente) partes.push(grupo(`${a.genero === 'f' ? 'Da' : 'Do'} ${a.nome.toLowerCase()}`, cs, papel, n++));
  } else {
    ORIGENS.forEach(([origem, titulo], i) => partes.push(grupo(titulo, estado.cenas.filter(c => c.origem === origem), papel, i + 1)));
    if (!estado.cenas.length) {
      partes.push(`<div class="estado"><p class="estado__titulo">Nenhuma cena ainda</p>
        <p class="estado__texto">Uma cena põe vários aparelhos como você quer, com 1 toque.</p></div>`);
    }
  }
  if (podeCriar(papel)) {
    partes.push(`<a class="botao" href="#/cenas/criar">${papel === 'instalador' ? 'Criar cena de entrega' : 'Criar cena'}</a>`);
  }
  return moldura({ nome: 'Cenas', apoio: apoioDaSecao(estado), secao: 'cenas', corpo: partes.join('') });
}

// ---------- C1 · A cena ----------

const comoFica = e => {
  if (e.tipo === 'cortina') return e.aberta ? 'Aberta' : 'Fechada';
  const plural = e.artigo && e.artigo.endsWith('s');
  if (e.tipo === 'tv') return e.ligado ? 'Ligados' : 'Desligados';
  const f = (palavra) => palavra + (plural ? 's' : '');
  if (!e.ligado) return f('Apagada');
  return e.brilho != null && e.brilho < 100 ? `${f('Acesa')} a ${num(`${e.brilho}%`)}` : f('Acesa');
};

const ORIGEM_NOME = { entrega: 'Da entrega', familia: 'Da família', mordomo: 'Do mordomo' };

function naoEsta(voltar = ['#/cenas', 'Cenas']) {
  return moldura({ nome: 'Cena', secao: 'cenas', voltar, corpo: `<div class="estado"><p class="estado__titulo">Essa cena não está aqui</p>
    <p class="estado__texto">Ela pode ter sido apagada ou não estar liberada para você.</p></div>` });
}

export function cena(ctx, id, passo) {
  const { estado, resultado } = ctx;
  if (!estado) return inicio(ctx);
  const c = estado.cenas.find(x => x.id === id);
  if (!c) return naoEsta();
  const papel = estado.pessoa.papel;
  const voltar = ['#/cenas', 'Cenas'];
  const apoio = papel === 'limites' ? esc(c.onde) : esc(estado.casa.nome);
  const falhou = resultado && !resultado.ok ? (resultado.parcial ? emParte(resultado.motivo) : naoDeuCerto(resultado.motivo, false)) : '';
  // Uma ação principal por tela: quando a cena ligou em parte, o principal é o "Tentar de novo"
  const principal = resultado && !resultado.ok && resultado.parcial ? '' : ' botao--principal';

  if (passo === 'mudar' && podeMudar(c, papel)) return criar(ctx, c);

  // A cena que tranca a porta ou arma o alarme pede o sim antes: 1 toque a mais (DEC-094)
  if (passo === 'porta' && pedePorta(c, papel)) {
    const partes = [c.porta.trancar ? 'tranca a porta da frente' : '', c.porta.armar ? 'arma o alarme' : ''].filter(Boolean).join(' e ');
    const agora = [c.porta.trancar ? 'trancar' : '', c.porta.armar ? 'armar' : ''].filter(Boolean);
    return moldura({ nome: c.nome, apoio, secao: 'cenas', voltar: [`#/cena/${c.id}`, c.nome], corpo: `${falhou}
      <p class="titulo">${esc(c.nome)} também ${partes}</p>
      <p class="texto-2">Ligar a cena e ${[c.porta.trancar ? 'trancar a porta' : '', c.porta.armar ? 'armar o alarme' : ''].filter(Boolean).join(' e ')} agora?</p>
      <button class="botao${principal} botao--largo" type="button" data-acao="cena" data-id="${esc(c.id)}" data-valor="com-porta" data-depois="#/cenas">Ligar, ${agora.join(' e ')}</button>
      <button class="botao botao--largo" type="button" data-acao="cena" data-id="${esc(c.id)}" data-valor="sem-porta" data-depois="#/cenas">Ligar sem ${agora.length > 1 ? 'trancar nem armar' : agora[0]}</button>` });
  }

  // Apagar: no fim, separado, com confirmação (regra 7 da árvore, DEC-151)
  if (passo === 'apagar' && podeMudar(c, papel)) {
    return moldura({ nome: c.nome, apoio, secao: 'cenas', voltar: [`#/cena/${c.id}`, c.nome], corpo: `${falhou}
      <p class="titulo">Apagar a cena ${esc(c.nome)}?</p>
      <p class="texto-2">Ela sai da lista e das favoritas de quem a tinha.</p>
      <button class="botao botao--perigo botao--largo" type="button" data-acao="apagar-cena" data-id="${esc(c.id)}">Apagar</button>
      <a class="botao botao--largo" href="#/cena/${esc(c.id)}">Agora não</a>` });
  }

  const partes = [falhou];
  partes.push(`<p class="texto-2">${papel === 'limites' ? esc(c.onde) : `${ORIGEM_NOME[c.origem]} · ${esc(c.onde)}`}</p>`);
  if (c.ligada) partes.push('<span class="selo selo--ok">Ligada</span>');
  partes.push(pedePorta(c, papel)
    ? `<a class="botao${principal} botao--largo" href="#/cena/${esc(c.id)}/porta">Ligar</a>`
    : `<button class="botao${principal} botao--largo" type="button" data-acao="cena" data-id="${esc(c.id)}">Ligar</button>`);
  const liga = c.estados.map(e => `<li class="lista__linha"><div class="lista__texto"><span class="lista__nome">${esc(e.nome)}</span>
    <span class="lista__detalhe">${comoFica(e)}</span></div></li>`);
  if (c.porta) {
    if (c.porta.trancar) liga.push('<li class="lista__linha"><div class="lista__texto"><span class="lista__nome">Porta da frente</span><span class="lista__detalhe">Trancada, com o seu sim</span></div></li>');
    if (c.porta.armar) liga.push('<li class="lista__linha"><div class="lista__texto"><span class="lista__nome">Alarme</span><span class="lista__detalhe">Armado, com o seu sim</span></div></li>');
  }
  partes.push(`<section class="grupo" aria-labelledby="g-liga"><h2 class="rotulo" id="g-liga">O que ela liga</h2><ul class="lista">${liga.join('')}</ul></section>`);

  if (c.origem === 'mordomo' && c.sozinha) {
    // Só a titular dá ou tira o sim; para os outros, a linha diz só se a cena roda sozinha (jornada 10)
    const sim = c.sozinha.sim;
    const botao = papel === 'titular'
      ? `<button class="botao" type="button" data-acao="sozinha" data-id="${esc(c.id)}" data-valor="${sim ? 'nao' : 'sim'}">${sim ? 'Tirar o sim' : 'Dar o sim'}</button>` : '';
    partes.push(`<section class="grupo" aria-labelledby="g-sozinha"><h2 class="rotulo" id="g-sozinha">Roda sozinha</h2>
      <p>${sim ? `<span class="selo selo--ok">Sim</span> ${esc(c.sozinha.dias)}, às ${num(c.sozinha.hora)}` : '<span class="selo">Não</span> só quando alguém liga'}</p>${botao}</section>`);
  } else {
    // "Nas suas favoritas": cada pessoa escolhe as suas, até 4 (DEC-150)
    const fav = estado.favoritasDaPessoa.includes(c.id);
    const mudar = podeMudar(c, papel) ? `<a class="botao" href="#/cena/${esc(c.id)}/mudar">Mudar a cena</a>` : '';
    partes.push(`<div class="grupo">${papel === 'instalador' ? '' : `<button class="interruptor" type="button" role="switch" aria-checked="${fav}" data-acao="favorita" data-id="${esc(c.id)}">
      <span class="interruptor__nome">Nas suas favoritas</span><span class="interruptor__trilho" aria-hidden="true"></span><span class="interruptor__estado" aria-hidden="true">${fav ? 'Sim' : 'Não'}</span></button>`}${mudar}</div>`);
  }
  if (podeMudar(c, papel)) partes.push(`<a class="botao botao--perigo" href="#/cena/${esc(c.id)}/apagar">Apagar a cena</a>`);
  return moldura({ nome: c.nome, apoio, secao: 'cenas', voltar, corpo: partes.join('') });
}

// ---------- C2 · Criar ou mudar uma cena ----------

const marcado = (x, e) => (x.tipo === 'cortina' ? !!(e ? e.aberta : x.aberta) : !!(e ? e.ligado : x.ligado));
const palavra = (x, sim) => (x.tipo === 'cortina' ? (sim ? 'Aberta' : 'Fechada') : x.tipo === 'tv' ? (sim ? 'Ligados' : 'Desligados') : x.tipo === 'clima' ? (sim ? 'Ligado' : 'Desligado') : (sim ? 'Acesa' : 'Apagada'));

// O aviso da cena de entrega guardada sem um aparelho (DEC-198): qual ficou de fora, por quê e o que fazer
function avisoDeFora(estado, c, ids) {
  const achados = ids.map(id => {
    for (const a of estado.ambientes) {
      const x = a.clima?.id === id ? { nome: 'Clima', artigo: 'o' } : a.aparelhos.find(y => y.id === id);
      if (x) return [`${x.artigo || 'o'} ${x.nome.toLowerCase()}`, `${a.genero === 'f' ? 'da' : 'do'} ${a.nome.toLowerCase()}`];
    }
    return ['um aparelho', ''];
  }).map(([oque, onde]) => [oque, `${oque} ${onde}`.trim()]);
  const um = achados.length === 1;
  const nomes = achados.map(x => x[1]);
  const lista = um ? nomes[0] : `${nomes.slice(0, -1).join(', ')} e ${nomes[nomes.length - 1]}`;
  const texto = um
    ? `A cena "${c.nome}" foi guardada sem ${lista}: ele não disse em que modo está. Ligue ${achados[0][0]} uma vez, confira se ele responde e salve a cena de novo.`
    : `A cena "${c.nome}" foi guardada sem ${lista}: eles não disseram em que modo estão. Ligue cada um uma vez, confira se eles respondem e salve a cena de novo.`;
  return `<div class="aviso aviso--alerta" role="alert"><span class="selo selo--alerta">Guardada sem ${achados.length} ${um ? 'aparelho' : 'aparelhos'}</span>
    <p class="aviso__texto" id="c2-fora">${esc(texto)}</p></div>`;
}

export function criar(ctx, c = null) {
  const { estado, resultado } = ctx;
  if (!estado) return inicio(ctx);
  const papel = estado.pessoa.papel;
  if (!podeCriar(papel)) return lista(ctx);
  const entrega = papel === 'instalador';
  const titulo = c ? 'Mudar a cena' : entrega ? 'Criar cena de entrega' : 'Criar cena';
  const erro = resultado && !resultado.ok;
  // O que ficou de fora da cena de entrega que acabou de ser guardada (DEC-198)
  const fora = c && ctx.foraDaCena?.cena === c.id ? ctx.foraDaCena.ids : [];
  const grupos = estado.ambientes.map(a => {
    // O clima do ambiente também entra na cena (ligado ou desligado), com o nome do dicionário
    const aps = [...a.aparelhos.filter(x => x.tipo !== 'clima'), ...(a.clima ? [{ ...a.clima, nome: 'Clima', tipo: 'clima' }] : [])];
    if (!aps.length) return '';
    return `<div class="grupo" role="group" aria-labelledby="c2-${esc(a.id)}"><p class="rotulo" id="c2-${esc(a.id)}">${esc(a.nome)}</p>${aps.map(x => {
      const e = c?.estados.find(y => y.id === x.id);
      const sim = marcado(x, e);
      const deFora = fora.includes(x.id);
      return `<button class="interruptor" type="button" role="switch" aria-checked="${sim}" data-acao="marcar" data-id="${esc(x.id)}" data-tipo="${esc(x.tipo)}" data-sim="${palavra(x, true)}" data-nao="${palavra(x, false)}"${deFora ? ' aria-describedby="c2-fora"' : ''}>
        <span class="interruptor__nome">${esc(x.nome)}</span><span class="interruptor__trilho" aria-hidden="true"></span><span class="interruptor__estado" aria-hidden="true">${palavra(x, sim)}${deFora ? ', fora da cena' : ''}</span></button>`;
    }).join('')}</div>`;
  }).join('');
  // "Porta e alarme": só a titular e o morador adulto; a cena de entrega não tranca nem arma (DEC-094)
  const porta = entrega ? '' : `<div class="grupo" role="group" aria-labelledby="c2-porta"><p class="rotulo" id="c2-porta">Porta e alarme</p>
    ${[['trancar', 'Trancar a porta da frente'], ['armar', 'Armar o alarme']].map(([k, n]) => {
      const sim = !!c?.porta?.[k];
      return `<button class="interruptor" type="button" role="switch" aria-checked="${sim}" data-acao="marcar" data-porta="${k}" data-sim="Sim" data-nao="Não">
        <span class="interruptor__nome">${n}</span><span class="interruptor__trilho" aria-hidden="true"></span><span class="interruptor__estado" aria-hidden="true">${sim ? 'Sim' : 'Não'}</span></button>`;
    }).join('')}<p class="texto-3">Ao ligar a cena, essa parte pede o seu sim.</p></div>`;
  const voltar = c ? [`#/cena/${c.id}`, c.nome] : ['#/cenas', 'Cenas'];
  return moldura({ nome: titulo, apoio: entrega ? 'Em instalação' : esc(estado.casa.nome), secao: 'cenas', voltar, corpo: `
    ${fora.length ? avisoDeFora(estado, c, fora) : ''}<form class="grupo" data-acao="salvar-cena" data-id="${esc(c?.id || '')}" novalidate>
      <label class="campo${erro ? ' campo--erro' : ''}"><span class="rotulo">Nome da cena</span>
        <input class="campo__entrada" name="nome" type="text" value="${esc(c?.nome || '')}" maxlength="40" autocomplete="off" aria-describedby="c2-ajuda"${erro ? ' aria-invalid="true"' : ''}>
        <span class="campo__ajuda" id="c2-ajuda">${erro ? esc(resultado.motivo) : entrega ? 'Fica na casa desde a entrega.' : 'É o nome que aparece na lista.'}</span></label>
      ${grupos}${porta}
      <button class="botao botao--principal botao--largo" type="submit">${fora.length ? 'Salvar de novo' : 'Salvar'}</button>
    </form>` });
}

// ---------- C3 · As cenas que o mordomo criou (só a titular) ----------

export function doMordomo(ctx) {
  const { estado, resultado } = ctx;
  if (!estado) return inicio(ctx);
  if (estado.pessoa.papel !== 'titular') return lista(ctx);
  const voltar = ['#/cenas', 'Cenas'];
  const a = estado.avisos.find(x => x.tipo === 'cena');
  if (!a) {
    return moldura({ nome: 'Do mordomo', apoio: esc(estado.casa.nome), secao: 'cenas', voltar, corpo: `<div class="estado">
      <p class="estado__titulo">Nenhuma cena esperando o seu sim</p>
      <p class="estado__texto">Quando o mordomo notar uma rotina, ele monta a cena e avisa no início. No máximo uma por semana.</p></div>` });
  }
  // Sem o "Tentar de novo": o "Dar o sim" é o mesmo comando e continua a ação principal da tela
  const falhou = resultado && !resultado.ok ? naoDeuCerto(resultado.motivo, false) : '';
  const porque = esc(a.porque).replace(/(\d+%)/g, '<span class="numero">$1</span>');
  return moldura({ nome: 'Do mordomo', apoio: esc(estado.casa.nome), secao: 'cenas', voltar, corpo: `${falhou}
    <p class="texto-2">O mordomo notou que, ${porque}. A cena já está pronta para usar e só roda sozinha com o seu sim.</p>
    <section class="grupo" aria-labelledby="g-c3"><h2 class="rotulo" id="g-c3">${esc(a.cena)} · ${esc(a.onde)}</h2>
      <ul class="lista">${a.estados.map(([n, d]) => `<li class="lista__linha"><div class="lista__texto"><span class="lista__nome">${esc(n)}</span><span class="lista__detalhe">${esc(d).replace(/(\d+%)/g, '<span class="numero">$1</span>')}</span></div></li>`).join('')}</ul>
      <p class="texto-2">Rodaria sozinha ${esc(a.rodaria.dias)}, às ${num(a.rodaria.hora)}.</p></section>
    <button class="botao botao--principal botao--largo" type="button" data-acao="aviso" data-id="${esc(a.id)}" data-valor="sim" data-depois="#/cenas">Dar o sim</button>
    <button class="botao botao--largo" type="button" data-acao="aviso" data-id="${esc(a.id)}" data-valor="nao" data-depois="#/cenas">Não quero</button>` });
}
