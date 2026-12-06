// Confere o App AVX sem navegador: roda em todo PR que mexe em app/ (Action "Conferir o App AVX").
//   node app/testes/conferir.mjs            (precisa de internet para baixar os arquivos do avxautomacao)
//   node app/testes/conferir.mjs --sem-rede (pula a comparação com o avxautomacao)
// O que confere:
//   - as cópias do design (app/design/) são iguais às do avxautomacao no commit de design/ORIGEM.md (o avxautomacao é a
//     única fonte dos tokens e dos componentes, ADR 0004);
//   - o app.css e o JavaScript não têm cor, tamanho nem tempo soltos: só var(--...) dos tokens;
//   - o service worker guarda todas as telas (todo arquivo de js/ e de design/ está na lista dele);
//   - nada parecido com senha, chave ou token.
import fs from 'node:fs'; import path from 'node:path';

const app = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const semRede = process.argv.includes('--sem-rede');
let falhas = 0;
const falha = m => { falhas++; console.log('✗ ' + m); };
const ok = m => console.log('✓ ' + m);
const ler = f => fs.readFileSync(path.join(app, f), 'utf8');
const todos = (d, ext) => fs.readdirSync(path.join(app, d), { withFileTypes: true }).flatMap(e =>
  e.isDirectory() ? todos(path.join(d, e.name), ext) : (ext.some(x => e.name.endsWith(x)) ? [path.join(d, e.name)] : []));

// 1. As cópias do design
const origem = ler('design/ORIGEM.md');
const commit = (origem.match(/Commit de origem: `([0-9a-f]{7,40})`/) || [])[1];
const pares = [...origem.matchAll(/^\| `([^`]+)` \| `([^`]+)`/gm)].map(m => [m[1], m[2]]);
if (!commit || !pares.length) falha('design/ORIGEM.md sem o commit ou sem a tabela das cópias');
else if (semRede) console.log('· a comparação com o avxautomacao foi pulada (--sem-rede)');
else {
  for (const [aqui, la] of pares) {
    const r = await fetch(`https://raw.githubusercontent.com/BlushingMoonlight/avxautomacao/${commit}/${la}`);
    if (!r.ok) { falha(`não consegui baixar ${la} do commit ${commit} (${r.status})`); continue; }
    const remoto = Buffer.from(await r.arrayBuffer());
    const local = fs.readFileSync(path.join(app, 'design', aqui));
    if (Buffer.compare(remoto, local)) falha(`design/${aqui} é diferente de ${la} no commit ${commit}: o design só muda no avxautomacao`);
  }
  if (!falhas) ok(`as ${pares.length} cópias do design são iguais às do avxautomacao (${commit})`);
}

// 2. Nenhum valor solto fora dos tokens
const semComentarios = t => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
const soltos = /#[0-9a-fA-F]{3,8}\b(?![-\w])|\b\d+(\.\d+)?(px|rem|em|ms|s)\b|rgba?\(/g;
for (const f of ['app.css', ...todos('js', ['.js'])]) {
  let t = semComentarios(ler(f));
  if (f.endsWith('.js')) t = t.replace(/href="#[^"]*"|'#\/[^']*'|`#\/[^`]*`|"#\/[^"]*"|#\/\$\{[^}]*\}/g, '');
  const achados = (t.match(soltos) || []).filter(v => !/^#\/|^\d+s$/.test(v) || /px|rem|ms|rgb/.test(v));
  if (f.endsWith('.js')) {
    const estilos = t.match(/style=|\.style\./g);
    if (estilos) falha(`${f}: estilo escrito no JavaScript (use as classes dos componentes)`);
  } else if (achados.length) falha(`${f}: valor fora dos tokens: ${[...new Set(achados)].join(', ')}`);
}
if (!falhas) ok('o app.css e o JavaScript só usam os tokens');

// 3. O service worker guarda todas as telas
const sw = ler('sw.js');
const precisa = [...todos('js', ['.js']), 'design/tokens.css', 'design/componentes.css', 'design/fontes/fontes.css', 'design/fontes/inter-variavel.woff2', 'app.css', 'index.html'];
const faltam = precisa.filter(f => !sw.includes(`'./${f.split(path.sep).join('/')}'`));
if (faltam.length) falha(`o sw.js não guarda: ${faltam.join(', ')} (e suba a VERSAO)`); else ok('o service worker guarda todas as telas');

// 4. A foto de agora só vira imagem quando é uma imagem em base64 (DEC-217): nunca um endereço de fora nem um script
const { imagemDaFoto } = await import(path.join(app, 'js/texto.js'));
const boas = ['data:image/jpeg;base64,/9j/4AAQ', 'data:image/png;base64,iVBORw0KGgo='];
const ruins = ['https://exemplo.invalido/foto.jpg', 'data:image/svg+xml;base64,PHN2Zz4=', 'data:text/html;base64,PGI+', 'javascript:alert(1)', 'data:image/jpeg;base64,AA"onerror="x', '', null, 3];
if (boas.every(i => imagemDaFoto(i, 'Foto').startsWith('<img')) && ruins.every(i => imagemDaFoto(i, 'Foto') === '')) ok('a foto só vira imagem quando é uma imagem em base64');
else falha('o imagemDaFoto aceitou o que não é uma imagem em base64, ou recusou uma');

// 5. Nada parecido com segredo
const segredo = /(senha|password|token|api[_-]?key|secret)\s*[:=]\s*['"][^'"]{6,}/i;
for (const f of [...todos('.', ['.js', '.html', '.css', '.json', '.webmanifest'])]) if (segredo.test(ler(f))) falha(`${f}: parece ter um segredo`);
if (!falhas) ok('nada parecido com segredo');

if (falhas) { console.log(`\n${falhas} problema(s).`); process.exit(1); }
console.log('\nO App AVX está conferido.');
