// Publica no n8n da AVX os workflows da pasta n8n/ (Action "Publicar no n8n", DEC-056).
// Uso: node scripts/publicar_n8n.mjs --lista arquivo.txt [--infra | --resto]   (só os arquivos listados, um por linha)
//      node scripts/publicar_n8n.mjs --todos [--infra | --resto]
// --infra: só o 01 (o workflow de erro de todos), que vai antes. --resto: os outros. (A AVX não tem banco no servidor
// nem o 00 "Aplicar SQL" do Toada.)
// Acha o workflow pelo id do arquivo; se não achar, pelo nome; se não existir, cria. Se o arquivo diz "active": true,
// o workflow fica ativo (e é religado para valer a versão nova).
// Cópia do scripts/publicar_n8n.mjs do toada-sistema. A diferença: antes de publicar qualquer coisa, para se algum nó
// usa uma credencial sem o id (a credencial ainda não foi criada no n8n, ou o id não foi copiado para o arquivo).
import fs from 'node:fs'; import path from 'node:path';
import { api, listarWorkflows, corpoWorkflow, SETTINGS_BASICAS, exigirConfig, resolverNomes, ordenarPorDependencias, nomesChamados } from './n8n_api.mjs';

// O git escreve nomes com acento entre aspas e com códigos ("n8n/30 - Comida - Refei\303\247\303\243o.json").
function desfazerAspasDoGit(s) {
  if (!(s.length > 1 && s.startsWith('"') && s.endsWith('"'))) return s;
  const t = s.slice(1, -1); const bytes = [];
  const ESC = { n: 10, t: 9, '"': 34, '\\': 92, a: 7, b: 8, f: 12, r: 13, v: 11 };
  for (let i = 0; i < t.length; i++) {
    if (t[i] !== '\\') { bytes.push(...Buffer.from(t[i], 'utf8')); continue; }
    const n = t[i + 1];
    if (/[0-7]/.test(n)) { bytes.push(parseInt(t.substr(i + 1, 3), 8)); i += 3; }
    else { bytes.push(ESC[n] ?? n.charCodeAt(0)); i += 1; }
  }
  return Buffer.from(bytes).toString('utf8');
}

const args = process.argv.slice(2);
let arquivos = [];
if (args[0] === '--todos') arquivos = fs.readdirSync('n8n').filter(f => f.endsWith('.json')).map(f => path.join('n8n', f));
else if (args[0] === '--lista') {
  const linhas = fs.readFileSync(args[1], 'utf8').split('\n').map(s => s.trim()).filter(Boolean).map(desfazerAspasDoGit);
  const perdidos = linhas.filter(f => !fs.existsSync(f));
  if (perdidos.length) {
    for (const f of perdidos) console.log(`::error title=Publicação::Arquivo da lista não encontrado: ${f}`);
    console.log('Nada foi publicado. Confira os nomes acima.');
    process.exit(1);
  }
  arquivos = linhas.filter(f => f.startsWith('n8n/') && f.endsWith('.json'));
} else { console.log('Uso: node scripts/publicar_n8n.mjs --lista arquivo.txt | --todos [--infra | --resto]'); process.exit(1); }
const filtro = args.includes('--infra') ? 'infra' : (args.includes('--resto') ? 'resto' : '');
const ehInfra = f => /^01 - /.test(path.basename(f));
if (filtro) arquivos = arquivos.filter(f => (filtro === 'infra') === ehInfra(f));
if (!arquivos.length) { console.log('Nenhum workflow para publicar.'); process.exit(0); }
// Credencial sem id: o n8n não acharia a chave. Para tudo antes de publicar, para não deixar metade no ar.
const semId = [];
for (const arq of arquivos) for (const n of JSON.parse(fs.readFileSync(arq, 'utf8')).nodes || [])
  for (const [tipo, c] of Object.entries(n.credentials || {})) if (!c || !c.id || /^PREENCHER/.test(c.id)) semId.push(`${path.basename(arq)}: o nó "${n.name}" usa a credencial "${c && c.name}" (${tipo}) sem o id`);
if (semId.length) {
  for (const m of semId) console.log(`::error title=Publicação::${m}`);
  console.log('Nada foi publicado. Crie a credencial no n8n (o nome está acima), copie o id dela para o arquivo e rode de novo.');
  process.exit(1);
}
exigirConfig();
console.log('Vou publicar:\n' + arquivos.join('\n'));

const vivos = await listarWorkflows();
let falhas = 0;
const problema = (titulo, msg) => { falhas++; console.log(`::error title=${titulo}::${String(msg).replace(/\n/g, ' ')}`); };
const ativar = async (id, nome) => {
  try { await api('POST', `/workflows/${id}/activate`); }
  catch (e) { throw new Error(`"${nome}" ficou DESLIGADO no n8n (o n8n recusou ligar: ${e.message})`); }
  const v = vivos.find(x => x.id === id); if (v) v.active = true;
};
// Todos os arquivos da pasta n8n/: para saber quem é chamado como sub-workflow (esses ficam sempre ligados).
const todos = fs.readdirSync('n8n').filter(f => f.endsWith('.json')).map(f => JSON.parse(fs.readFileSync(path.join('n8n', f), 'utf8')));
const chamados = new Set(todos.flatMap(w => nomesChamados(w)));

let fila;
try { fila = ordenarPorDependencias(arquivos.map(arq => ({ arq, w: JSON.parse(fs.readFileSync(arq, 'utf8')) }))); }
catch (e) { console.log(`::error title=Publicação::${e.message}`); process.exit(1); }
const falhou = new Set();
for (const { arq, w: lido } of fila) {
  try {
    const w = resolverNomes(lido, vivos);
    let alvo = w.id && vivos.find(v => v.id === w.id);
    if (!alvo) {
      const mesmos = vivos.filter(v => v.name === w.name);
      if (mesmos.length > 1) throw new Error(`existem ${mesmos.length} workflows chamados "${w.name}" no n8n. Apague as cópias e rode de novo.`);
      alvo = mesmos[0];
    }
    // Manda as configurações completas; se esta versão do n8n recusar alguma, manda só as básicas.
    const enviar = async (metodo, caminho) => {
      try { return await api(metodo, caminho, corpoWorkflow(w)); }
      catch (e) { if (!/HTTP 400/.test(e.message) || !/propert/i.test(e.message)) throw e; return await api(metodo, caminho, corpoWorkflow(w, SETTINGS_BASICAS)); }
    };
    let id, estavaAtivo = false;
    if (alvo) {
      id = alvo.id; estavaAtivo = !!alvo.active;
      if (estavaAtivo) {
        try { await api('POST', `/workflows/${id}/deactivate`); }
        catch (e) { if (!chamados.has(w.name)) throw e; console.log(`::notice title=n8n::${w.name}: o n8n não deixou desligar (sub-workflow em uso); gravo por cima e publico de novo.`); }
      }
      try { await enviar('PUT', `/workflows/${id}`); }
      catch (e) { if (estavaAtivo) await api('POST', `/workflows/${id}/activate`).catch(() => {}); throw e; }  // falhou: religa a versão que estava no ar
      alvo.active = false;
    } else {
      const novo = await enviar('POST', '/workflows');
      id = novo.id;
      vivos.push({ id, name: w.name, active: false });   // quem depende dele pelo nome já o acha
    }
    const ligar = chamados.has(w.name) || (w.active === undefined ? estavaAtivo : !!w.active);
    if (ligar) await ativar(id, w.name);
    console.log(`::notice title=n8n::${w.name} (${alvo ? 'atualizado' : 'criado'}${ligar ? ', ativo' : ', inativo'})`);
  } catch (e) {
    falhou.add(lido.name);
    problema(`n8n ${arq}`, e.message);
  }
}
if (falhas) { console.log(`${falhas} problema(s) na publicação. Veja as linhas vermelhas acima.`); process.exit(1); }
