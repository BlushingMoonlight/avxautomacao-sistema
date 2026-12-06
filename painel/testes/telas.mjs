// Testa as telas do painel técnico no Chromium, com a frota simulada: roda em todo PR que mexe em painel/ (Action
// "Conferir o painel") e na máquina de quem mexe no painel.
//   node painel/testes/telas.mjs                    (precisa do Playwright: npm install --no-save playwright)
//   node painel/testes/telas.mjs --capturas=pasta   (também tira as fotos, em 390, 820 e 1280 px, claro e escuro)
// O que confere:
//   - cada tela, em cada papel e estado, em 390, 820 e 1280 px, no claro (o do painel) e no escuro: sem erro no
//     console, nada rolando para o lado, nenhum texto cortado, alvos de 44 px, letra de 12 px no mínimo, um título e no
//     máximo uma ação principal;
//   - o que cada papel encontra (DEC-160): o suporte só Início e Centrais, sem o voltar à versão;
//   - nada da vida da casa: nenhum nome de morador, endereço nem e-mail na tela, só os códigos das Centrais;
//   - os toques do frota.md: ver uma Central a 2, entrar para consertar a 3, e o achar pelo código.
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http'; import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); } catch { console.log('Falta o Playwright (npm install --no-save playwright).'); process.exit(1); }

const raiz = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const arg = n => (process.argv.find(a => a.startsWith(`--${n}=`)) || '').split('=')[1];
const capturas = arg('capturas') ? path.resolve(arg('capturas')) : null;
if (capturas) fs.mkdirSync(capturas, { recursive: true });

const TIPOS = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2' };
const servidor = http.createServer((q, r) => {
  let f = path.join(raiz, decodeURIComponent(q.url.split('?')[0]));
  if (f.endsWith(path.sep)) f = path.join(f, 'index.html');
  if (!f.startsWith(raiz) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': TIPOS[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(r);
}).listen(0, '127.0.0.1');
await new Promise(ok => servidor.on('listening', ok));
const BASE = `http://127.0.0.1:${servidor.address().port}/`;

const browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
let falhas = 0;
const falha = m => { falhas++; console.log('✗ ' + m); };
const ok = m => console.log('✓ ' + m);

async function abrir(q = '', rota = '#/', { largura = 1280, tema = 'claro' } = {}) {
  const p = await browser.newPage({ viewport: { width: largura, height: 900 } });
  p.erros = [];
  p.on('pageerror', e => p.erros.push(e.message));
  p.on('console', m => { if (m.type() === 'error') p.erros.push(m.text()); });
  await p.goto(`${BASE}?${q}${rota}`);
  await p.waitForSelector('#painel h1');
  if (tema === 'escuro') await p.evaluate(() => document.documentElement.setAttribute('data-tema', 'escuro'));
  return p;
}
const textos = p => p.evaluate(() => document.getElementById('painel').innerText);
// O título depois de um toque: espera a tela nova (a troca de endereço é assíncrona)
const h1 = async (p, esperado) => {
  if (esperado) await p.waitForFunction(t => document.querySelector('#painel h1')?.textContent.trim() === t, esperado, { timeout: 2000 }).catch(() => {});
  return p.evaluate(() => document.querySelector('#painel h1').textContent.trim());
};

// A mesma régua do App AVX e do verificar_design.mjs do avxautomacao
const CONFERIR = () => {
  const r = [];
  const vw = document.documentElement.clientWidth;
  if (document.documentElement.scrollWidth > vw + 1) r.push(`rola para o lado (${document.documentElement.scrollWidth} > ${vw})`);
  for (const e of document.querySelectorAll('#painel a, #painel button, #painel input')) {
    const b = e.getBoundingClientRect();
    if (!b.width) continue;
    if (b.height < 43.5 || b.width < 43.5) r.push(`alvo pequeno: "${e.textContent.trim() || e.getAttribute('placeholder')}" ${Math.round(b.width)}×${Math.round(b.height)}`);
  }
  for (const e of document.querySelectorAll('#painel *')) {
    if (!e.childNodes.length || ![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue;
    const s = getComputedStyle(e);
    if (parseFloat(s.fontSize) < 12) r.push(`letra pequena (${s.fontSize}): "${e.textContent.trim().slice(0, 30)}"`);
    if (e.scrollWidth > e.clientWidth + 1 && s.overflow !== 'visible' && s.display !== 'inline') r.push(`texto cortado: "${e.textContent.trim().slice(0, 30)}"`);
    if (e.getBoundingClientRect().right > vw + 1) r.push(`passa da tela: "${e.textContent.trim().slice(0, 30)}"`);
  }
  if (document.querySelectorAll('#painel .botao--principal').length > 1) r.push('mais de uma ação principal');
  if (document.querySelectorAll('#painel h1').length !== 1) r.push('a tela precisa de um título só');
  return r;
};

// ---------- 1. Cada tela, em cada estado, nos três tamanhos e nos dois modos ----------

const TELAS = [
  ['P · o que pede ação', '', '#/'],
  ['P · nada pede ação', 'frota=tudo-certo', '#/'],
  ['P · as seções no celular', '', '#/secoes'],
  ['P1 · as Centrais', '', '#/centrais'],
  ['P1a · uma Central', '', '#/centrais/AVX-0007'],
  ['P1a · precisa de atenção', 'frota=atencao', '#/centrais/AVX-0007'],
  ['P1a · sem sinal', '', '#/centrais/AVX-0142'],
  ['P1a · pelo suporte', 'papel=suporte', '#/centrais/AVX-0007'],
  ['P1a · voltar à versão anterior', '', '#/centrais/AVX-0007/voltar'],
  ['P1a · não está na frota', '', '#/centrais/AVX-9999'],
];
for (const [nome, q, rota] of TELAS) {
  const problemas = new Set();
  for (const largura of [390, 820, 1280]) for (const tema of ['claro', 'escuro']) {
    const p = await abrir(q, rota, { largura, tema });
    for (const x of [...await p.evaluate(CONFERIR), ...p.erros]) problemas.add(`${largura} px, ${tema}: ${x}`);
    if (capturas && largura !== 820) await p.screenshot({ path: path.join(capturas, `${nome.replace(/[^\wÀ-ú]+/g, '-')}-${largura}-${tema}.png`), fullPage: true });
    await p.close();
  }
  if (problemas.size) falha(`${nome}: ${[...problemas].slice(0, 4).join('; ')}`); else ok(`${nome}: em 390, 820 e 1280 px, claro e escuro`);
}

// ---------- 2. O que cada papel encontra e o que nunca aparece ----------

{
  const p = await abrir('papel=suporte', '#/');
  const nav = await p.evaluate(() => [...document.querySelectorAll('.pn-nav a')].map(a => a.textContent));
  if (nav.join() !== 'Início,Centrais') falha(`o suporte vê as seções ${nav.join(', ')}`);
  await p.goto(`${BASE}?papel=suporte#/centrais/AVX-0007/voltar`); await p.waitForSelector('#painel h1');
  if (/Voltar à versão anterior/.test(await textos(p))) falha('o suporte manda voltar a versão (é só do administrador, DEC-133)');
  else ok('o suporte vê só Início e Centrais, sem o voltar à versão (DEC-160)');
  await p.close();
}
{
  const p = await abrir('', '#/centrais');
  const t = await textos(p);
  if (/@|Rua |Avenida|Marina|Rafael|Theo/.test(t)) falha('As Centrais mostram algo da vida da casa');
  else ok('as Centrais aparecem só pelo código, sem nome de morador nem endereço');
  await p.close();
}

// ---------- 3. Os toques do frota.md ----------

{
  // Ver uma Central: P › As Centrais › a Central (2); entrar para consertar (3)
  const p = await abrir('', '#/', { largura: 1280 });
  await p.click('.pn-nav a[href="#/centrais"]');
  await h1(p, 'As Centrais');
  await p.fill('[data-acao="achar"]', '7');
  const vistas = await p.evaluate(() => [...document.querySelectorAll('#lista-centrais [data-codigo]:not([hidden])')].map(x => x.dataset.codigo));
  if (vistas.join() !== 'AVX-0007,AVX-0071') falha(`o achar pelo "7" mostrou ${vistas.join(', ')}`);
  await p.fill('[data-acao="achar"]', 'xyz');
  if (await p.isHidden('#nenhuma')) falha('o achar por um texto sem algarismo não diz que não achou');
  await p.fill('[data-acao="achar"]', 'AVX-0142');
  await p.click('#lista-centrais a[href="#/centrais/AVX-0142"]');
  if ((await h1(p, 'AVX-0142')) !== 'AVX-0142') falha('o achar pelo código não leva à Central');
  await p.click('main a[href="#/centrais"]');
  await h1(p, 'As Centrais');
  await p.click('#lista-centrais a[href="#/centrais/AVX-0007"]');
  await h1(p, 'AVX-0007');
  await p.click('[data-acao="entrar"]');
  if (!/Aqui a entrada não abre/.test(await textos(p))) falha('Entrar para consertar não responde');
  else ok('ver uma Central a 2 toques, entrar para consertar a 3 e o achar pelo código');
  await p.close();
}
{
  // Voltar à versão anterior: a Central › voltar › confirmar
  const p = await abrir('', '#/centrais/AVX-0007');
  await p.click('a[href="#/centrais/AVX-0007/voltar"]');
  await p.waitForSelector('[data-acao="voltar"]');
  await p.click('[data-acao="voltar"]');
  await p.waitForTimeout(100);
  if (!/Volta para a 2026\.11 nesta madrugada/.test(await textos(p))) falha('o voltar à versão não mostra o pedido feito');
  else ok('o voltar à versão anterior, com a confirmação, mostra o pedido feito');
  await p.close();
}
{
  // O início leva à Central sem sinal a 1 toque
  const p = await abrir('', '#/', { largura: 390 });
  await p.click('.botao--principal');
  if ((await h1(p, 'AVX-0142')) !== 'AVX-0142') falha('o "Abrir a Central" do início não leva à Central sem sinal');
  await p.goto(`${BASE}#/secoes`); await p.waitForSelector('#painel h1');
  await p.click('.pn-folha a[href="#/centrais"]');
  if ((await h1(p, 'As Centrais')) !== 'As Centrais') falha('as seções no celular não levam às Centrais');
  else ok('no celular: a Central sem sinal a 1 toque do início, e as seções a 2');
  await p.close();
}

await browser.close(); servidor.close();
if (falhas) { console.log(`\n${falhas} problema(s).`); process.exit(1); }
console.log('\nAs telas do painel estão conferidas.');
