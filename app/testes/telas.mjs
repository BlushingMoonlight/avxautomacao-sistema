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
//   - em Ajustes, os toques da árvore (convidar a 4, tirar um morador a 5, cancelar a mensalidade a 4, entregar a casa a
//     4...) e o que cada papel encontra em J a J11; o horário de silêncio a 3 e o pôr no lugar a 6, como a árvore (DEC-174);
//   - a conversa com o mordomo (M): aberto a 1 toque de toda tela, o pedido do ambiente, o desfazer a 1 toque, a porta
//     com o sim, apagar a conversa a 3, cada pessoa só com a dela, a foto que não fica e o instalador sem o mordomo;
//   - os comandos: o estado muda na tela, e o aparelho que não responde mostra o erro com o tentar de novo;
//   - a entrada pela Central de verdade, com uma Central falsa nos dois caminhos: o link, os 2 toques, o que fica no
//     celular, cada recusa, a Central que não responde, a tela sem o link, o lembrete do iPhone e a entrada que caiu;
//   - a cena de entrega guardada sem um aparelho (o clima que não diz o modo), com o aviso da C2.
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
  ['J · titular', '', '#/ajustes'],
  ['J · morador', 'papel=morador', '#/ajustes'],
  ['J · morador com limites', 'papel=limites', '#/ajustes'],
  ['J · instalador', 'papel=instalador', '#/ajustes'],
  ['J · sem internet', 'rede=sem-internet', '#/ajustes'],
  ['JC · titular', '', '#/ajustes/convidar'],
  ['JC · morador', 'papel=morador', '#/ajustes/convidar'],
  ['JC · número errado', '', '#/ajustes/convidar', [['#app [name="celular"]', '11 9'], '#app .botao--principal']],
  ['J1 · titular', '', '#/ajustes/pessoas'],
  ['J1 · morador', 'papel=morador', '#/ajustes/pessoas'],
  ['J1 · morador responsável', 'papel=morador&responsavel=rafael', '#/ajustes/pessoas'],
  ['J1a · morador adulto', '', '#/ajustes/pessoas/rafael'],
  ['J1a · morador com limites', '', '#/ajustes/pessoas/theo'],
  ['J1a · o pai responsável', 'papel=morador&responsavel=rafael', '#/ajustes/pessoas/theo'],
  ['J1a · sem responsável', 'responsavel=nenhum', '#/ajustes/pessoas/theo'],
  ['J1a · tirar da casa', '', '#/ajustes/pessoas/rafael/tirar'],
  ['J1a · passar a titularidade', '', '#/ajustes/pessoas/rafael/titularidade'],
  ['J1a · o que lembra da criança', '', '#/ajustes/pessoas/theo/lembra'],
  ['J2 · titular', '', '#/ajustes/regras'],
  ['J2 · sem a mensalidade', 'mensalidade=nao', '#/ajustes/regras'],
  ['J2 · morador', 'papel=morador', '#/ajustes/regras'],
  ['J2 · instalador', 'papel=instalador', '#/ajustes/regras'],
  ['J2a · chegar e sair', '', '#/ajustes/regras/chegar'],
  ['J2a · da instalação', '', '#/ajustes/regras/luz-sol'],
  ['J2 · regra sem resposta', 'falha=cortinas-sol', '#/ajustes/regras'],
  ['J2a · sem resposta', 'falha=cortinas-sol', '#/ajustes/regras/cortinas-sol'],
  ['J2a · sem descrição', 'regras=sem-descricao', '#/ajustes/regras/cortinas-sol'],
  ['J3 · titular', '', '#/ajustes/avisos'],
  ['J3 · morador', 'papel=morador', '#/ajustes/avisos'],
  ['J3 · morador com limites', 'papel=limites', '#/ajustes/avisos'],
  ['J4 · titular', '', '#/ajustes/consentimentos'],
  ['J4 · retirar', '', '#/ajustes/consentimentos/mordomo/retirar'],
  ['J4 · morador com limites', 'papel=limites', '#/ajustes/consentimentos'],
  ['J5 · nome do mordomo', '', '#/ajustes/mordomo'],
  ['J5 · morador com limites', 'papel=limites', '#/ajustes/mordomo'],
  ['J10 · titular', '', '#/ajustes/lembra'],
  ['J10 · corrigir', '', '#/ajustes/lembra/l1'],
  ['J10 · apagar tudo', '', '#/ajustes/lembra/tudo'],
  ['J10 · vazio', 'lembra=vazio', '#/ajustes/lembra'],
  ['J10 · morador com limites', 'papel=limites', '#/ajustes/lembra'],
  ['J6 · ativa', '', '#/ajustes/mensalidade'],
  ['J6 · cancelar', '', '#/ajustes/mensalidade/cancelar'],
  ['J6 · parada', 'mensalidade=parada', '#/ajustes/mensalidade'],
  ['J6 · sem', 'mensalidade=nao', '#/ajustes/mensalidade'],
  ['J7 · titular', '', '#/ajustes/central'],
  ['J7 · sem internet', 'rede=sem-internet', '#/ajustes/central'],
  ['J7 · instalador', 'papel=instalador', '#/ajustes/central'],
  ['J7 · precisa de atenção', 'central=atencao', '#/ajustes/central'],
  ['J9 · ambientes', '', '#/ajustes/ambientes'],
  ['J9 · renomear', '', '#/ajustes/ambientes/living'],
  ['J9 · criar', '', '#/ajustes/ambientes/criar'],
  ['J9 · nome em branco', '', '#/ajustes/ambientes/criar', ['#app .botao--principal']],
  ['J11 · montar a casa', 'papel=instalador', '#/ajustes/montar'],
  ['J11 · um ambiente', 'papel=instalador', '#/ajustes/montar/cozinha'],
  ['J11 · qual aparelho', 'papel=instalador', '#/ajustes/montar/cozinha/lugar'],
  ['J11 · pôr no lugar', 'papel=instalador', '#/ajustes/montar/cozinha/lugar/fumaca-cozinha'],
  ['J11 · adicionar', 'papel=instalador', '#/ajustes/montar/quarto-theo/adicionar'],
  ['J11 · ambiente vazio', 'papel=instalador', '#/ajustes/montar/quarto-theo'],
  ['J8 · entregar a casa', '', '#/ajustes/entregar'],
  ['J8 · confirmar', '', '#/ajustes/entregar/confirmar'],
  ['J8 · pedido feito', '', '#/ajustes/entregar/confirmar', ['#app .botao--perigo']],
  ['M · titular', '', '#/mordomo'],
  ['M · aberta no living', '', '#/mordomo/living', [['#app [name="texto"]', 'Apaga aqui.'], '#app form[data-acao="pedir"] button[type="submit"]']],
  ['M · ouvindo', '', '#/mordomo/ouvindo'],
  ['M · vazia', 'mordomo=vazia', '#/mordomo'],
  ['M · sem nome', 'mordomo=sem-nome', '#/mordomo'],
  ['M · a porta pede o sim', '', '#/mordomo', [['#app [name="texto"]', 'Destranca a porta da frente.'], '#app form[data-acao="pedir"] button[type="submit"]']],
  ['M · a cena pedida', '', '#/mordomo', [['#app [name="texto"]', 'Cria uma cena para ler no living.'], '#app form[data-acao="pedir"] button[type="submit"]']],
  ['M · a regra', '', '#/mordomo', [['#app [name="texto"]', 'Quando eu sair de casa, desliga o ar.'], '#app form[data-acao="pedir"] button[type="submit"]']],
  ['M · o convite', '', '#/mordomo', [['#app [name="texto"]', 'Convida o celular 11 98888 7766.'], '#app form[data-acao="pedir"] button[type="submit"]', ['#app [name="texto"]', 'Morador.'], '#app form[data-acao="pedir"] button[type="submit"]']],
  ['M · renomear', '', '#/mordomo', [['#app [name="texto"]', 'Chama o lavabo de Banheiro.'], '#app form[data-acao="pedir"] button[type="submit"]']],
  ['M · a foto', '', '#/mordomo', [['#app [name="texto"]', 'Quem está na porta?'], '#app form[data-acao="pedir"] button[type="submit"]']],
  ['M · o porquê', 'papel=morador', '#/mordomo'],
  ['M · o tempo e o que lembra', '', '#/mordomo', [['#app [name="texto"]', 'Vai chover amanhã?'], '#app form[data-acao="pedir"] button[type="submit"]', ['#app [name="texto"]', 'Gosto do living a 23 graus.'], '#app form[data-acao="pedir"] button[type="submit"]']],
  ['M · não entendeu', '', '#/mordomo', [['#app [name="texto"]', 'Deixa a sala gostosa.'], '#app form[data-acao="pedir"] button[type="submit"]']],
  ['M · fora da casa e o caminho', '', '#/mordomo', [['#app [name="texto"]', 'Me passa uma receita de bolo.'], '#app form[data-acao="pedir"] button[type="submit"]', ['#app [name="texto"]', 'Desliga a sirene.'], '#app form[data-acao="pedir"] button[type="submit"]']],
  ['M · não pode', 'papel=morador', '#/mordomo', [['#app [name="texto"]', 'Liga a regra de regar a varanda.'], '#app form[data-acao="pedir"] button[type="submit"]']],
  ['M · sem internet', 'rede=sem-internet', '#/mordomo'],
  ['M · a OpenAI fora do ar', 'mordomo=openai', '#/mordomo', [['#app [name="texto"]', 'Fecha a cortina do living.'], '#app form[data-acao="pedir"] button[type="submit"]']],
  ['M · sem a mensalidade', 'mensalidade=parada', '#/mordomo'],
  ['M · sem a mensalidade, morador', 'papel=morador&mensalidade=parada', '#/mordomo'],
  ['M · o consentimento', 'papel=morador&mordomo=sem-consentimento', '#/mordomo'],
  ['M · o consentimento, morador com limites', 'papel=limites&mordomo=sem-consentimento', '#/mordomo'],
  ['M · o Theo', 'papel=limites', '#/mordomo', [['#app [name="texto"]', 'Liga a TV da cozinha.'], '#app form[data-acao="pedir"] button[type="submit"]']],
  ['M · apagar a conversa', '', '#/mordomo/apagar'],
];
let conferidas = 0;
for (const [nome, q, rota, cliques = []] of TELAS) {
  for (const largura of [320, 390, 820]) for (const tema of ['dark', 'light']) {
    const p = await abrir(q, rota, { largura, tema });
    for (const c of cliques) { if (Array.isArray(c)) await p.fill(c[0], c[1]); else await p.click(c); await p.waitForTimeout(100); }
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

// ---------- Ajustes: os toques da árvore, o que cada papel encontra e os comandos ----------

const AJ = '#app .barra a[href="#/ajustes"]';
const h1 = async p => p.textContent('#app h1');
await toques('', '#/', [AJ, '#app a[href="#/ajustes/regras"]', '#app [data-oque="regra"][data-id="luz-sol"]'],
  async p => /A luz que segue o sol[\s\S]*Não/.test(await textos(p)), 'Desligar uma automação da instalação', 3);
await toques('', '#/', [AJ, '#app a[href="#/ajustes/convidar"]', ['#app [name="celular"]', '11 98888 7766'], '#app .botao--principal'],
  async p => (await h1(p)) === 'Pessoas' && /termina em\s*66/.test(await textos(p)), 'Convidar um morador', 4);
await toques('', '#/', [AJ, '#app a[href="#/ajustes/convidar"]', ['#app [name="celular"]', '11 98888 7755'], '#app [data-valor="limites"]', '#app .botao--principal'],
  async p => /termina em\s*55\s*Morador com limites/.test(await textos(p)), 'Convidar um morador com limites (titular)', 5);
await toques('', '#/', [AJ, '#app a[href="#/ajustes/pessoas"]', '#app [data-acao="compartilhar"]'],
  async p => /hóspedes/.test(await p.textContent('#anuncio')), 'Compartilhar o aviso para hóspedes e funcionários', 3);
await toques('', '#/', [AJ, '#app a[href="#/ajustes/pessoas"]', '#app a[href="#/ajustes/pessoas/rafael"]', '#app a[href="#/ajustes/pessoas/rafael/tirar"]', '#app .botao--perigo'],
  async p => (await h1(p)) === 'Pessoas' && !/Rafael/.test(await textos(p)), 'Tirar um morador', 5);
await toques('papel=morador&responsavel=rafael', '#/', [AJ, '#app a[href="#/ajustes/pessoas"]', '#app a[href="#/ajustes/pessoas/theo"]', '#app [data-oque="consentimento"]'],
  async p => /Não dado/.test(await textos(p)), 'Dar ou retirar o consentimento da criança (o pai)', 4);
await toques('', '#/', [AJ, '#app a[href="#/ajustes/mensalidade"]', '#app a[href="#/ajustes/mensalidade/cancelar"]', '#app .botao--perigo'],
  async p => /Sem mensalidade/.test(await textos(p)), 'Cancelar a mensalidade (titular)', 4);
await toques('', '#/', [AJ, '#app a[href="#/ajustes/avisos"]', '#app [data-tipo="cena"][data-canal="mensagem"]'],
  async p => (await p.getAttribute('#app [data-tipo="cena"][data-canal="mensagem"]', 'aria-checked')) === 'true', 'Escolher os avisos', 3);
await toques('', '#/', [AJ, '#app a[href="#/ajustes/avisos"]', '#app [data-horario="23:00-07:00"]'],
  async p => (await p.getAttribute('#app [data-horario="23:00-07:00"]', 'aria-pressed')) === 'true', 'Mudar o horário de silêncio (a árvore, DEC-174)', 3);
await toques('', '#/', [AJ, '#app a[href="#/ajustes/avisos"]', '#app [data-oque="lembrete"]'],
  async p => /Desligado/.test(await textos(p)), 'Desligar ou ligar o lembrete de testar a sirene (titular)', 3);
await toques('', '#/', [AJ, '#app a[href="#/ajustes/lembra"]'],
  async p => /Gosta da sala a 23 graus/.test(await textos(p)), 'Ver o que o mordomo lembra', 2);
await toques('', '#/', [AJ, '#app a[href="#/ajustes/lembra"]', '#app [data-oque="lembra-apagar"][data-id="l1"]'],
  async p => !/Gosta da sala a 23 graus/.test(await textos(p)), 'Apagar um item do que o mordomo lembra', 3);
await toques('', '#/', [AJ, '#app a[href="#/ajustes/entregar"]', '#app a[href="#/ajustes/entregar/confirmar"]', '#app .botao--perigo'],
  async p => /Pedido feito/.test(await textos(p)), 'Entregar a casa', 4);
// O nome escrito fica fora da conta, como no renomear do aparelho (a árvore: "mais o nome")
{
  const p = await abrir('', '#/');
  let n = 0;
  for (const s of [AJ, '#app a[href="#/ajustes/ambientes"]', '#app a[href="#/ajustes/ambientes/living"]']) { await p.click(s); n++; await p.waitForTimeout(100); }
  await p.fill('#app [name="valor"]', 'Sala de estar');
  await p.click('#app .botao--principal'); n++; await p.waitForTimeout(100);
  if (!/Sala de estar/.test(await textos(p)) || n !== 4) falha(`Renomear um ambiente: ${n} toques, a árvore diz 4`);
  else ok('Renomear um ambiente: 4 toques, mais o nome');
  await p.goto(`${BASE}?#/ajustes/ambientes`); await p.waitForSelector('#app h1');
  n = 0;
  for (const s of [AJ, '#app a[href="#/ajustes/ambientes"]', '#app a[href="#/ajustes/ambientes/criar"]']) { await p.click(s); n++; await p.waitForTimeout(100); }
  await p.fill('#app [name="valor"]', 'Escritório');
  await p.click('#app .botao--principal'); n++; await p.waitForTimeout(100);
  if (!/Escritório/.test(await textos(p)) || n !== 4) falha(`Criar um ambiente: ${n} toques, a árvore diz 4`);
  else ok('Criar um ambiente (titular): 4 toques, mais o nome');
  await p.close();
}
await toques('papel=instalador', '#/', [AJ, '#app a[href="#/ajustes/montar"]', '#app a[href="#/ajustes/montar/quarto-theo"]', '#app a[href="#/ajustes/montar/quarto-theo/adicionar"]', '#app [data-modelo="AVX-Touchpad"]'],
  async p => /AVX-Touchpad/.test(await textos(p)), 'Adicionar um aparelho (instalador)', 5);
await toques('papel=instalador', '#/', [AJ, '#app a[href="#/ajustes/montar"]', '#app a[href="#/ajustes/montar/cozinha"]', '#app a[href="#/ajustes/montar/cozinha/lugar"]', '#app a[href="#/ajustes/montar/cozinha/lugar/fumaca-cozinha"]', '#app .gemeo'],
  async p => !/Fora do lugar/.test(await textos(p)), 'Pôr um aparelho no lugar (a árvore, DEC-174)', 6);
{
  const p = await abrir('papel=limites', '#/ajustes');
  const t = await textos(p);
  if (/Pessoas|Regras|Mensalidade|A Central|Entregar|Convidar/.test(t)) falha('o morador com limites vê Pessoas, Regras, a Mensalidade, a Central, Entregar ou Convidar');
  await p.goto(`${BASE}?papel=limites#/ajustes/consentimentos`); await p.waitForSelector('#app h1');
  if (await p.$('#app [data-oque="consentimento"], #app a[href*="retirar"]')) falha('o morador com limites muda o consentimento, que é do responsável (DEC-072)');
  await p.goto(`${BASE}?papel=limites#/ajustes/lembra`); await p.waitForSelector('#app h1');
  if (/Apagar/.test(await textos(p))) falha('o morador com limites apaga o que o mordomo lembra (DEC-087)');
  await p.goto(`${BASE}?papel=limites#/ajustes/pessoas`); await p.waitForSelector('#app h1');
  if ((await h1(p)) !== 'Ajustes') falha('o morador com limites abre Pessoas pelo endereço');
  await p.close();
}
{
  const p = await abrir('papel=morador', '#/ajustes');
  const t = await textos(p);
  if (/Mensalidade|A Central|Entregar|Ambientes/.test(t)) falha('o morador vê a Mensalidade, a Central, Entregar ou Ambientes, que são da titular');
  await p.goto(`${BASE}?papel=morador#/ajustes/convidar`); await p.waitForSelector('#app h1');
  if (await p.$('#app [data-valor="limites"]')) falha('o morador convida um morador com limites, que é da titular (DEC-156)');
  await p.goto(`${BASE}?papel=morador#/ajustes/regras`); await p.waitForSelector('#app h1');
  if (await p.$('#app [data-oque="regra"]')) falha('o morador liga ou desliga uma regra, que é só ler para ele');
  // A regra sem resposta não se liga nem se salva, e a sem descrição diz isso (DEC-214)
  await p.goto(`${BASE}?falha=cortinas-sol#/ajustes/regras`); await p.waitForSelector('#app h1');
  if (await p.$('#app [data-oque="regra"][data-id="cortinas-sol"]') || !/Sem resposta/.test(await textos(p))) falha('a regra sem resposta ainda liga e desliga');
  await p.goto(`${BASE}?falha=cortinas-sol#/ajustes/regras/cortinas-sol`); await p.waitForSelector('#app h1');
  if (await p.$('#app [data-oque="regra"]')) falha('a regra sem resposta ainda tem Salvar');
  await p.goto(`${BASE}?regras=sem-descricao#/ajustes/regras/cortinas-sol`); await p.waitForSelector('#app h1');
  if (!/Sem descrição/.test(await textos(p))) falha('a regra sem descrição mostra o quando vazio');
  await p.goto(`${BASE}?papel=morador#/ajustes/pessoas/theo`); await p.waitForSelector('#app h1');
  if (!/não está aqui/.test(await textos(p))) falha('o morador abre a criança de quem não é o responsável (DEC-173)');
  await p.goto(`${BASE}?papel=morador#/ajustes/pessoas`); await p.waitForSelector('#app h1');
  if (await p.$('#app [data-oque="cancelar-convite"]') || !(await p.$('#app [data-oque="reenviar-convite"]'))) falha('o morador cancela o convite em vez de reenviar o próprio');
  await p.close();
}
{
  const p = await abrir('papel=instalador', '#/ajustes');
  const t = await textos(p);
  if (!/Montar a casa/.test(t) || /Pessoas|Mensalidade|Consentimentos|Nome do mordomo|Entregar/.test(t)) falha('o instalador não vê o Montar a casa, ou vê o que é da família');
  await p.goto(`${BASE}?papel=instalador#/ajustes/central`); await p.waitForSelector('#app h1');
  if (!/Temperatura[\s\S]*°C/.test(await textos(p))) falha('o instalador não vê os sinais técnicos da Central (DEC-030)');
  await p.close();
}
{
  const p = await abrir('', '#/ajustes/montar');
  if ((await h1(p)) !== 'Ajustes') falha('a titular abre o Montar a casa, que é só do instalador (DEC-116)');
  await p.goto(`${BASE}?#/ajustes/central`); await p.waitForSelector('#app h1');
  if (/°C|2026\.12/.test(await textos(p))) falha('a titular vê os números técnicos da Central, em vez do resumo simples');
  await p.goto(`${BASE}?central=atencao#/ajustes/central`); await p.waitForSelector('#app h1');
  if (!/Precisa de atenção[\s\S]*Pouco espaço[\s\S]*Quente/.test(await textos(p))) falha('a titular não vê o alerta da Central com pouco espaço e quente (DEC-212)');
  else ok('a titular vê o alerta da Central com pouco espaço e quente');
  await p.close();
}
{
  const p = await abrir('', '#/ajustes/convidar');
  await p.fill('#app [name="celular"]', '11 9'); await p.click('#app .botao--principal'); await p.waitForTimeout(100);
  if (!/faltam dígitos/.test(await textos(p)) || (await p.inputValue('#app [name="celular"]')) !== '11 9') falha('o número errado no convite não diz o que falta, ou perde o que foi escrito');
  else ok('o número errado no convite diz o que falta, sem perder o que foi escrito');
  await p.close();
}
await toques('', '#/', [AJ, '#app a[href="#/ajustes/pessoas"]', '#app a[href="#/ajustes/pessoas/theo"]', '#app [data-oque="responsavel"][data-quem="rafael"]'],
  async p => !(await p.$('#app [data-oque="consentimento"]')) && /Quem dá e retira é o Rafael/.test(await textos(p)), 'Marcar o pai como responsável pela criança (titular)', 4);
{
  const p = await abrir('', '#/ajustes/pessoas/theo');
  await p.click('#app [data-ambiente="cozinha"]'); await p.click('#app .botao--principal'); await p.waitForTimeout(100);
  await p.goto(`${BASE}?#/ajustes/pessoas/theo`); await p.waitForSelector('#app h1');
  if ((await p.getAttribute('#app [data-ambiente="cozinha"]', 'aria-checked')) !== 'true') falha('liberar um ambiente para a criança não salva');
  else ok('a titular libera um ambiente para o morador com limites');
  await p.close();
}
{
  const p = await abrir('', '#/ajustes/mordomo');
  await p.fill('#app [name="valor"]', 'Aurora'); await p.click('#app .botao--principal'); await p.waitForTimeout(100);
  if (!/Aurora/.test(await textos(p))) falha('o nome novo do mordomo não aparece em Ajustes');
  else ok('o nome do mordomo muda e aparece em Ajustes');
  await p.close();
}
{
  const p = await abrir('', '#/ajustes/entregar/confirmar');
  await p.click('#app .botao--perigo'); await p.waitForTimeout(100);
  await p.click('#app .botao--principal'); await p.waitForTimeout(100);
  if (!/Pedir para entregar a casa/.test(await textos(p))) falha('desistir de entregar a casa não volta ao começo');
  else ok('pedir e desistir de entregar a casa');
  await p.close();
}

// ---------- O mordomo: os toques e as frases da árvore, o que cada papel encontra ----------

const ENVIAR = '#app form[data-acao="pedir"] button[type="submit"]';
const CAMPO = '#app [name="texto"]';
await toques('', '#/', ['#app .topo a[href="#/mordomo"]'], async p => (await h1(p)) === 'Íris', 'Abrir o mordomo de qualquer tela', 1);
await toques('', '#/ambiente/living', ['#app .topo a[href="#/mordomo/living"]', [CAMPO, 'Apaga aqui.'], ENVIAR],
  async p => /Apaguei a luz do living/.test(await textos(p)), 'Pedir ao mordomo, aberto no ambiente (1 toque e a frase)', 3);
await toques('', '#/mordomo', [[CAMPO, 'Apaga a luz do living.'], ENVIAR, '#app [data-valor="desfazer"] >> nth=-1'],
  async p => /Desfeito/.test(await textos(p)), 'Desfazer o que o mordomo fez (1 toque)', 3);
await toques('', '#/mordomo', [[CAMPO, 'Destranca a porta da frente.'], ENVIAR, '#app .fala .botao--principal'],
  async p => /Destranquei a porta da frente/.test(await textos(p)), 'A porta pelo mordomo: o pedido e o sim', 3);
await toques('', '#/', ['#app .topo a[href="#/mordomo"]', '#app a[href="#/mordomo/apagar"]', '#app .botao--perigo'],
  async p => /Peça em uma frase/.test(await textos(p)), 'Apagar a conversa', 3);
await toques('', '#/mordomo', ['#app a[href="#/mordomo/ouvindo"]', '#app [data-acao="voz"]'],
  async p => /Apaguei a luz do living/.test(await textos(p)), 'Falar com o mordomo (a voz simulada)', 2);
{
  const p = await abrir('papel=instalador', '#/mordomo');
  if ((await h1(p)) === 'Íris' || await p.$('#app form[data-acao="pedir"]')) falha('o instalador abre o mordomo pelo endereço');
  await p.close();
}
{
  const p = await abrir('papel=morador', '#/mordomo');
  if (/Liga a cena Jantar/.test(await textos(p))) falha('o morador vê a conversa da titular (cada pessoa vê só a dela, DEC-169)');
  await p.fill(CAMPO, 'Por que a cortina da suíte fechou?'); await p.click(ENVIAR); await p.waitForTimeout(150);
  if (/Marina/.test(await textos(p))) falha('o mordomo diz ao morador quem pediu (DEC-044)');
  await p.close();
}
{
  const p = await abrir('papel=limites&mordomo=sem-consentimento', '#/mordomo');
  if (await p.$('#app [data-acao="consentir-mordomo"]')) falha('o morador com limites autoriza o mordomo sozinho (DEC-072, DEC-167)');
  await p.close();
}
{
  const p = await abrir('papel=morador&mordomo=sem-consentimento', '#/mordomo');
  await p.click('#app [data-acao="consentir-mordomo"]'); await p.waitForTimeout(150);
  if (!(await p.$('#app form[data-acao="pedir"]'))) falha('depois de autorizar, o mordomo não atende');
  else ok('cada pessoa autoriza o mordomo por si, e ele passa a atender');
  await p.close();
}
{
  const p = await abrir('', '#/mordomo');
  await p.fill(CAMPO, 'Quem está na porta?'); await p.click(ENVIAR); await p.waitForTimeout(150);
  const com = await p.$('#app .foto');
  await p.goto(`${BASE}?#/cenas`); await p.waitForSelector('#app h1');
  await p.goto(`${BASE}?#/mordomo`); await p.waitForSelector('#app h1');
  if (await p.$('#app .foto')) falha('a foto do mordomo volta depois de sair da conversa (DEC-070)');
  await p.fill(CAMPO, 'Vai chover amanhã?'); await p.click(ENVIAR); await p.waitForTimeout(150);
  if (!com || await p.$('#app .foto')) falha('a foto do mordomo não aparece, ou continua depois da fala seguinte (DEC-070)');
  else ok('a foto de agora aparece na resposta e some na fala seguinte');
  await p.goto(`${BASE}?#/mordomo`); await p.waitForSelector('#app h1');
  await p.click(ENVIAR); await p.waitForTimeout(150);
  if (!/Escreva ou fale o pedido/.test(await textos(p))) falha('o pedido em branco não diz o que falta');
  else ok('o pedido em branco diz o que falta');
  await p.close();
}
{
  const p = await abrir('papel=morador', '#/mordomo');
  await p.fill(CAMPO, 'Desliga a sirene.'); await p.click(ENVIAR); await p.waitForTimeout(150);
  if (/é com você/.test(await textos(p))) falha('o mordomo diz ao morador que desligar a sirene é com ele, que é da titular (DEC-154)');
  await p.close();
}
{
  const p = await abrir('', '#/ajustes/mordomo');
  await p.fill('#app [name="valor"]', '<img src=x onerror="window.xss=1">'); await p.click('#app .botao--principal'); await p.waitForTimeout(150);
  await p.goto(`${BASE}?#/mordomo`); await p.waitForSelector('#app h1');
  if (await p.evaluate(() => window.xss || document.querySelector('#app .fala img'))) falha('o nome do mordomo entra na conversa como HTML');
  else ok('o nome do mordomo aparece na conversa como texto');
  await p.close();
}
{
  const p = await abrir('rede=sem-internet', '#/mordomo');
  if (await p.$('#app form[data-acao="pedir"]') || !/Liga a cena Jantar/.test(await textos(p))) falha('sem internet, a conversa antiga some ou a entrada continua');
  await p.close();
}

// ---------- 4. A entrada pela Central de verdade (DEC-198, DEC-199, DEC-201) ----------
// Uma Central falsa responde nos dois caminhos (o nome da Central, dentro de casa, e o portão), com o mesmo contrato
// da porta da integração (central/integracao/custom_components/avx/porta.py). Nada sai para a rede.

const CENTRAL_DIRETA = 'https://avx-0142.casa.avxautomacao.com.br:8124/avx/v1';
const PORTAO = 'https://app.avxautomacao.com.br/portao/AVX-0142/avx/v1';
const ESTADO_FALSO = {
  casa: { nome: 'Cobertura' }, pessoa: { nome: 'Lúcia', papel: 'morador' }, rede: 'casa', mensalidade: true,
  avisos: [], silencio: [], agiu: [], favoritas: [], favoritasDaCasa: true, favoritasDaPessoa: [], ambientes: [], cenas: [],
  seguranca: { portas: [], alarme: { estado: 'desarmado' }, cameras: [], sensores: [], sirene: 'ligada', fotoAutorizada: false },
  // Os ajustes no formato inteiro que a integração devolve (_ajustes, central/integracao): as pessoas e os convites; o que
  // ainda não tem tabela vem vazio
  ajustes: { eu: 'lucia', mensalidade: 'ativa', mordomo: 'Alma', central: { codigo: 'AVX-0142', internet: true },
    avisos: { silencio: ['22:00', '07:00'] }, consentimentos: {}, lembra: [], regras: [], entrega: null,
    pessoas: [{ id: 'bia', nome: 'Bia', papel: 'titular' }, { id: 'lucia', nome: 'Lúcia', papel: 'morador' }],
    convites: [{ id: 'c1', final: '61', papel: 'morador', por: 'lucia', porNome: 'Lúcia', vence: '2026-12-13T10:00:00-03:00' }] },
  mordomo: { nome: 'Alma', situacao: 'sem-consentimento', conversa: [] },
};
// Cada celular do teste dá uma resposta da Central (inventados)
const RESPOSTAS = {
  '48999990003': { ok: true, chave: 'chave-do-teste' },
  '48999990030': { ok: false, motivo: 'O código não confere. Confira o celular e o código e tente de novo.', por: 'codigo' },
  '48999990031': { ok: false, motivo: 'Foram muitas tentativas. Espere 15 minutos e tente de novo.', por: 'espera' },
  '48999990032': { ok: false, motivo: 'O acesso de fora precisa da mensalidade. Entre de dentro de casa.', por: 'mensalidade' },
  '48999990033': { ok: false, motivo: 'Esta entrada é feita dentro de casa, na rede da casa.', por: 'dentro' },
};
const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'Authorization, Content-Type', 'access-control-allow-methods': 'GET, POST' };

async function abrirReal(rota, { largura = 390, tema = 'dark', iphone = false, semCentral = false, guardada = null, deFora = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width: largura, height: 844 }, colorScheme: tema,
    ...(iphone ? { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' } : {}) });
  const p = await ctx.newPage();
  p.erros = []; p.chamadas = [];
  p.on('pageerror', e => p.erros.push(e.message));
  const atender = async rt => {
    const q = rt.request();
    p.chamadas.push(q.url());
    if (q.method() === 'OPTIONS') return rt.fulfill({ status: 204, headers: CORS });
    if (semCentral) return rt.abort('connectionrefused');
    // deFora: fora de casa (o nome da Central não chega) e a casa sem a mensalidade: o portão recusa de fora
    if (deFora && q.url().startsWith(CENTRAL_DIRETA)) return rt.abort('connectionrefused');
    if (deFora && q.headers().authorization === 'Bearer chave-do-teste' && !q.url().endsWith('/entrar')) {
      return rt.fulfill({ status: q.url().endsWith('/ouvir') ? 403 : 200, headers: { ...CORS, 'content-type': 'application/json' },
        body: JSON.stringify({ ok: false, motivo: 'O acesso de fora precisa da mensalidade.', por: 'fora' }) });
    }
    const json = (status, corpo) => rt.fulfill({ status, headers: { ...CORS, 'content-type': 'application/json' }, body: JSON.stringify(corpo) });
    const url = q.url();
    if (url.endsWith('/entrar')) return json(200, RESPOSTAS[JSON.parse(q.postData()).celular] || RESPOSTAS['48999990030']);
    if (url.endsWith('/ouvir')) return rt.fulfill({ status: 200, headers: { ...CORS, 'content-type': 'text/plain' }, body: '.\n' });
    if (q.headers().authorization !== 'Bearer chave-do-teste') return json(401, { ok: false, motivo: 'Entre de novo com o seu celular.', entrar: true });
    return json(200, url.endsWith('/pedido/estado') ? { ok: true, estado: ESTADO_FALSO } : { ok: true });
  };
  await p.route(CENTRAL_DIRETA + '/**', atender);
  await p.route(PORTAO + '/**', atender);
  if (guardada) await p.addInitScript(g => localStorage.setItem('avx.entrada', JSON.stringify(g)), guardada);
  await p.goto(`${BASE}?central=real${rota}`);
  await p.waitForSelector('#app h1');
  p.fechar = () => ctx.close();
  return p;
}
const LINK = '#/entrar/convite/AVX-0142/482917';
const ENTRAR = '#app form[data-acao="entrar"] button[type="submit"]';
async function entrarCom(p, celular) {
  await p.fill('#app [name="celular"]', celular); await p.click(ENTRAR);
  await p.waitForFunction(() => !/Conferindo/.test(document.querySelector('#app').textContent));
}
async function conferirTela(nome, abrirA) {
  for (const largura of [320, 390, 820]) for (const tema of ['dark', 'light']) {
    const p = await abrirA({ largura, tema });
    const r = [...await p.evaluate(CONFERIR), ...p.erros];
    if (r.length) falha(`${nome} (${largura}, ${tema}): ${[...new Set(r)].join('; ')}`);
    await p.fechar();
  }
}

{
  const p = await abrirReal(LINK);
  const t = await textos(p);
  const endereco = await p.evaluate(() => location.href);
  if ((await p.textContent('#app h1')) !== 'Entrar na casa' || !/Pelo convite/.test(t) || (await p.inputValue('#app [name="codigo"]')) !== '482917') falha('o link não abre a entrada com o código preenchido');
  else if (/482917|AVX-0142/.test(endereco)) falha('o código do link continua no endereço (DEC-198)');
  else if (/Cobertura|Marina/.test(t)) falha('a entrada mostra a casa antes de a Central conferir');
  else ok('o link abre a entrada com o código, e o endereço fica limpo');
  // 2 toques depois do link: o celular e entrar (DEC-198)
  await entrarCom(p, '(48) 99999-0003');
  const guardado = await p.evaluate(() => localStorage.getItem('avx.entrada'));
  if ((await p.textContent('#app h1')) === 'Entrar na casa' || !/Cobertura/.test(await textos(p))) falha('entrar com o celular certo não leva à casa');
  else if (guardado !== JSON.stringify({ central: 'AVX-0142', chave: 'chave-do-teste' })) falha(`o celular guarda mais do que o código da Central e a chave: ${guardado}`);
  else ok('entrar pelo link: 2 toques, e o celular guarda só o código da Central e a chave');
  if (!p.chamadas.some(u => u.startsWith(CENTRAL_DIRETA))) falha('a entrada não tentou primeiro a Central dentro de casa');
  if (p.erros.length) falha(`erro na entrada: ${p.erros.join('; ')}`);
  await p.fechar();
}
for (const [celular, nome, espera] of [
  ['48999990030', 'o código não confere', /O código não confere.*Confira o celular/],
  ['48999990031', 'muitas tentativas', /Espere 15 minutos/],
  ['48999990032', 'pelo portão sem a mensalidade', /O acesso de fora precisa da mensalidade/],
  ['48999990033', 'o morador com limites pelo portão', /O seu código continua valendo/]]) {
  const p = await abrirReal(LINK);
  await entrarCom(p, celular);
  const t = await textos(p);
  if (!espera.test(t) || (await p.evaluate(() => localStorage.getItem('avx.entrada')))) falha(`a entrada não diz o que fazer quando ${nome}`);
  else ok(`a entrada diz o que fazer quando ${nome}`);
  if (celular !== '48999990030') {
    await p.click('#app [data-acao="entrada-voltar"]');
    if (!(await p.$('#app [name="celular"]'))) falha(`"Voltar à entrada" não volta ao celular (${nome})`);
  }
  await p.fechar();
}
{
  const p = await abrirReal(LINK, { semCentral: true });
  await entrarCom(p, '48999990003');
  const t = await textos(p);
  const tentou = [CENTRAL_DIRETA, PORTAO].every(c => p.chamadas.some(u => u.startsWith(c)));
  if (!/A Central da casa não respondeu/.test(t) || !(await p.$('#app [data-acao="entrada-tentar"]'))) falha('sem a Central, a entrada não diz para tentar de novo');
  else if (!tentou) falha('sem resposta dentro de casa, a entrada não tenta o portão');
  else ok('sem a Central, a entrada tenta os dois caminhos e diz para tentar de novo');
  await p.fechar();
}
{
  const p = await abrirReal('#/');
  const t = await textos(p);
  if (!/Abra o link da mensagem/.test(t) || await p.$('#app input') || await p.$('#app .botao--principal')) falha('sem o link, a entrada não é só a orientação (DEC-199)');
  else ok('sem o link, só a orientação, sem campo (a variante A, DEC-199)');
  await p.fechar();
}
{
  const p = await abrirReal(LINK, { iphone: true });
  await entrarCom(p, '48999990003');
  const t = await textos(p);
  if (!/Boas-vindas, Lúcia/.test(t) || !/Adicionar à Tela de Início/.test(t)) falha('no iPhone, a entrada não lembra da Tela de Início');
  else {
    await p.click('#app [data-acao="entrada-casa"]'); await p.waitForTimeout(100);
    if ((await p.textContent('#app h1')) === 'Boas-vindas, Lúcia') falha('"Ir para a casa" não leva à casa');
    else ok('no iPhone, o lembrete da Tela de Início, e depois a casa');
  }
  await p.fechar();
}
{
  const p = await abrirReal('#/', { guardada: { central: 'AVX-0142', chave: 'chave-velha' } });
  if (!/Abra o link da mensagem/.test(await textos(p)) || await p.evaluate(() => localStorage.getItem('avx.entrada'))) falha('a entrada que deixou de valer não sai do celular');
  else ok('a entrada que deixou de valer sai do celular e volta a orientação');
  await p.fechar();
}
{
  const p = await abrirReal('#/', { guardada: { central: 'AVX-0142', chave: 'chave-do-teste' } });
  if (!/Cobertura/.test(await textos(p))) falha('com a entrada guardada, o app não abre direto na casa');
  else ok('com a entrada guardada, o app abre direto na casa');
  await p.fechar();
}
await conferirTela('Entrada · pelo convite', o => abrirReal(LINK, o));
await conferirTela('Entrada · não confere', async o => { const p = await abrirReal(LINK, o); await entrarCom(p, '48999990030'); return p; });
await conferirTela('Entrada · espera', async o => { const p = await abrirReal(LINK, o); await entrarCom(p, '48999990031'); return p; });
await conferirTela('Entrada · sem a Central', async o => { const p = await abrirReal(LINK, { ...o, semCentral: true }); await entrarCom(p, '48999990003'); return p; });
await conferirTela('Entrada · entrou no iPhone', async o => { const p = await abrirReal(LINK, { ...o, iphone: true }); await entrarCom(p, '48999990003'); return p; });
await conferirTela('Entrada · sem o link', o => abrirReal('#/', o));
if (capturas) {
  for (const [nome, preparar] of [['entrada-convite', null], ['entrada-nao-confere', '48999990030'], ['entrada-sem-central', 'sem'], ['entrada-entrou-iphone', 'iphone'], ['entrada-sem-link', 'link']]) {
    for (const [largura, tema] of [[390, 'dark'], [390, 'light'], [820, 'dark'], [820, 'light']]) {
      const p = await abrirReal(preparar === 'link' ? '#/' : LINK, { largura, tema, semCentral: preparar === 'sem', iphone: preparar === 'iphone' });
      if (preparar && preparar !== 'link') await entrarCom(p, preparar === '48999990030' ? preparar : '48999990003');
      await p.screenshot({ path: path.join(capturas, `${nome}-${largura}-${tema === 'dark' ? 'escuro' : 'claro'}.jpg`), quality: 80, fullPage: true });
      await p.fechar();
    }
  }
}

{
  // A entrada guardada que já não vale não derruba o link novo (quem foi tirado e recebeu outro convite)
  const p = await abrirReal(LINK, { guardada: { central: 'AVX-0142', chave: 'chave-velha' } });
  await p.waitForTimeout(300);
  if (!(await p.$('#app [name="celular"]'))) falha('com uma entrada velha guardada, o link novo cai na tela sem o link');
  else {
    await entrarCom(p, '48999990003');
    if (!/Cobertura/.test(await textos(p))) falha('com uma entrada velha guardada, o link novo não leva à casa');
    else ok('a entrada velha guardada não derruba o link novo');
  }
  await p.fechar();
}
{
  // A recusa de fora (sem a mensalidade) não tira a entrada do celular: de volta em casa, ela vale
  const p = await abrirReal('#/', { guardada: { central: 'AVX-0142', chave: 'chave-do-teste' }, deFora: true });
  await p.waitForTimeout(1500);                   // o ouvir também tenta e recebe a recusa de fora
  const t = await textos(p);
  if (!(await p.evaluate(() => localStorage.getItem('avx.entrada')))) falha('a recusa de fora apagou a entrada do celular');
  else if (/Abra o link da mensagem/.test(t)) falha('a recusa de fora voltou à tela sem o link');
  else if (!/mensalidade/.test(t)) falha('a recusa de fora não diz que o acesso de fora precisa da mensalidade');
  else ok('a recusa de fora diz o motivo e a entrada fica no celular');
  await p.fechar();
}

// A CentralReal sozinha, sem o navegador: o comando sem resposta não vai de novo pelo outro caminho, a pergunta leve
// vai, e a recusa de fora não prende o caminho (DEC-201)
{
  const { CentralReal } = await import(new URL('../js/central.js', import.meta.url).href);
  const chamadas = [];
  let regra = () => 'ok';
  const buscar = (url, op) => {
    chamadas.push(url);
    const r = regra(url);
    if (r === 'pendura') return new Promise((_, nao) => op.signal.addEventListener('abort', () => nao(new DOMException('abortado', 'AbortError'))));
    if (r === 'recusa') return Promise.reject(new TypeError('sem ligação'));
    const corpo = r === 'fora' ? { ok: false, motivo: 'O acesso de fora precisa da mensalidade.', por: 'fora' } : { ok: true, estado: {} };
    return Promise.resolve(new Response(JSON.stringify(corpo), { status: 200, headers: { 'content-type': 'application/json' } }));
  };
  const c = new CentralReal('AVX-0142', 'chave', { buscar, prazo: 20, prazoComando: 40 });
  let saiu = false; c.saiu = () => { saiu = true; };
  const portao = () => chamadas.filter(u => u.includes('/portao/')).length;

  await c.estado();                                                  // acha o caminho de dentro
  regra = u => (u.includes('/portao/') ? 'ok' : 'pendura');
  chamadas.length = 0;
  const r = await c.porta('porta-entrada', true);
  if (r.ok || portao()) falha('o comando sem resposta foi mandado de novo pelo portão');
  else ok('o comando sem resposta não vai de novo pelo outro caminho');

  chamadas.length = 0;
  await c.estado();
  if (!portao() || c.via !== 1) falha('a pergunta leve sem resposta não tenta o portão');
  else ok('a pergunta leve sem resposta tenta o portão');

  regra = u => (u.includes('/portao/') ? 'fora' : 'recusa');
  c.via = 1;
  const f = await c.pedido('estado', []);
  if (f.por !== 'fora' || saiu || c.chave !== 'chave' || c.via !== 1) falha('a recusa de fora apaga a chave ou muda o caminho');
  regra = u => (u.includes('/portao/') ? 'fora' : 'ok');
  const d = await c.pedido('estado', []);
  if (!d.ok || c.via !== 0) falha('com a recusa de fora, o app não volta ao caminho de dentro');
  else if (!saiu) ok('a recusa de fora não prende o portão nem apaga a entrada');
  c.largar();
}

// ---------- 5. A cena de entrega guardada sem um aparelho (DEC-198) ----------
{
  const p = await abrir('papel=instalador&falha=clima-suite', '#/cenas/criar');
  await p.fill('#app [name="nome"]', 'Chegar');
  await p.click('#app form .botao--principal'); await p.waitForTimeout(150);
  const t = await textos(p);
  const estado = await p.textContent('#app [data-id="clima-suite"] .interruptor__estado');
  if ((await p.textContent('#app h1')) !== 'Mudar a cena' || !/Guardada sem 1 aparelho/.test(t) || !/sem o clima da suíte: ele não disse em que modo está/.test(t)) falha('a C2 não avisa o aparelho que ficou de fora da cena de entrega');
  else if (!/fora da cena/.test(estado) || (await p.textContent('#app form .botao--principal')).trim() !== 'Salvar de novo') falha('o aparelho de fora não diz em palavra que ficou fora da cena, ou falta o "Salvar de novo"');
  else ok('a cena de entrega guardada sem o clima avisa qual ficou de fora e o que fazer');
  const r = await p.evaluate(CONFERIR);
  if (r.length) falha(`C2 · guardada sem um aparelho: ${r.join('; ')}`);
  if (capturas) for (const [largura, tema] of [[390, 'dark'], [390, 'light']]) {
    await p.setViewportSize({ width: largura, height: 844 }); await p.emulateMedia({ colorScheme: tema });
    await p.screenshot({ path: path.join(capturas, `c2-de-fora-${largura}-${tema === 'dark' ? 'escuro' : 'claro'}.jpg`), quality: 80, fullPage: true });
  }
  await p.goto(`${BASE}?papel=instalador&falha=clima-suite#/cenas`); await p.waitForSelector('#app h1');
  await p.close();
}
{
  const p = await abrir('falha=clima-suite', '#/cenas/criar');
  await p.fill('#app [name="nome"]', 'Calor');
  await p.click('#app form .botao--principal'); await p.waitForTimeout(150);
  if (/Guardada sem/.test(await textos(p))) falha('a cena da família avisa um aparelho de fora, mas ela guarda qualquer aparelho');
  else ok('a cena da família guarda o clima sem aviso');
  await p.close();
}

// Os Ajustes e as Pessoas com a Central de verdade: abrem sem erro, com o reenviar do próprio convite
for (const rota of ['#/ajustes', '#/ajustes/pessoas', '#/ajustes/central']) {
  const p = await abrirReal(rota, { guardada: { central: 'AVX-0142', chave: 'chave-do-teste' } });
  await p.waitForTimeout(150);
  const t = await textos(p);
  const r = [...await p.evaluate(CONFERIR), ...p.erros];
  if (r.length) falha(`${rota} com a Central de verdade: ${[...new Set(r)].join('; ')}`);
  else if (rota === '#/ajustes' && !/Pessoas/.test(t)) falha('os Ajustes com a Central de verdade não mostram as Pessoas');
  else if (rota === '#/ajustes/pessoas' && !/termina em 61/.test(t)) falha('as Pessoas com a Central de verdade não mostram o convite');
  else ok(`${rota} abre com a Central de verdade`);
  await p.fechar();
}

await browser.close();
servidor.close();
if (falhas) { console.log(`\n${falhas} problema(s).`); process.exit(1); }
console.log('\nAs telas do App AVX estão conferidas.');
