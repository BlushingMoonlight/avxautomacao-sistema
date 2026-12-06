// O teste do portão do App AVX (servidor/portao/nginx.conf; ADR 0013, item 4; DEC-204), para as sessões do Claude e a
// Action "Conferir o servidor". Roda o nginx de verdade com a configuração do repositório, trocando só o DNS do túnel,
// o certificado confiável e a pasta das telas, contra uma Central falsa (HTTPS com um certificado de teste do nome
// avx-1234.casa.avxautomacao.com.br) e um DNS falso do túnel. Nada sai da máquina.
//   node scripts/portao_teste.mjs        (precisa do nginx e do openssl; no GitHub, os dois já vêm no ubuntu-latest)
// Confere: as telas servidas; os três caminhos do App AVX repassados à Central certa, só com a chave e o tipo do corpo
// (sem cookie, sem o endereço de quem pediu); o ouvir chegando linha a linha; o caminho do servidor, o código fora do
// padrão e outro caminho com 404, sem chegar à Central; o corpo grande recusado; a Central que não existe e o
// certificado que não é de Central da AVX recusados; o caminho cru (../, %2F, %2e%2e, //) sem chegar à Central; e
// nenhum registro de acesso.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import https from 'node:https';
import dgram from 'node:dgram'; import net from 'node:net'; import { spawn, execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'portao-'));
let falhas = 0;
const ok = (c, m) => { console.log(`${c ? '✓' : '✗'} ${m}`); if (!c) falhas++; };
const ssl = (...a) => execFileSync('openssl', a, { cwd: tmp, stdio: 'pipe' });

// 1. Uma autoridade de teste e o certificado da Central de teste (o nome de uma Central, DEC-137)
ssl('req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-keyout', 'ac.key', '-out', 'ac.crt', '-days', '1', '-subj', '/CN=AC de teste do portao');
const certificado = nome => {
  fs.writeFileSync(path.join(tmp, `${nome}.ext`), `subjectAltName=DNS:${nome}.casa.avxautomacao.com.br\n`);
  ssl('req', '-newkey', 'rsa:2048', '-nodes', '-keyout', `${nome}.key`, '-out', `${nome}.csr`, '-subj', `/CN=${nome}.casa.avxautomacao.com.br`);
  ssl('x509', '-req', '-in', `${nome}.csr`, '-CA', 'ac.crt', '-CAkey', 'ac.key', '-CAcreateserial', '-out', `${nome}.crt`, '-days', '1', '-extfile', `${nome}.ext`);
};
certificado('avx-1234');

// 2. A Central falsa: conta o que chegou e devolve o caminho e os cabeçalhos; o ouvir manda três linhas, devagar
const recebidos = [];
const central = https.createServer({ key: fs.readFileSync(path.join(tmp, 'avx-1234.key')), cert: fs.readFileSync(path.join(tmp, 'avx-1234.crt')) }, (q, r) => {
  let corpo = '';
  q.on('data', d => { corpo += d; });
  q.on('end', () => {
    recebidos.push({ url: q.url, metodo: q.method, cabecalhos: q.headers, corpo });
    if (q.url === '/avx/v1/ouvir') {
      r.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
      let n = 0; const t = setInterval(() => { r.write('mudou\n'); if (++n === 3) { clearInterval(t); r.end(); } }, 400);
      return;
    }
    r.writeHead(200, { 'Content-Type': 'application/json', 'Set-Cookie': 'nao=passa' });
    r.end(JSON.stringify({ ok: true, url: q.url }));
  });
});
await new Promise(ok2 => central.listen(8124, '127.0.0.1', ok2));

// 3. O DNS falso do túnel: avx-1234 e avx-5678 existem (os dois na mesma Central falsa); o resto não existe
const dns = dgram.createSocket('udp4');
dns.on('message', (m, de) => {
  let i = 12; const partes = [];
  while (m[i]) { partes.push(m.subarray(i + 1, i + 1 + m[i]).toString()); i += m[i] + 1; }
  const pergunta = m.subarray(12, i + 5), nome = partes.join('.').toLowerCase(), tipo = m.readUInt16BE(i + 1);
  const existe = /^avx-(1234|5678)\.tunel\.avx\.internal$/.test(nome);
  const cab = Buffer.from(m.subarray(0, 12));
  cab.writeUInt16BE(0x8180 | (existe ? 0 : 3), 2); cab.writeUInt16BE(1, 4); cab.writeUInt16BE(existe && tipo === 1 ? 1 : 0, 6); cab.writeUInt32BE(0, 8);
  const resposta = existe && tipo === 1 ? Buffer.from([0xc0, 12, 0, 1, 0, 1, 0, 0, 0, 30, 0, 4, 127, 0, 0, 1]) : Buffer.alloc(0);
  dns.send(Buffer.concat([cab, pergunta, resposta]), de.port, de.address);
});
await new Promise(ok2 => dns.bind(0, '127.0.0.1', ok2));

// 4. O nginx com a configuração do repositório: só o DNS, a autoridade confiável, as telas e a porta mudam
fs.chmodSync(tmp, 0o755);   // o processo do nginx que atende pode não ser o dono da pasta
const telas = path.join(tmp, 'telas'); fs.mkdirSync(telas);
fs.writeFileSync(path.join(telas, 'index.html'), '<!doctype html><title>App AVX</title>');
const original = fs.readFileSync(path.join(RAIZ, 'servidor/portao/nginx.conf'), 'utf8');
const troca = (s, de, para) => { if (!s.includes(de)) { ok(false, `a configuração mudou: não achei "${de}"`); process.exit(1); } return s.replace(de, para); };
let conf = troca(original, 'resolver 100.100.100.100 valid=30s ipv6=off;', `resolver 127.0.0.1:${dns.address().port} valid=1s ipv6=off;`);
conf = troca(conf, 'proxy_ssl_trusted_certificate /etc/ssl/certs/ca-certificates.crt;', `proxy_ssl_trusted_certificate ${tmp}/ac.crt;`);
conf = troca(conf, 'root /usr/share/nginx/html;', `root ${telas};`);
conf = troca(conf, 'listen 8080;', 'listen 127.0.0.1:18080;');
conf = troca(conf, 'pid /tmp/nginx.pid;', `pid ${tmp}/nginx.pid;`);
conf = conf.replace('client_body_temp_path /tmp/corpo;', `client_body_temp_path ${tmp}/corpo;`).replace('proxy_temp_path /tmp/proxy;', `proxy_temp_path ${tmp}/proxy;`)
  + `\n# (teste) os outros temporários do nginx\n`;
conf = conf.replace('http {', `http {\n  fastcgi_temp_path ${tmp}/f; uwsgi_temp_path ${tmp}/u; scgi_temp_path ${tmp}/s;`);
fs.writeFileSync(path.join(tmp, 'nginx.conf'), conf);
try { execFileSync('nginx', ['-t', '-p', tmp, '-c', path.join(tmp, 'nginx.conf')], { stdio: 'pipe' }); ok(true, 'a configuração do portão passa no nginx -t'); }
catch (e) { ok(false, `nginx -t: ${String(e.stderr)}`); process.exit(1); }
const nginx = spawn('nginx', ['-p', tmp, '-c', path.join(tmp, 'nginx.conf'), '-g', 'daemon off;'], { stdio: ['ignore', 'ignore', 'pipe'] });
let erroNginx = ''; nginx.stderr.on('data', d => { erroNginx += d; });
for (let i = 0; i < 50; i++) { try { await fetch('http://127.0.0.1:18080/'); break; } catch { await new Promise(r => setTimeout(r, 100)); } }

const BASE = 'http://127.0.0.1:18080';
const pedir = (url, op = {}) => fetch(BASE + url, op);
const quantos = () => recebidos.length;

try {
  // As telas
  const t = await pedir('/');
  ok(t.status === 200 && (await t.text()).includes('App AVX'), 'as telas do App AVX são servidas em /');

  // Os três caminhos, repassados só com a chave e o tipo do corpo
  const r1 = await pedir('/portao/AVX-1234/avx/v1/entrar', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer chave-de-teste', Cookie: 'sessao=x', 'X-Forwarded-For': '203.0.113.9', 'User-Agent': 'celular' }, body: '{"celular":"teste"}' });
  const c1 = recebidos.at(-1);
  ok(r1.status === 200 && c1?.url === '/avx/v1/entrar' && c1.metodo === 'POST' && c1.corpo === '{"celular":"teste"}', 'o entrar chega à Central, no caminho dela, com o corpo');
  ok(c1?.cabecalhos.authorization === 'Bearer chave-de-teste' && c1.cabecalhos['content-type'] === 'application/json', 'a chave e o tipo do corpo passam');
  ok(c1 && !c1.cabecalhos.cookie && !c1.cabecalhos['x-forwarded-for'] && !c1.cabecalhos['x-real-ip'] && !c1.cabecalhos['user-agent'], 'cookie, o endereço de quem pediu e o resto dos cabeçalhos não passam');
  ok(c1?.cabecalhos.host === 'avx-1234.casa.avxautomacao.com.br', 'a Central recebe o nome dela');
  ok(!r1.headers.get('set-cookie'), 'o portão não devolve cookie');
  const r2 = await pedir('/portao/AVX-1234/avx/v1/pedido/estado', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{"args":[]}' });
  ok(r2.status === 200 && recebidos.at(-1)?.url === '/avx/v1/pedido/estado', 'um pedido do contrato chega à Central');

  // O ouvir, linha a linha (a primeira chega antes de a Central terminar)
  const inicio = Date.now(), r3 = await pedir('/portao/AVX-1234/avx/v1/ouvir');
  const leitor = r3.body.getReader(); const { value } = await leitor.read(); const primeira = Date.now() - inicio;
  let resto = new TextDecoder().decode(value); for (;;) { const p = await leitor.read(); if (p.done) break; resto += new TextDecoder().decode(p.value); }
  ok(r3.status === 200 && primeira < 1000 && resto === 'mudou\nmudou\nmudou\n', `o ouvir chega linha a linha (a primeira em ${primeira} ms)`);

  // O que não passa, sem chegar à Central
  const antes = quantos();
  for (const [url, op] of [
    ['/portao/AVX-1234/avx/v1/servidor/mensalidade', { method: 'POST', headers: { Authorization: 'Bearer x' }, body: '{"ativa":true}' }],
    ['/portao/avx-1234/avx/v1/entrar', { method: 'POST' }],
    ['/portao/AVX-12/avx/v1/entrar', { method: 'POST' }],
    ['/portao/AVX-1234/avx/v1/pedido/um-dois', { method: 'POST' }],
    ['/portao/AVX-1234/outra/coisa', {}],
    ['/portao/', {}],
  ]) { const r = await pedir(url, op); ok(r.status === 404, `${url}: 404`); }
  ok(quantos() === antes, 'nenhum desses chegou à Central');

  const grande = await pedir('/portao/AVX-1234/avx/v1/pedido/estado', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: 'x'.repeat(70 * 1024) });
  ok(grande.status === 413, `o corpo maior que 64 KB é recusado (${grande.status})`);
  // A voz do mordomo (DEC-217): só o pedir passa de 64 KB, até 2 MB
  const antesVoz = quantos();
  const voz = await pedir('/portao/AVX-1234/avx/v1/pedido/pedir', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ args: ['', { voz: { audio: 'x'.repeat(1024 * 1024) } }] }) });
  ok(voz.status === 200 && quantos() === antesVoz + 1, `a voz de 1 MB chega à Central pelo pedir (${voz.status})`);
  const vozGrande = await pedir('/portao/AVX-1234/avx/v1/pedido/pedir', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: 'x'.repeat(3 * 1024 * 1024) });
  ok(vozGrande.status === 413, `a voz maior que 2 MB é recusada (${vozGrande.status})`);
  const vozSemCentral = await pedir('/portao/AVX-12/avx/v1/pedido/pedir', { method: 'POST' });
  ok(vozSemCentral.status === 404, `o pedir com o código fora do padrão: 404 (${vozSemCentral.status})`);

  const naoExiste = await pedir('/portao/AVX-9999/avx/v1/pedido/estado', { method: 'POST' });
  ok(naoExiste.status === 502, `a Central que não existe no túnel: 502 (${naoExiste.status})`);
  const antesNome = quantos();
  const outroNome = await pedir('/portao/AVX-5678/avx/v1/pedido/estado', { method: 'POST' });
  ok(outroNome.status === 502 && quantos() === antesNome, 'quem mostra um certificado que não é o das Centrais é recusado');

  // O caminho cru, sem o fetch resolver o ../ antes (como um curl --path-as-is)
  const cru = (alvo) => new Promise((res) => {
    const s = net.connect(18080, '127.0.0.1', () => s.write(`POST ${alvo} HTTP/1.1\r\nHost: x\r\nContent-Length: 0\r\nConnection: close\r\n\r\n`));
    let d = ''; s.on('data', c => d += c); s.on('end', () => res(Number((d.match(/^HTTP\/1\.1 (\d+)/) || [])[1]))); s.on('error', () => res(0));
  });
  const antesCru = quantos();
  for (const alvo of ['/portao/AVX-1234/avx/v1/pedido/estado/../../servidor/papel', '/portao/AVX-1234/avx/v1/pedido%2F..%2F..%2Fservidor%2Fpapel',
    '/portao/AVX-1234/avx/v1/pedido/%2e%2e/servidor/papel', '/portao/AVX-1234/avx/v1//servidor/papel', '/portao/AVX-1234/avx/v1/entrar/../servidor/mensalidade']) {
    const st = await cru(alvo); ok(st === 404 || st === 400, `${alvo} (cru): ${st}`);
  }
  ok(quantos() === antesCru, 'nenhum caminho cru chegou à Central');

  // Nenhum registro de acesso
  const registros = fs.readdirSync(tmp).filter(f => /\.log$/.test(f)).concat(fs.existsSync(path.join(tmp, 'logs')) ? fs.readdirSync(path.join(tmp, 'logs')) : []);
  ok(!registros.some(f => /access/.test(f)) && !/(GET|POST) \//.test(erroNginx), `nenhum registro de acesso${erroNginx ? ` (o nginx disse: ${erroNginx.slice(0, 300)})` : ''}`);
} catch (e) {
  ok(false, `o teste parou: ${e.message}`);
} finally {
  nginx.kill(); central.close(); dns.close();
  fs.rmSync(tmp, { recursive: true, force: true });
}
console.log(falhas ? `${falhas} problema(s) no portão.` : 'Portão: tudo certo.');
process.exit(falhas ? 1 : 0);
