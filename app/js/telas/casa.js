// A seção Casa do App AVX, em código: o início (I), o aviso que pede ação (AV), "A casa agiu" (H), o ambiente (A1) e
// o aparelho (A2), com os estados aprovados na prancheta da Casa (DEC-149, a variante A; o commit c79d374 do
// avxautomacao) e o lembrete do mês (DEC-168). O fluxo é o da árvore (docs/fluxo/arvore.md): o que cada tela mostra, a
// ação principal e os toques. Cada função recebe o contexto (o estado da Central e o resultado do último comando) e
// devolve a tela inteira.

import { esc, num, graus, porcento, hora, saudacao, conta } from '../texto.js';
import { moldura, naoDeuCerto } from './moldura.js';

// ---------- As palavras do estado ----------

const daDo = g => (g === 'f' ? 'da' : 'do');
// "A cortina", "Os pendentes", "A TV e som": o artigo vem da Central; a sigla fica como está
const minuscula = t => (t[1] && t[1] === t[1].toUpperCase() && t[1] !== t[1].toLowerCase() ? t : t[0].toLowerCase() + t.slice(1));
const comArtigo = ap => (ap.artigo ? `${ap.artigo[0].toUpperCase()}${ap.artigo.slice(1)} ${minuscula(ap.nome)}` : ap.nome);

function estadoDoAparelho(ap) {
  if (!ap.responde) return 'Sem resposta';
  if (ap.tipo === 'luz') return ap.ligado ? 'Acesa' : 'Apagada';
  if (ap.tipo === 'cortina') return ap.aberta ? 'Aberta' : 'Fechada';
  if (ap.tipo === 'tv') return ap.ligado ? 'Ligados' : 'Desligados';
  return ap.ligado ? 'Ligado' : 'Desligado';
}

// A frase de um ambiente na lista do início: "2 luzes acesas · 23,5 °C", "Cortina fechada", "Apagado"
function resumoDoAmbiente(a) {
  const luzes = a.aparelhos.filter(x => x.tipo === 'luz');
  const acesas = luzes.filter(x => x.ligado).length;
  const fechada = a.aparelhos.find(x => x.tipo === 'cortina' && !x.aberta);
  const partes = [];
  if (acesas) partes.push(acesas === 1 ? 'Luz acesa' : conta(acesas, 'luz acesa', 'luzes acesas'));
  else if (fechada) partes.push('Cortina fechada');
  else if (a.aparelhos.length) partes.push(a.genero === 'f' ? 'Apagada' : 'Apagado');
  else partes.push('Sem aparelhos');
  if (a.clima?.ligado) partes.push(num(graus(a.clima.temperatura)));
  return partes.map((p, i) => (i ? p : esc(p))).join(' · ');
}

const diaEmBrasilia = d => new Date(d).toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' });

function quando(iso, desde = false) {
  const t = new Date(iso); const agora = new Date();
  const min = Math.round((agora - t) / 60000);
  if (min < 2) return 'Agora';
  if (min < 60) return `Há ${num(min)} minutos`;
  const dia = diaEmBrasilia;
  const ontem = new Date(agora); ontem.setDate(agora.getDate() - 1);
  if (desde) return `Desde ${num(t.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', timeZone: 'America/Sao_Paulo' }))}`;
  if (dia(t) === dia(agora)) return `Hoje, ${num(hora(iso))}`;
  if (dia(t) === dia(ontem)) return `Ontem, ${num(hora(iso))}`;
  return num(dia(t));
}

const cenaBotao = c => `<button class="cena" type="button" aria-pressed="${c.ligada}" data-acao="cena" data-id="${esc(c.id)}">
  <span class="cena__nome">${esc(c.nome)}</span><span class="cena__detalhe">${esc(c.onde)}</span><span class="selo selo--ok cena__estado">Ligada</span></button>`;

// ---------- O aviso, no início: um por vez, o mais urgente primeiro (regra 6 da árvore) ----------

function avisoNoInicio(a, papel) {
  if (a.tipo === 'seguranca') {
    const fim = papel === 'limites' ? ' Procure um adulto.' : '';
    // Ver o que disparou: 1 toque, do aviso do início aos sensores de segurança (S4)
    const ver = papel === 'limites' ? '' : '<a class="botao" href="#/sensores">Ver o que disparou</a>';
    return `<div class="aviso aviso--alerta" role="alert"><span class="selo selo--alerta">Atenção</span>
      <p class="aviso__texto">${esc(a.sensor)} disparou às ${num(hora(a.quando))}.${fim}</p>${ver}</div>`;
  }
  if (a.tipo === 'casa-vazia') {
    const oque = a.porta ? `a ${esc(a.porta.nome.toLowerCase())} está destrancada` : 'o alarme está desarmado';
    const acao = a.porta ? ['trancar', 'Trancar'] : ['armar', 'Armar'];
    return `<div class="aviso aviso--alerta"><span class="selo selo--alerta">Pede ação</span>
      <p class="aviso__texto">Ninguém em casa, e ${oque}.</p>
      <a class="botao" href="#/aviso/${esc(a.id)}/${acao[0]}">${acao[1]}</a></div>`;
  }
  if (a.tipo === 'cena') {
    return `<div class="aviso aviso--alerta"><span class="selo selo--alerta">Pede ação</span>
      <p class="aviso__texto">O mordomo criou a cena <strong>${esc(a.cena)}</strong> e espera o seu sim.</p>
      <a class="botao" href="#/aviso/${esc(a.id)}">Ver a cena</a></div>`;
  }
  if (a.tipo === 'regra') {
    return `<div class="aviso aviso--alerta"><span class="selo selo--alerta">Parada</span>
      <p class="aviso__texto">A regra ${esc(a.regra)} parou: ela precisa da mensalidade.</p>
      <a class="botao" href="#/aviso/${esc(a.id)}">Ver a regra</a></div>`;
  }
  return `<div class="aviso"><span class="selo">Lembrete</span>
    <p class="aviso__texto">Hora do teste do mês: a sirene e os sensores de segurança.</p>
    <a class="botao" href="#/aviso/${esc(a.id)}">Ver o lembrete</a></div>`;
}

// ---------- I · O início ----------

export function inicio({ estado, erro, ultimo }) {
  if (erro?.por === 'fora') {
    // A recusa de fora (o morador com limites): a entrada continua valendo dentro de casa (DEC-032, DEC-201)
    return moldura({ nome: ultimo ? ultimo.casa.nome : 'App AVX', apoio: 'Fora de casa', corpo: `<div class="estado">
      <p class="estado__titulo">${esc(erro.message)}</p>
      <p class="estado__texto">Dentro de casa, tudo segue funcionando como sempre.</p>
      <button class="botao botao--principal" type="button" data-acao="tentar">Tentar de novo</button></div>` });
  }
  if (erro || !estado) {
    // O topo guarda a casa e a pessoa da última vez que a Central respondeu, só na memória
    return moldura({ nome: ultimo ? ultimo.casa.nome : 'App AVX', apoio: ultimo ? esc(saudacao(ultimo.pessoa.nome, ultimo.pessoa.papel)) : '', corpo: `<div class="estado">
      <p class="estado__titulo">A Central não respondeu</p>
      <p class="estado__texto">A casa continua funcionando pelos interruptores e pelos keypads. Tente de novo em instantes.</p>
      <button class="botao botao--principal" type="button" data-acao="tentar">Tentar de novo</button></div>` });
  }
  const { casa, pessoa, rede, mensalidade } = estado;
  const ola = saudacao(pessoa.nome, pessoa.papel);

  if (rede === 'fora' && !mensalidade) {
    const ver = pessoa.papel === 'titular' ? '<a class="botao botao--principal" href="#/ajustes/mensalidade">Ver a mensalidade</a>' : '';
    return moldura({ nome: casa.nome, apoio: 'Fora de casa', corpo: `<div class="estado">
      <p class="estado__titulo">O acesso de fora precisa da mensalidade</p>
      <p class="estado__texto">Dentro de casa, tudo segue funcionando como sempre.</p>${ver}</div>` });
  }

  const apoio = rede === 'sem-internet' ? 'Sem internet' : rede === 'fora' ? 'Vendo de longe' : esc(ola);
  const partes = [];
  if (rede === 'sem-internet') {
    partes.push(`<div class="aviso"><span class="selo">Sem internet</span>
      <p class="aviso__texto">A casa segue funcionando. Só o mordomo e o acesso de fora esperam a internet voltar.</p></div>`);
  }
  if (estado.avisos.length) partes.push(avisoNoInicio(estado.avisos[0], pessoa.papel));
  if (estado.silencio.length) {
    partes.push(`<p class="texto-2"><a class="link link--alvo" href="#/silencio"><span>${esc(conta(estado.silencio.length, 'aviso chegou', 'avisos chegaram'))} no horário de silêncio</span></a></p>`);
  }

  // As favoritas: até 4, de cada pessoa; sem elas, as cenas de entrega mais usadas da casa (DEC-067)
  if (estado.favoritas.length) {
    const daCasa = estado.favoritasDaCasa;
    partes.push(`<section class="grupo" aria-labelledby="g-favoritas">
      <h2 class="rotulo" id="g-favoritas">${daCasa ? 'Mais usadas da casa' : 'Favoritas'}</h2>
      ${daCasa ? '<p class="texto-3">Até você escolher as suas favoritas.</p>' : ''}
      <div class="favoritas">${estado.favoritas.slice(0, 4).map(cenaBotao).join('')}</div>
      ${daCasa && pessoa.papel !== 'instalador' ? '<a class="link link--alvo" href="#/cenas">Escolher as favoritas</a>' : ''}
    </section>`);
  }

  partes.push(`<section class="grupo" aria-labelledby="g-ambientes">
    <h2 class="rotulo" id="g-ambientes">Ambientes</h2>
    <ul class="lista">${estado.ambientes.map(a => `<li class="lista__linha">
      <div class="lista__texto"><span class="lista__nome">${esc(a.nome)}</span><span class="lista__detalhe">${resumoDoAmbiente(a)}</span></div>
      <a class="botao" href="#/ambiente/${esc(a.id)}" aria-label="Abrir ${esc(a.nome)}">Abrir</a></li>`).join('')}</ul>
  </section>`);

  // "A casa agiu": só a titular e o morador adulto (DEC-034, DEC-044)
  if (pessoa.papel === 'titular' || pessoa.papel === 'morador') {
    const hoje = estado.agiu.filter(x => diaEmBrasilia(x.quando) === diaEmBrasilia(new Date())).length;
    if (hoje) partes.push(`<a class="link link--alvo" href="#/agiu"><span>A casa agiu: ${num(hoje)} hoje</span></a>`);
    else if (!estado.avisos.length) partes.push('<p class="texto-3">Nenhum aviso. Nada que a casa fez hoje.</p>');
  }
  return moldura({ nome: casa.nome, apoio, corpo: partes.join('') });
}

// ---------- Os avisos que chegaram no horário de silêncio (DEC-083) ----------

export function silencio({ estado }) {
  if (!estado) return inicio({ estado });
  const itens = estado.silencio.map(s => `<li class="lista__linha">
    <div class="lista__texto"><span class="lista__nome">${esc(s.texto)}</span><span class="lista__detalhe">${quando(s.quando)}</span></div>
    ${s.abre && s.abre.startsWith('#/') ? `<a class="botao" href="${esc(s.abre)}">Ver</a>` : ''}</li>`).join('');
  const corpo = itens ? `<ul class="lista">${itens}</ul>` : `<div class="estado"><p class="estado__titulo">Nada chegou no silêncio</p>
    <p class="estado__texto">Os avisos que chegam entre o fim e o começo do horário de silêncio esperam aqui.</p></div>`;
  return moldura({ nome: 'No horário de silêncio', apoio: 'Esperando você', voltar: ['#/', 'Casa'], corpo });
}

// ---------- AV · O aviso que pede ação ----------

export function aviso({ estado, resultado }, id, passo) {
  if (!estado) return inicio({ estado });
  const a = estado.avisos.find(x => x.id === id);
  if (!a) {
    return moldura({ nome: 'Aviso', voltar: ['#/', 'Casa'], corpo: `<div class="estado">
      <p class="estado__titulo">Esse aviso já foi resolvido</p>
      <p class="estado__texto">A casa está como você deixou.</p></div>` });
  }
  const falhou = resultado && !resultado.ok ? naoDeuCerto(resultado.motivo, true) : '';

  if (a.tipo === 'casa-vazia' && (passo === 'trancar' || passo === 'armar')) {
    const trancar = passo === 'trancar';
    return moldura({ nome: 'Aviso', apoio: quando(a.quando), corpo: `${falhou}
      <p class="titulo">${trancar ? `Trancar a ${esc(a.porta?.nome.toLowerCase() || 'porta')}?` : 'Armar o alarme?'}</p>
      ${trancar ? '<p class="texto-2">Quem estiver chegando vai precisar da senha ou da biometria.</p>' : ''}
      <button class="botao botao--principal botao--largo" type="button" data-acao="aviso" data-id="${esc(a.id)}" data-valor="${passo}">${trancar ? 'Trancar' : 'Armar'}</button>
      <a class="botao botao--largo" href="#/">Agora não</a>` });
  }

  const voltar = ['#/', 'Casa'];
  if (a.tipo === 'seguranca') {
    return moldura({ nome: 'Aviso', apoio: quando(a.quando), voltar, corpo: `
      <span class="selo selo--alerta">Atenção</span>
      <p class="titulo">${esc(a.titulo)}</p>
      <p class="texto-2">O sensor disparou às ${num(hora(a.quando))}.${a.sirene ? ' A sirene está tocando.' : ''}</p>
      <a class="botao botao--principal botao--largo" href="#/sensores">Ver o que disparou</a>` });
  }
  if (a.tipo === 'casa-vazia') {
    const linhas = [];
    if (a.porta) linhas.push(`<li class="lista__linha"><div class="lista__texto"><span class="lista__nome">${esc(a.porta.nome)}</span>
      <span class="lista__detalhe">Destrancada desde ${num(hora(a.porta.desde))}</span></div><span class="selo selo--alerta">Destrancada</span></li>`);
    if (a.alarme) linhas.push(`<li class="lista__linha"><div class="lista__texto"><span class="lista__nome">Alarme</span>
      <span class="lista__detalhe">${esc(a.alarme.pedido)}</span></div><span class="selo">Desarmado</span></li>`);
    const botoes = [];
    if (a.porta) botoes.push(`<a class="botao botao--principal botao--largo" href="#/aviso/${esc(a.id)}/trancar">Trancar a porta</a>`);
    if (a.alarme) botoes.push(`<a class="botao${a.porta ? '' : ' botao--principal'} botao--largo" href="#/aviso/${esc(a.id)}/armar">Armar o alarme</a>`);
    return moldura({ nome: 'Aviso', apoio: quando(a.quando), voltar, corpo: `${falhou}
      <span class="selo selo--alerta">Pede ação</span>
      <p class="titulo">Ninguém em casa</p>
      <ul class="lista">${linhas.join('')}</ul>${botoes.join('')}` });
  }
  if (a.tipo === 'cena') {
    return moldura({ nome: 'Aviso', apoio: quando(a.quando), voltar, corpo: `${falhou}
      <span class="selo">Para a titular</span>
      <p class="titulo">Cena nova: ${esc(a.cena)}</p>
      <p class="texto-2">O mordomo notou que, ${esc(a.porque)}. Ele montou a cena; ela já está pronta para usar e só roda sozinha com o seu sim.</p>
      <ul class="lista">${a.estados.map(([n, d]) => `<li class="lista__linha"><div class="lista__texto"><span class="lista__nome">${esc(n)}</span><span class="lista__detalhe">${esc(d)}</span></div></li>`).join('')}</ul>
      <button class="botao botao--principal botao--largo" type="button" data-acao="aviso" data-id="${esc(a.id)}" data-valor="sim">Dar o sim</button>
      <button class="botao botao--largo" type="button" data-acao="aviso" data-id="${esc(a.id)}" data-valor="nao">Não quero</button>` });
  }
  if (a.tipo === 'regra') {
    return moldura({ nome: 'Aviso', apoio: quando(a.quando, true), voltar, corpo: `
      <span class="selo selo--alerta">Parada</span>
      <p class="titulo">A regra ${esc(a.regra)} parou</p>
      <p class="texto-2">Ela usa a localização do celular, que precisa da mensalidade. As outras regras e cenas seguem funcionando.</p>
      <a class="botao botao--principal botao--largo" href="#/ajustes/mensalidade">Assinar</a>` });
  }
  // O lembrete do mês (DEC-168): fica até a titular abrir os sensores ou dispensar
  return moldura({ nome: 'Aviso', apoio: quando(a.quando), voltar, corpo: `${falhou}
    <span class="selo">Para a titular</span>
    <p class="titulo">Hora de testar a sirene e os sensores</p>
    <p class="texto-2">Uma vez por mês, teste a sirene e os sensores de segurança aqui em casa. O App AVX não toca a sirene sozinho.</p>
    <button class="botao botao--principal botao--largo" type="button" data-acao="aviso" data-id="${esc(a.id)}" data-valor="ver" data-depois="#/sensores">Ver os sensores</button>
    <button class="botao botao--largo" type="button" data-acao="aviso" data-id="${esc(a.id)}" data-valor="dispensar">Dispensar</button>
    <p class="texto-3">O lembrete se desliga em Ajustes › Avisos.</p>` });
}

// ---------- H · A casa agiu ----------

export function agiu({ estado, resultado }) {
  if (!estado) return inicio({ estado });
  const voltar = ['#/', 'Casa'];
  if (estado.pessoa.papel === 'limites' || estado.pessoa.papel === 'instalador') return inicio({ estado });
  const falhou = resultado && !resultado.ok ? naoDeuCerto(resultado.motivo, true) : '';
  if (!estado.agiu.length) {
    return moldura({ nome: 'A casa agiu', apoio: 'Hoje', voltar, corpo: `<div class="estado">
      <p class="estado__titulo">Nada por enquanto</p>
      <p class="estado__texto">Quando o mordomo ou uma regra mexer na casa, aparece aqui, com a hora e o porquê.</p></div>` });
  }
  const linhas = estado.agiu.map(x => `<li class="lista__linha">
    <div class="lista__texto"><span class="lista__nome">${esc(x.oque)}</span>
      <span class="lista__detalhe">${num(hora(x.quando))} · ${esc(x.porque)} (${x.quem === 'mordomo' ? 'o mordomo' : 'uma regra'})</span></div>
    ${x.desfeito ? '<span class="selo">Desfeito</span>' : `<button class="botao" type="button" data-acao="desfazer" data-id="${esc(x.id)}">Desfazer</button>`}</li>`).join('');
  return moldura({ nome: 'A casa agiu', apoio: 'Hoje', voltar, corpo: `${falhou}<ul class="lista">${linhas}</ul>` });
}

// ---------- A1 · O ambiente ----------

function acharAmbiente(estado, id) { return estado.ambientes.find(a => a.id === id); }

export function ambiente({ estado, resultado }, id) {
  if (!estado) return inicio({ estado });
  const a = acharAmbiente(estado, id);
  const voltar = ['#/', 'Casa'];
  if (!a) return moldura({ nome: 'Ambiente', voltar, corpo: `<div class="estado"><p class="estado__titulo">Esse ambiente não está aqui</p>
    <p class="estado__texto">Ele pode ter mudado de nome ou não estar liberado para você.</p></div>` });
  const falhou = resultado && !resultado.ok ? naoDeuCerto(resultado.motivo, false) : '';
  if (!a.aparelhos.length && !a.clima) {
    return moldura({ nome: a.nome, apoio: 'Ambiente', voltar, corpo: `<div class="estado">
      <p class="estado__titulo">Nenhum aparelho aqui</p>
      <p class="estado__texto">A equipe da AVX põe os aparelhos no lugar a pedido da titular.</p></div>` });
  }
  const partes = [falhou];
  if (a.clima) {
    partes.push(`<section class="grupo" aria-labelledby="g-clima"><h2 class="rotulo" id="g-clima">Clima</h2>
      <div class="passo">
        <button class="botao" type="button" aria-label="Descer 1 grau" data-acao="passo" data-id="${esc(a.clima.id)}" data-campo="temperatura" data-valor="-1">−</button>
        <span class="passo__valor" aria-live="polite">${graus(a.clima.temperatura)}</span>
        <button class="botao" type="button" aria-label="Subir 1 grau" data-acao="passo" data-id="${esc(a.clima.id)}" data-campo="temperatura" data-valor="1">+</button>
        <span class="selo${a.clima.ligado ? ' selo--ok' : ''}">${a.clima.ligado ? 'Ligado' : 'Desligado'}</span>
      </div></section>`);
  }
  partes.push(`<p class="texto-2">${a.presenca ? 'Alguém no ambiente' : 'Ninguém no ambiente'}</p>`);
  const luzes = a.aparelhos.filter(x => x.tipo === 'luz');
  const outros = a.aparelhos.filter(x => x.tipo !== 'luz');
  const interruptor = x => `<div class="aparelho">
    <button class="interruptor" type="button" role="switch" aria-checked="${!!x.ligado}" data-acao="ligar" data-id="${esc(x.id)}"${x.responde ? '' : ' disabled'}>
      <span class="interruptor__nome">${esc(x.nome)}</span><span class="interruptor__trilho" aria-hidden="true"></span><span class="interruptor__estado" aria-hidden="true">${estadoDoAparelho(x)}</span></button>
    <a class="link link--alvo" href="#/aparelho/${esc(x.id)}" aria-label="Ajustar ${esc(x.nome)}">Ajustar</a></div>`;
  const linha = x => {
    const acao = x.tipo === 'cortina' && x.responde
      ? `<button class="botao" type="button" data-acao="cortina" data-id="${esc(x.id)}" data-valor="${x.aberta ? 'fechar' : 'abrir'}">${x.aberta ? 'Fechar' : 'Abrir'}</button>`
      : `<a class="botao" href="#/aparelho/${esc(x.id)}" aria-label="Abrir ${esc(x.nome)}">Abrir</a>`;
    return `<li class="lista__linha"><div class="lista__texto"><span class="lista__nome">${esc(x.nome)}</span>
      <span class="lista__detalhe">${x.responde ? estadoDoAparelho(x) : '<span class="selo selo--alerta">Sem resposta</span>'}</span></div>${acao}</li>`;
  };
  partes.push(`<section class="grupo" aria-labelledby="g-aparelhos"><h2 class="rotulo" id="g-aparelhos">Aparelhos</h2>
    ${luzes.map(interruptor).join('')}
    ${outros.length ? `<ul class="lista">${outros.map(linha).join('')}</ul>` : ''}</section>`);
  const cenas = a.cenas.map(cid => estado.cenas.find(c => c.id === cid)).filter(Boolean);
  if (cenas.length) {
    partes.push(`<section class="grupo" aria-labelledby="g-cenas"><h2 class="rotulo" id="g-cenas">Cenas ${daDo(a.genero)} ${esc(a.nome)}</h2>
      <div class="fileira">${cenas.map(c => `<button class="botao" type="button" aria-pressed="${c.ligada}" data-acao="cena" data-id="${esc(c.id)}">${esc(c.nome)}</button>`).join('')}</div></section>`);
  }
  return moldura({ nome: a.nome, apoio: 'Ambiente', voltar, corpo: partes.join('') });
}

// ---------- A2 · O aparelho ----------

function acharAparelho(estado, id) {
  for (const a of estado.ambientes) {
    if (a.clima?.id === id) return [{ ...a.clima, nome: 'Clima', tipo: 'clima', responde: true }, a];
    const x = a.aparelhos.find(y => y.id === id);
    if (x) return [x, a];
  }
  return [null, null];
}

export function aparelho({ estado, resultado }, id, passo) {
  if (!estado) return inicio({ estado });
  const [x, a] = acharAparelho(estado, id);
  if (!x) return moldura({ nome: 'Aparelho', voltar: ['#/', 'Casa'], corpo: `<div class="estado"><p class="estado__titulo">Esse aparelho não está aqui</p>
    <p class="estado__texto">Ele pode ter mudado de lugar ou não estar liberado para você.</p></div>` });
  const voltar = [`#/ambiente/${a.id}`, a.nome];
  const titular = estado.pessoa.papel === 'titular';

  // Renomear: só a titular (DEC-048)
  if (passo === 'nome' && titular) {
    const erro = resultado && !resultado.ok;
    return moldura({ nome: x.nome, apoio: esc(a.nome), voltar: [`#/aparelho/${x.id}`, x.nome], corpo: `
      <form class="grupo" data-acao="renomear" data-id="${esc(x.id)}">
        <label class="campo${erro ? ' campo--erro' : ''}"><span class="rotulo">Nome</span>
          <input class="campo__entrada" name="nome" type="text" value="${esc(x.nome)}" maxlength="40" autocomplete="off" required>
          ${erro ? `<span class="campo__ajuda">${esc(resultado.motivo)}</span>` : ''}</label>
        <button class="botao botao--principal botao--largo" type="submit">Salvar</button>
        <a class="botao botao--largo" href="#/aparelho/${esc(x.id)}">Agora não</a>
      </form>` });
  }

  if (!x.responde) {
    return moldura({ nome: x.nome, apoio: esc(a.nome), voltar, corpo: `
      <span class="selo selo--alerta">Sem resposta</span>
      <p class="texto-2">${esc(comArtigo(x))} não respondeu desde as ${num(hora(x.desde))}. Pode estar sem energia. Se continuar, fale com a AVX.</p>
      <button class="botao botao--principal botao--largo" type="button" data-acao="tentar">Tentar de novo</button>` });
  }

  const falhou = resultado && !resultado.ok ? naoDeuCerto(resultado.motivo, false) : '';
  const partes = [falhou];
  if (x.tipo === 'cortina') {
    partes.push(`<p class="titulo">${x.aberta ? 'Aberta' : 'Fechada'}</p>
      <button class="botao botao--largo" type="button" data-acao="cortina" data-id="${esc(x.id)}" data-valor="${x.aberta ? 'fechar' : 'abrir'}">${x.aberta ? 'Fechar' : 'Abrir'}</button>`);
  } else {
    partes.push(`<button class="interruptor" type="button" role="switch" aria-checked="${!!x.ligado}" data-acao="ligar" data-id="${esc(x.id)}">
      <span class="interruptor__nome">${esc(x.nome)}</span><span class="interruptor__trilho" aria-hidden="true"></span><span class="interruptor__estado" aria-hidden="true">${estadoDoAparelho(x)}</span></button>`);
  }
  if (x.tipo === 'luz' && x.brilho != null) {
    partes.push(`<section class="grupo" aria-labelledby="g-brilho"><h2 class="rotulo" id="g-brilho">Brilho</h2><div class="passo">
      <button class="botao" type="button" aria-label="Menos brilho" data-acao="passo" data-id="${esc(x.id)}" data-campo="brilho" data-valor="-10">−</button>
      <span class="passo__valor" aria-live="polite">${porcento(x.brilho)}</span>
      <button class="botao" type="button" aria-label="Mais brilho" data-acao="passo" data-id="${esc(x.id)}" data-campo="brilho" data-valor="10">+</button></div></section>`);
  }
  if (x.tipo === 'clima') {
    partes.push(`<section class="grupo" aria-labelledby="g-temp"><h2 class="rotulo" id="g-temp">Temperatura</h2><div class="passo">
      <button class="botao" type="button" aria-label="Descer 1 grau" data-acao="passo" data-id="${esc(x.id)}" data-campo="temperatura" data-valor="-1">−</button>
      <span class="passo__valor" aria-live="polite">${graus(x.temperatura)}</span>
      <button class="botao" type="button" aria-label="Subir 1 grau" data-acao="passo" data-id="${esc(x.id)}" data-campo="temperatura" data-valor="1">+</button></div></section>`);
  }
  if (x.tipo !== 'clima') {
    partes.push(`<section class="grupo" aria-labelledby="g-nome"><h2 class="rotulo" id="g-nome">Nome</h2>
      <div class="fileira"><span>${esc(x.nome)}</span>${titular ? `<a class="link link--alvo" href="#/aparelho/${esc(x.id)}/nome">Renomear</a>` : ''}</div></section>`);
  }
  return moldura({ nome: x.nome, apoio: esc(a.nome), voltar, corpo: partes.join('') });
}
