// Testa as telas do App AVX no Chromium, com a Central simulada: roda em todo PR que mexe em app/ (Action "Conferir o
// App AVX") e na máquina de quem mexe no app.
//   node app/testes/telas.mjs                    (precisa do Playwright: npm install --no-save playwright)
//   node app/testes/telas.mjs --capturas=pasta   (também tira as fotos das telas, em 390 e 820 px, claro e escuro)
//   node app/testes/telas.mjs --capturas=pasta --so=C   (as fotos só das telas cujo nome começa por C, C1, C2 e C3)
// O que confere:
//   - cada tela da seção, em cada papel e em cada estado, em 320, 390 e 820 px, no claro e no escuro: sem erro no
//     console, nada rolando para o lado, nenhum texto cortado, alvos de toque de 44 px, letra de 12 px no mínimo, um
//     título (o nome da tela) e no máximo uma ação principal;
//   - o que cada papel encontra (docs/fluxo/arvore.md): o morador com limites só com os ambientes liberados e sem "A
//     casa agiu"; os avisos de cada papel; o renomear só da titular;
//   - os toques da árvore, contados: a cena favorita a 1, a luz e o clima a 2, trancar pelo aviso da casa vazia a 2,
//     o desfazer a 2, ver os sensores pelo lembrete a 2; ligar outra cena a 2, a favorita a 3, mudar e montar uma
//     cena a 4 mais 1 por estado, apagar a 4 e a cena com a porta a 1 a mais;
//   - os comandos: o estado muda na tela, e o aparelho que não responde mostra o erro com o tentar de novo.
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http'; import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); } catch { console.log('Falta o Playwright (npm install --no-save playwright).'); process.exit(1); }

const app = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const arg = n => (process.argv.find(a => a.startsWith(`--${n}=`)) || '').split('=')[1];
const capturas = arg('capturas') ? path.resolve(arg('capturas')) : null;
const so = arg('so') ? arg('so').split(',') : null;
if (capturas) fs.mkdirSync(capturas, { recursive: true });

const TIPOS = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
const servidor = http.createServer((q, r) => {
  let f = path.join(app, decodeURIComponent(q.url.split('?')[0]));
  if (f.endsWith(path.sep)) f = path.join(f, 'index.html');
  if (!f.startsWith(app) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': TIPOS[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(r);
}).listen(0, '127.0.0.1');
await new Promise(ok => servidor.on('listening', ok));
const BASE = `http://127.0.0.1:${servidor.address().port}/`;

const browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
let falhas = 0;
const falha = m => { falhas++; console.log('✗ ' + m); };
const ok = m => console.log('✓ ' + m);

async function abrir(q = '', rota = '#/', { largura = 390, tema = 'dark' } = {}) {
  const p = await browser.newPage({ viewport: { width: largura, height: 844 }, colorScheme: tema });
  p.erros = [];
  p.on('pageerror', e => p.erros.push(e.message));
  p.on('console', m => { if (m.type() === 'error') p.erros.push(m.text()); });
  await p.goto(`${BASE}?${q}${rota}`);
  await p.waitForSelector('#app h1');
  return p;
}

// A conferência dentro da página (a mesma régua do verificar_design.mjs do avxautomacao)
const CONFERIR = () => {
  const r = [];
  const vw = document.documentElement.clientWidth;
  if (document.documentElement.scrollWidth > vw + 1) r.push(`rola para o lado (${document.documentElement.scrollWidth} > ${vw})`);
  for (const e of document.querySelectorAll('#app a, #app button, #app input')) {
    const b = e.getBoundingClientRect();
    if (!b.width) continue;
    if (b.height < 43.5 || b.width < 43.5) r.push(`alvo pequeno: "${e.textContent.trim() || e.getAttribute('aria-label')}" ${Math.round(b.width)}×${Math.round(b.height)}`);
  }
  for (const e of document.querySelectorAll('#app *')) {
    if (!e.childNodes.length || ![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue;
    const s = getComputedStyle(e);
    if (parseFloat(s.fontSize) < 12) r.push(`letra pequena (${s.fontSize}): "${e.textContent.trim().slice(0, 30)}"`);
    if (e.scrollWidth > e.clientWidth + 1 && s.overflow !== 'visible' && s.display !== 'inline') r.push(`texto cortado: "${e.textContent.trim().slice(0, 30)}"`);
    const b = e.getBoundingClientRect();
    if (b.right > vw + 1) r.push(`passa da tela: "${e.textContent.trim().slice(0, 30)}"`);
  }
  if (document.querySelectorAll('#app .botao--principal').length > 1) r.push('mais de uma ação principal');
  if (document.querySelectorAll('#app h1').length !== 1) r.push('a tela precisa de um título só');
  return r;
};

// ---------- 1. Cada tela, em cada estado, nos três tamanhos e nos dois modos ----------

const TELAS = [
  ['I · titular', 'papel=titular', '#/'],
  ['I · vazio', 'papel=titular&cenario=vazio', '#/'],
  ['I · erro (a Central não respondeu)', 'rede=central-fora', '#/'],
  ['I · sem internet', 'rede=sem-internet', '#/'],
  ['I · fora de casa', 'rede=fora&cenario=casa-vazia', '#/'],
  ['I · fora, sem a mensalidade (titular)', 'rede=fora-sem-mensalidade', '#/'],
  ['I · fora, sem a mensalidade (morador)', 'papel=morador&rede=fora-sem-mensalidade', '#/'],
  ['I · morador', 'papel=morador&cenario=casa-vazia', '#/'],
  ['I · morador com limites', 'papel=limites', '#/'],
  ['I · morador com limites, alerta', 'papel=limites&cenario=seguranca', '#/'],
  ['I · instalador', 'papel=instalador', '#/'],
  ['AV · segurança', 'cenario=seguranca', '#/aviso/fumaca-cozinha'],
  ['AV · casa vazia', 'cenario=casa-vazia', '#/aviso/casa-vazia'],
  ['AV · confirmar trancar', 'cenario=casa-vazia', '#/aviso/casa-vazia/trancar'],
  ['AV · confirmar armar', 'cenario=casa-vazia', '#/aviso/casa-vazia/armar'],
  ['AV · cena nova', '', '#/aviso/cena-leitura'],
  ['AV · regra parada', 'cenario=regra', '#/aviso/regra-chegar'],
  ['AV · lembrete do mês', 'cenario=lembrete', '#/aviso/lembrete-sirene'],
  ['AV · já resolvido', '', '#/aviso/nao-existe'],
  ['Silêncio', '', '#/silencio'],
  ['H · normal', '', '#/agiu'],
  ['H · vazio', 'cenario=vazio', '#/agiu'],
  ['A1 · normal', '', '#/ambiente/living'],
  ['A1 · com a cortina sem resposta', 'falha=cortina-suite', '#/ambiente/suite'],
  ['A1 · vazio', '', '#/ambiente/lavabo'],
  ['A2 · luz', '', '#/aparelho/luz-teto'],
  ['A2 · clima', '', '#/aparelho/clima-living'],
  ['A2 · cortina', '', '#/aparelho/cortina-living'],
  ['A2 · sem resposta', 'falha=cortina-suite', '#/aparelho/cortina-suite'],
  ['A2 · renomear', '', '#/aparelho/luz-teto/nome'],
  ['C · titular', '', '#/cenas'],
  ['C · em parte', 'falha=cortina-living', '#/cenas', ['#app [aria-label="Ligar Jantar"]']],
  ['C · sem internet', 'rede=sem-internet', '#/cenas'],
  ['C · fora de casa', 'rede=fora', '#/cenas'],
  ['C · fora, sem a mensalidade', 'rede=fora-sem-mensalidade', '#/cenas'],
  ['C · morador', 'papel=morador', '#/cenas'],
  ['C · morador com limites', 'papel=limites', '#/cenas'],
  ['C · instalador, vazio', 'papel=instalador', '#/cenas'],
  ['C1 · cena', '', '#/cena/cinema'],
  ['C1 · do mordomo', '', '#/cena/fim-expediente'],
  ['C1 · do mordomo, morador', 'papel=morador', '#/cena/fim-expediente'],
  ['C1 · com a porta e o alarme', '', '#/cena/viajar/porta'],
  ['C1 · apagar', '', '#/cena/cafe/apagar'],
  ['C1 · com 4 favoritas', '', '#/cena/chegar', ['#app [data-acao="favorita"]']],
  ['C1 · morador, cena de entrega', 'papel=morador', '#/cena/cinema'],
  ['C1 · morador com limites', 'papel=limites', '#/cena/estudar'],
  ['C2 · criar', '', '#/cenas/criar'],
  ['C2 · nome em branco', '', '#/cenas/criar', ['#app form .botao--principal']],
  ['C2 · mudar', '', '#/cena/cafe/mudar'],
  ['C2 · instalador', 'papel=instalador', '#/cenas/criar'],
  ['C1 · ligou em parte', 'falha=cortina-living', '#/cena/jantar', ['#app [data-acao="cena"]']],
  ['C3 · cena do mordomo', '', '#/cenas/mordomo'],
  ['C3 · vazio', 'cenario=vazio', '#/cenas/mordomo'],
  ['S · titular', '', '#/seguranca'],
  ['S · confirmar destrancar', '', '#/confirmar/porta-frente'],
  ['S · confirmar armar', '', '#/confirmar/alarme'],
  ['S · a porta não respondeu', 'falha=porta-frente', '#/confirmar/porta-frente', ['#app .botao--principal']],
  ['S · alarme disparado', 'cenario=disparo', '#/seguranca'],
  ['S · sem internet', 'rede=sem-internet', '#/seguranca'],
  ['S · fora de casa', 'rede=fora&cenario=casa-vazia', '#/seguranca'],
  ['S · fora, sem a mensalidade', 'rede=fora-sem-mensalidade', '#/seguranca'],
  ['S · morador com limites', 'papel=limites', '#/seguranca'],
  ['S · morador com limites, alerta', 'papel=limites&cenario=seguranca', '#/seguranca'],
  ['S · instalador', 'papel=instalador', '#/seguranca'],
  ['S1 · porta', '', '#/porta/porta-frente'],
  ['S1 · confirmar', '', '#/porta/porta-frente/confirmar'],
  ['S1 · a fechadura não responde', 'falha=porta-frente', '#/porta/porta-frente'],
  ['S2 · desarmado', '', '#/alarme'],
  ['S2 · disparado', 'cenario=disparo', '#/alarme'],
  ['S2 · confirmar desarmar', 'cenario=disparo', '#/alarme/confirmar'],
  ['S3 · câmeras', '', '#/cameras'],
  ['S3 · a foto', '', '#/cameras', ['#app [data-id="cam-entrada"]']],
  ['S3 · sem internet', 'rede=sem-internet', '#/cameras'],
  ['S3 · sem a mensalidade', 'mensalidade=nao', '#/cameras'],
  ['S3 · sem o consentimento', 'mordomo=sem-consentimento', '#/cameras'],
  ['S1 · não deu certo', 'falha=porta-frente', '#/porta/porta-frente/confirmar', ['#app .botao--principal']],
  ['S3 · a câmera não respondeu', 'falha=cam-garagem', '#/cameras', ['#app [data-id="cam-garagem"]']],
  ['S4 · sensores', '', '#/sensores'],
  ['S4 · disparou', 'cenario=seguranca', '#/sensores'],
  ['S4 · desligar a sirene', '', '#/sensores/desligar'],
  ['S4 · sirene desligada', 'cenario=sirene-desligada', '#/sensores'],
  ['S4 · morador', 'papel=morador', '#/sensores'],
  ['Ainda não no código', '', '#/ajustes'],
];
let conferidas = 0;
for (const [nome, q, rota, cliques = []] of TELAS) {
  for (const largura of [320, 390, 820]) for (const tema of ['dark', 'light']) {
    const p = await abrir(q, rota, { largura, tema });
    for (const c of cliques) { await p.click(c); await p.waitForTimeout(100); }
    const r = await p.evaluate(CONFERIR);
    for (const x of [...r, ...p.erros]) falha(`${nome} (${largura}, ${tema === 'dark' ? 'escuro' : 'claro'}): ${x}`);
    conferidas++;
    if (capturas && largura !== 320 && (!so || so.some(x => nome.startsWith(`${x} ·`)))) {
      const arquivo = `${nome.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}-${largura}-${tema === 'dark' ? 'escuro' : 'claro'}.jpg`;
      // Na foto da página inteira, a barra de baixo vai para o fim, onde ela fica no celular ao rolar até o fim
      await p.addStyleTag({ content: '.app > .barra { position: static; }' });
      await p.screenshot({ path: path.join(capturas, arquivo), type: 'jpeg', quality: 82, fullPage: true });
    }
    await p.close();
  }
}
if (!falhas) ok(`${TELAS.length} telas e estados conferidos em ${conferidas} combinações de tamanho e modo`);

// ---------- 2. O que cada papel encontra ----------

const textos = p => p.evaluate(() => document.querySelector('#app').textContent);
{
  const p = await abrir('papel=limites');
  const t = await textos(p);
  if (/Cozinha|Suíte|Varanda/.test(t)) falha('o morador com limites vê um ambiente que não foi liberado');
  if (/A casa agiu/.test(t)) falha('o morador com limites vê "A casa agiu"');
  await p.goto(`${BASE}?papel=limites#/agiu`); await p.waitForSelector('#app h1');
  if ((await p.textContent('#app h1')) !== 'Cobertura') falha('o morador com limites abre "A casa agiu" pelo endereço');
  await p.goto(`${BASE}?papel=limites#/ambiente/cozinha`); await p.waitForSelector('#app h1');
  if (!/não está aqui/.test(await textos(p))) falha('o morador com limites abre um ambiente que não foi liberado');
  await p.close();
}
{
  const p = await abrir('papel=limites&cenario=seguranca');
  const t = await textos(p);
  if (!/Procure um adulto/.test(t) || await p.$('#app .aviso a, #app .aviso button')) falha('o alerta do morador com limites tem ação ou não diz para procurar um adulto');
  await p.close();
}
{
  const p = await abrir('papel=morador');
  if (/cena Leitura/.test(await textos(p))) falha('o morador vê o aviso da cena nova, que é da titular');
  await p.goto(`${BASE}?papel=morador#/aparelho/luz-teto`); await p.waitForSelector('#app h1');
  if (/Renomear/.test(await textos(p))) falha('o morador vê o renomear, que é da titular (DEC-048)');
  await p.close();
}
{
  const p = await abrir('papel=morador&rede=fora-sem-mensalidade');
  if (await p.$('#app .botao--principal')) falha('o morador, fora e sem a mensalidade, vê o caminho para a mensalidade, que é da titular');
  await p.close();
}
{
  const p = await abrir('cenario=seguranca');
  if (!/Fumaça|fumaça/.test(await textos(p))) falha('o aviso de segurança não vem primeiro');
  await p.close();
}
{
  const p = await abrir('papel=instalador');
  if (await p.$('#app a[href="#/mordomo"]')) falha('o instalador vê o mordomo, que a árvore não dá a ele');
  await p.close();
}
{
  const p = await abrir('papel=limites', '#/cenas');
  const t = await textos(p);
  if (/Jantar|Criar cena/.test(t)) falha('o morador com limites vê uma cena fora dos ambientes liberados ou o criar cena');
  await p.goto(`${BASE}?papel=limites#/cena/estudar`); await p.waitForSelector('#app h1');
  if (/Mudar a cena|Apagar a cena/.test(await textos(p))) falha('o morador com limites muda ou apaga uma cena (DEC-151)');
  await p.close();
}
{
  const p = await abrir('papel=morador', '#/cenas');
  if (/espera o seu sim/.test(await textos(p))) falha('o morador vê a cena do mordomo que espera o sim, que é da titular');
  await p.goto(`${BASE}?papel=morador#/cena/cinema`); await p.waitForSelector('#app h1');
  if (/Mudar a cena|Apagar a cena/.test(await textos(p))) falha('o morador muda ou apaga uma cena de entrega (DEC-151)');
  await p.goto(`${BASE}?papel=morador#/cena/cafe`); await p.waitForSelector('#app h1');
  if (!/Mudar a cena/.test(await textos(p)) || !/Apagar a cena/.test(await textos(p))) falha('o morador não muda nem apaga uma cena das pessoas (DEC-151)');
  await p.goto(`${BASE}?papel=morador#/cena/fim-expediente`); await p.waitForSelector('#app h1');
  if (/Tirar o sim/.test(await textos(p))) falha('o morador tira o sim de uma cena do mordomo, que é da titular');
  await p.close();
}
{
  const p = await abrir('', '#/cena/chegar');
  await p.click('#app [data-acao="favorita"]'); await p.waitForTimeout(100);
  if (!/4 favoritas/.test(await textos(p)) || (await p.getAttribute('#app [data-acao="favorita"]', 'aria-checked')) !== 'false') falha('com 4 favoritas, o app não pede para tirar uma antes (DEC-150)');
  await p.close();
}
{
  const p = await abrir('papel=limites', '#/seguranca');
  if (/Porta|Alarme|Sirene/.test(await textos(p))) falha('o morador com limites vê as portas, o alarme ou a sirene');
  await p.goto(`${BASE}?papel=limites#/sensores`); await p.waitForSelector('#app h1');
  if (/Desligar a sirene/.test(await textos(p))) falha('o morador com limites mexe na sirene (DEC-069)');
  await p.close();
}
{
  const p = await abrir('papel=morador', '#/sensores');
  if (/Desligar a sirene|Ligar a sirene/.test(await textos(p))) falha('o morador desliga ou liga a sirene, que é da titular (DEC-154)');
  await p.close();
}
{
  const p = await abrir('papel=limites&mordomo=sem-consentimento', '#/seguranca');
  if (await p.$('#app [data-acao="foto"]')) falha('o morador com limites pede a foto sem o consentimento dado pelo responsável (DEC-167, DEC-173)');
  await p.goto(`${BASE}?mordomo=sem-consentimento#/cameras`); await p.waitForSelector('#app h1');
  if (await p.$('#app [data-acao="foto"]')) falha('quem não autorizou o mordomo pede a foto, que é vista por ele (DEC-166)');
  await p.close();
}
{
  const p = await abrir('papel=instalador', '#/seguranca');
  if (/Câmeras|Sensores de segurança/.test(await textos(p))) falha('o instalador vê as câmeras ou os sensores, que ficam fora do teste dele (DEC-073)');
  await p.close();
}
{
  const p = await abrir('', '#/cameras');
  await p.click('#app [data-id="cam-entrada"]'); await p.waitForTimeout(100);
  await p.click('#app .link--alvo'); await p.waitForTimeout(100);
  await p.goto(`${BASE}?#/camera/cam-entrada`); await p.waitForSelector('#app h1');
  if ((await p.textContent('#app h1')) !== 'Câmeras') falha('a foto da câmera continua na memória depois de sair da tela dela');
  await p.close();
}
{
  const p = await abrir('papel=instalador', '#/cenas/criar');
  if (/Porta e alarme/.test(await textos(p))) falha('a cena de entrega tranca a porta ou arma o alarme (DEC-094)');
  await p.close();
}
if (!falhas) ok('o que cada papel encontra é o da árvore');

// ---------- 3. Os toques da árvore e os comandos ----------

// Cada passo é um toque; escrever um nome conta como um toque (o campo), como na árvore
async function toques(q, rota, passos, conferir, nome, meta) {
  const p = await abrir(q, rota);
  let n = 0;
  for (const s of passos) {
    if (Array.isArray(s)) await p.fill(s[0], s[1]); else await p.click(s);
    n++; await p.waitForTimeout(100);
  }
  const certo = await conferir(p);
  if (!certo) falha(`${nome}: o resultado não apareceu`);
  else if (n !== meta) falha(`${nome}: ${n} toques, a árvore diz ${meta}`);
  else ok(`${nome}: ${n} toque${n > 1 ? 's' : ''}`);
  await p.close();
}

await toques('', '#/', ['#app .cena[aria-pressed="false"] >> nth=0'],
  async p => (await p.getAttribute('#app .cena >> nth=0', 'aria-pressed')) === 'true', 'Ligar uma cena favorita', 1);
await toques('', '#/', ['#app a[href="#/ambiente/living"]', '#app .interruptor[aria-checked="false"]'],
  async p => (await p.$$('#app .interruptor[aria-checked="false"]')).length === 0, 'Acender uma luz', 2);
await toques('', '#/', ['#app a[href="#/ambiente/living"]', '#app [aria-label="Subir 1 grau"]'],
  async p => /24,5 °C/.test(await p.textContent('#app .passo__valor')), 'Mudar o clima 1 grau', 2);
await toques('', '#/', ['#app a[href="#/ambiente/living"]', '#app [data-acao="cortina"]'],
  async p => /Fechada/.test(await textos(p)), 'Abrir ou fechar uma cortina', 2);
await toques('cenario=casa-vazia', '#/', ['#app .aviso a', '#app .botao--principal'],
  async p => /Armar o alarme/.test(await textos(p)) && !/Porta da frente/.test(await textos(p)), 'Trancar a partir do aviso da casa vazia', 2);
await toques('', '#/', ['#app a[href="#/agiu"]', '#app [data-acao="desfazer"] >> nth=0'],
  async p => /Desfeito/.test(await textos(p)), 'Ver "A casa agiu" e desfazer', 2);
await toques('', '#/', ['#app .aviso a', '#app .botao--principal'],
  async p => !/cena Leitura/.test(await textos(p)) && (await p.textContent('#app h1')) === 'Cobertura', 'Aprovar a cena nova do mordomo', 2);
await toques('cenario=lembrete', '#/', ['#app .aviso a', '#app .botao--principal'],
  async p => (await p.textContent('#app h1')) === 'Sensores de segurança', 'Ver os sensores pelo lembrete do mês', 2);
await toques('cenario=lembrete', '#/', ['#app .aviso a', '#app [data-valor="dispensar"]'],
  async p => !(await p.$('#app .aviso')), 'Dispensar o lembrete do mês', 2);

await toques('', '#/', ['#app .barra a[href="#/cenas"]', '#app [aria-label="Ligar Chegar"]'],
  async p => /Chegar[\s\S]*Ligada/.test(await p.textContent('#app .lista__linha >> nth=0')), 'Ligar outra cena', 2);
await toques('papel=morador', '#/', ['#app .barra a[href="#/cenas"]', '#app a[href="#/cena/chegar"]', '#app [data-acao="favorita"]'],
  async p => (await p.getAttribute('#app [data-acao="favorita"]', 'aria-checked')) === 'true', 'Escolher uma favorita', 3);
await toques('', '#/', ['#app .barra a[href="#/cenas"]', '#app a[href="#/cena/cafe"]', '#app a[href="#/cena/cafe/mudar"]', '#app [data-id="luz-varanda"]', '#app form .botao--principal'],
  async p => /Luz da varanda\s*Apagada/.test(await textos(p)), 'Mudar uma cena (1 estado)', 5);
await toques('', '#/', ['#app .barra a[href="#/cenas"]', '#app a[href="#/cena/cafe"]', '#app a[href="#/cena/cafe/apagar"]', '#app [data-acao="apagar-cena"]'],
  async p => (await p.textContent('#app h1')) === 'Cenas' && !/Café da manhã/.test(await textos(p)), 'Apagar uma cena', 4);
await toques('papel=instalador', '#/', ['#app .barra a[href="#/cenas"]', '#app .botao--principal', ['#app input[name="nome"]', 'Chegar'], '#app [data-id="luz-teto"]', '#app form .botao--principal'],
  async p => (await p.textContent('#app h1')) === 'Chegar' && /Da entrega/.test(await textos(p)), 'Montar uma cena de entrega (1 estado)', 5);
await toques('', '#/', ['#app .barra a[href="#/cenas"]', '#app [aria-label="Ligar Viajar"]', '#app .botao--principal'],
  async p => (await p.textContent('#app h1')) === 'Cenas' && /Viajar[\s\S]*Ligada/.test(await textos(p)), 'Ligar a cena que tranca a porta (1 a mais)', 3);
await toques('', '#/', ['#app .barra a[href="#/seguranca"]', '#app a[href="#/confirmar/porta-frente"]', '#app .botao--principal'],
  async p => (await p.textContent('#app h1')) === 'Segurança' && /Porta da frente\s*Destrancada/.test(await textos(p)), 'Trancar ou destrancar a porta', 3);
await toques('', '#/', ['#app .barra a[href="#/seguranca"]', '#app a[href="#/confirmar/alarme"]', '#app .botao--principal'],
  async p => /Alarme\s*Armado/.test(await textos(p)), 'Armar ou desarmar o alarme', 3);
await toques('', '#/', ['#app .barra a[href="#/seguranca"]', '#app a[href="#/cameras"]', '#app [data-id="cam-entrada"]'],
  async p => /Tirada às/.test(await textos(p)), 'Pedir a foto de uma câmera', 3);
await toques('', '#/', ['#app .barra a[href="#/seguranca"]', '#app a[href="#/sensores"]', '#app a[href="#/sensores/desligar"]', '#app [data-valor="desligar"]'],
  async p => /Sirene\s*Desligada/.test(await textos(p)), 'Desligar a sirene', 4);
await toques('cenario=sirene-desligada', '#/', ['#app .barra a[href="#/seguranca"]', '#app a[href="#/sensores"]', '#app [data-valor="ligar"]'],
  async p => /Sirene\s*Toca na hora[\s\S]*Ligada/.test(await textos(p)), 'Ligar a sirene de novo', 3);
await toques('cenario=seguranca', '#/', ['#app .aviso a'],
  async p => (await p.textContent('#app h1')) === 'Sensores de segurança' && /Tocando/.test(await textos(p)), 'Ver o que disparou, pelo aviso do início', 1);
{
  const p = await abrir('cenario=casa-vazia', '#/aviso/casa-vazia/trancar');
  await p.click('#app .botao--principal'); await p.waitForTimeout(100);
  await p.goto(`${BASE}?cenario=casa-vazia#/seguranca`); await p.waitForSelector('#app h1');
  if (!/Porta da frente\s*Trancada/.test(await textos(p))) falha('trancar pelo aviso da casa vazia não aparece na Segurança');
  else ok('trancar pelo aviso da casa vazia aparece na Segurança');
  await p.close();
}
{
  const p = await abrir('falha=porta-frente', '#/confirmar/porta-frente');
  await p.click('#app .botao--principal'); await p.waitForTimeout(100);
  const t = await textos(p);
  if (!/Não respondeu/.test(t) || !/continua trancada/.test(t)) falha('a porta que não respondeu não diz que continua como estava');
  else ok('a porta que não respondeu diz que continua como estava, com o tentar de novo');
  await p.close();
}
{
  const p = await abrir('papel=instalador', '#/seguranca');
  await p.click('#app [data-acao="testar"] >> nth=0'); await p.waitForTimeout(100);
  if ((await p.$$('#app [data-acao="testar"]')).length !== 1) falha('o teste do instalador não marca a porta como testada');
  else ok('o instalador testa a porta e o alarme');
  await p.close();
}
{
  const p = await abrir('falha=cortina-living', '#/cenas');
  await p.click('#app [aria-label="Ligar Jantar"]'); await p.waitForTimeout(100);
  const t = await textos(p);
  if (!/Em parte/.test(t) || !/cortina do living não respondeu/.test(t) || !(await p.$('#app [data-acao="tentar"]'))) falha('a cena que liga em parte não diz o que não respondeu, com o tentar de novo');
  else ok('a cena que liga em parte diz o que não respondeu, com o tentar de novo');
  await p.close();
}
{
  const p = await abrir('', '#/cenas/mordomo');
  await p.click('#app .botao--principal'); await p.waitForTimeout(100);
  const t = await textos(p);
  if ((await p.textContent('#app h1')) !== 'Cenas' || !/Leitura/.test(t) || /espera o seu sim/.test(t)) falha('o sim à cena do mordomo não a põe em Cenas');
  else ok('o sim à cena do mordomo a põe em Cenas, rodando sozinha');
  await p.close();
}
{
  const p = await abrir('', '#/cenas/criar');
  await p.click('#app [data-id="luz-varanda"]');
  await p.click('#app form .botao--principal'); await p.waitForTimeout(100);
  const marcada = await p.getAttribute('#app [data-id="luz-varanda"]', 'aria-checked');
  if (!/Escreva um nome/.test(await textos(p)) || marcada !== 'true') falha('o nome em branco não pede o nome ou perde os estados marcados');
  else ok('o nome em branco pede o nome sem perder os estados marcados');
  await p.close();
}
{
  const p = await abrir('falha=cortina-suite', '#/agiu');
  await p.click('#app [data-acao="desfazer"] >> nth=0');
  await p.waitForTimeout(100);
  const t = await textos(p);
  if (!/Não deu certo/.test(t) || !(await p.$('#app [data-acao="tentar"]'))) falha('desfazer num aparelho sem resposta não mostra o erro com o tentar de novo');
  else ok('o desfazer que não deu certo mostra o erro e o tentar de novo');
  await p.close();
}
{
  const p = await abrir('', '#/aparelho/luz-teto/nome');
  await p.fill('#app input[name="nome"]', 'Luz central');
  await p.click('#app .botao--principal');
  await p.waitForTimeout(100);
  if ((await p.textContent('#app h1')) !== 'Luz central') falha('o renomear da titular não salvou o nome');
  else ok('a titular renomeia um aparelho');
  await p.close();
}
{
  // Um nome com marcação aparece como texto, nunca vira HTML (o nome vem da Central e de quem renomeia)
  const p = await abrir('', '#/aparelho/luz-teto/nome');
  await p.fill('#app input[name="nome"]', '<b>Luz</b>');
  await p.click('#app .botao--principal');
  await p.waitForTimeout(100);
  const h1 = await p.textContent('#app h1');
  await p.goto(`${BASE}?#/ambiente/living`); await p.waitForSelector('#app h1');
  if (h1 !== '<b>Luz</b>' || await p.$('#app b')) falha('um nome com marcação virou HTML');
  else ok('um nome com marcação aparece como texto');
  await p.close();
}
await toques('', '#/ambiente/living', ['#app [aria-label="Ajustar Luz do teto"]', '#app a[href="#/aparelho/luz-teto/nome"]'],
  async p => !!(await p.$('#app input[name="nome"]')), 'Do ambiente ao renomear, pelo "Ajustar"', 2);
{
  const p = await abrir('rede=central-fora');
  if (!/A Central não respondeu/.test(await textos(p))) falha('a Central fora do ar não mostra o erro');
  else ok('a Central fora do ar mostra o erro, nunca uma tela em branco');
  await p.close();
}

await browser.close();
servidor.close();
if (falhas) { console.log(`\n${falhas} problema(s).`); process.exit(1); }
console.log('\nAs telas do App AVX estão conferidas.');
