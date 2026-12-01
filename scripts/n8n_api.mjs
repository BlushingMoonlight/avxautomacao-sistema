// Conversa com a API pública do n8n da AVX (Configurações › n8n API). Usa os segredos N8N_URL e N8N_API_KEY (DEC-056).
// Cópia do scripts/n8n_api.mjs do toada-sistema (que vem do rxsync-sistema): o workflow de erro e os sub-workflows
// são referidos pelo nome.
export const BASE = (process.env.N8N_URL || '').replace(/\/+$/, '');
const KEY = process.env.N8N_API_KEY || '';

export function exigirConfig() {
  if (!BASE || !KEY) throw new Error('Faltam os segredos N8N_URL e/ou N8N_API_KEY no GitHub (Settings › Secrets and variables › Actions).');
}

export async function api(metodo, caminho, corpo) {
  const r = await fetch(BASE + '/api/v1' + caminho, {
    method: metodo,
    headers: { 'X-N8N-API-KEY': KEY, 'Content-Type': 'application/json', accept: 'application/json' },
    body: corpo === undefined ? undefined : JSON.stringify(corpo),
  });
  const txt = await r.text();
  let j; try { j = txt ? JSON.parse(txt) : {}; } catch { j = txt; }
  if (!r.ok) throw new Error(`${metodo} ${caminho} -> HTTP ${r.status}: ${String(txt).slice(0, 400)}`);
  // 200 com algo que não é JSON (uma página de manutenção, um endereço errado): não é a resposta da API.
  if (typeof j !== 'object' || j === null) throw new Error(`${metodo} ${caminho} -> HTTP ${r.status}, mas a resposta não é da API do n8n: ${String(txt).slice(0, 200)}`);
  return j;
}

// Todos os workflows (sem os arquivados), com paginação.
export async function listarWorkflows() {
  const out = []; let cursor = '';
  for (let i = 0; i < 50; i++) {
    const j = await api('GET', '/workflows?limit=100' + (cursor ? '&cursor=' + encodeURIComponent(cursor) : ''));
    if (!Array.isArray(j.data)) throw new Error('a lista de workflows do n8n veio sem "data" (a resposta não é da API do n8n)');
    out.push(...j.data);
    cursor = j.nextCursor;
    if (!cursor) break;
  }
  return out.filter(w => !w.isArchived);
}

// Chaves de "settings" que a API do n8n aceita. Se a versão instalada recusar alguma, a publicação tenta de novo só
// com as básicas (SETTINGS_BASICAS).
const SETTINGS_OK = ['saveExecutionProgress', 'saveManualExecutions', 'saveDataErrorExecution', 'saveDataSuccessExecution',
  'executionTimeout', 'errorWorkflow', 'timezone', 'executionOrder', 'binaryMode', 'callerPolicy', 'callerIds',
  'timeSavedMode', 'timeSavedPerExecution', 'redactionPolicy', 'availableInMCP', 'customTelemetryTags'];
export const SETTINGS_BASICAS = ['saveExecutionProgress', 'saveManualExecutions', 'saveDataErrorExecution', 'saveDataSuccessExecution',
  'executionTimeout', 'errorWorkflow', 'timezone', 'executionOrder', 'callerPolicy', 'callerIds'];
export function corpoWorkflow(w, chaves = SETTINGS_OK) {
  const settings = {};
  for (const k of chaves) if (w.settings && w.settings[k] !== undefined) settings[k] = w.settings[k];
  return { name: w.name, nodes: w.nodes, connections: w.connections || {}, settings };
}

// Nome do arquivo no repositório para um workflow ("4/9 - Teste" -> "4_9 - Teste.json").
export function nomeArquivo(nome) {
  return String(nome).replace(/[\/\\:*?"<>|]/g, '_').replace(/\s+/g, ' ').trim() + '.json';
}

// Sub-workflow chamado pelo nome: no arquivo, o nó "Executar workflow" guarda "nome:NN - Área - Nome" no workflowId,
// porque o n8n dá um código novo a cada workflow criado. Na publicação, o nome vira o código real.
export function nomesChamados(w) {
  const out = [];
  for (const n of w.nodes || []) {
    if (!/\.executeWorkflow$/.test(n.type || '') || n.disabled) continue;
    const alvo = n.parameters?.workflowId;
    const nome = typeof alvo?.value === 'string' && alvo.value.startsWith('nome:') ? alvo.value.slice(5) : alvo?.cachedResultName;
    if (nome && !out.includes(nome)) out.push(nome);
  }
  return out;
}
// O workflow de erro pelo nome ("errorWorkflow": "nome:01 - Sistema - Falhas").
export function nomeDoErro(w) {
  const e = w.settings?.errorWorkflow;
  return typeof e === 'string' && e.startsWith('nome:') ? e.slice(5) : '';
}
// Quem precisa existir no n8n antes deste: os sub-workflows chamados e o workflow de erro.
export function dependencias(w) {
  const d = nomesChamados(w); const e = nomeDoErro(w);
  if (e && !d.includes(e)) d.push(e);
  return d;
}
function acharUm(vivos, nome) {
  const achados = vivos.filter(v => v.name === nome);
  if (achados.length !== 1) throw new Error(`o workflow "${nome}" ${achados.length ? 'existe ' + achados.length + ' vezes' : 'não existe'} no n8n`);
  return achados[0];
}
export function resolverNomes(w, vivos) {
  const troca = o => {
    if (Array.isArray(o)) return o.map(troca);
    if (!o || typeof o !== 'object') return o;
    if (o.__rl && typeof o.value === 'string' && o.value.startsWith('nome:')) {
      const nome = o.value.slice(5);
      return { ...o, value: acharUm(vivos, nome).id, mode: 'id', cachedResultName: nome };
    }
    return Object.fromEntries(Object.entries(o).map(([k, v]) => [k, troca(v)]));
  };
  const settings = { ...(w.settings || {}) };
  const erro = nomeDoErro(w);
  if (erro) settings.errorWorkflow = acharUm(vivos, erro).id;
  return { ...w, nodes: troca(w.nodes || []), settings };
}
// Ordem de publicação: quem é chamado (ou é o workflow de erro) vai antes de quem depende dele.
export function ordenarPorDependencias(itens) {
  const nomes = new Set(itens.map(i => i.w.name));
  const precisa = i => dependencias(i.w).filter(n => nomes.has(n) && n !== i.w.name);
  const feito = new Set(), out = [];
  const visita = (i, pilha = new Set()) => {
    if (feito.has(i.w.name)) return;
    if (pilha.has(i.w.name)) throw new Error(`dependência circular entre workflows ("${i.w.name}")`);
    pilha.add(i.w.name);
    for (const n of precisa(i)) visita(itens.find(x => x.w.name === n), pilha);
    feito.add(i.w.name); out.push(i);
  };
  itens.forEach(i => visita(i));
  return out;
}
