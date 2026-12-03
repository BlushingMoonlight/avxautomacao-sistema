// Confere os arquivos de n8n/ antes de publicar (Action "Conferir n8n" em todo PR que mexe neles, e a "Publicar no n8n"
// antes de publicar). Sai com código 1 se algo não bate. Adaptado do scripts/conferir_n8n.mjs do toada-sistema, sem a
// parte do SQL (a AVX não tem banco no servidor, DEC-053).
// Uso: node scripts/conferir_n8n.mjs
// O que confere, em cada workflow:
//   - o nome "NN - Área - Nome", numa faixa da DEC-057 (00 Sistema, 10 Site e venda, 20 Mordomo, 30 Casa e frota,
//     40 Avisos, 50 Assinatura), e o arquivo com o mesmo nome;
//   - não guardar execuções que dão certo, que dão erro nem as manuais; o fuso de Brasília; nunca "Available in MCP";
//   - o 01 como workflow de erro (menos no próprio 01);
//   - nenhum segredo escrito no arquivo; toda credencial com nome (o id pode faltar no PR: a publicação é que para);
//   - nada de Telegram (DEC-055, ADR 0011);
//   - nenhum token do deploy enquanto não houver sql/ (DEC-077): nem nos workflows, nem nos scripts, nem nas Actions.
import fs from 'node:fs'; import path from 'node:path';

const erros = [], avisos = [];
const erro = (onde, msg) => erros.push(`${onde}: ${msg}`);
const ERRO_DE_TODOS = 'nome:01 - Sistema - Falhas';
const FAIXAS = { 0: 'Sistema', 1: 'Site e venda', 2: 'Mordomo', 3: 'Casa e frota', 4: 'Avisos', 5: 'Assinatura' };

const arquivos = fs.existsSync('n8n') ? fs.readdirSync('n8n').filter(x => x.endsWith('.json')).sort() : [];
for (const f of arquivos) {
  let w; try { w = JSON.parse(fs.readFileSync(path.join('n8n', f), 'utf8')); } catch (e) { erro(f, 'JSON inválido'); continue; }
  const nome = String(w.name || '');
  const m = nome.match(/^(\d)(\d) - ([^-]+?) - .+$/);
  if (!m) erro(f, `nome fora do padrão "NN - Área - Nome": "${nome}"`);
  else {
    const area = FAIXAS[Number(m[1])];
    if (!area) erro(f, `o número ${m[1]}${m[2]} não está em nenhuma faixa da DEC-057`);
    else if (!area.startsWith(m[3].trim().split(' ')[0])) erro(f, `a área "${m[3].trim()}" não é a da faixa ${m[1]}0 (${area}, DEC-057)`);
  }
  if (f !== nome.replace(/[\/\\:*?"<>|]/g, '_') + '.json') erro(f, `o arquivo não tem o nome do workflow ("${nome}")`);
  const s = w.settings || {};
  if (s.saveDataSuccessExecution !== 'none') erro(f, 'precisa de "não guardar execuções que dão certo" (saveDataSuccessExecution: none)');
  if (s.saveDataErrorExecution !== 'none') erro(f, 'precisa de "não guardar execuções que dão erro" (saveDataErrorExecution: none)');
  if (s.saveManualExecutions !== false) erro(f, 'precisa de "não guardar execuções manuais" (saveManualExecutions: false)');
  if (s.timezone !== 'America/Sao_Paulo') erro(f, 'o fuso precisa ser o de Brasília (timezone: America/Sao_Paulo)');
  if (s.availableInMCP === true) erro(f, 'não pode ter "Available in MCP"');
  const ehErro = /^01 - /.test(nome);
  // Escrito à mão é "nome:01 - Sistema - Falhas"; a cópia diária grava o código real do n8n. Os dois valem.
  if (!ehErro && !(typeof s.errorWorkflow === 'string' && s.errorWorkflow.trim())) erro(f, `sem o workflow de erro (errorWorkflow: "${ERRO_DE_TODOS}")`);
  else if (!ehErro && s.errorWorkflow.startsWith('nome:') && s.errorWorkflow !== ERRO_DE_TODOS) erro(f, `o workflow de erro precisa ser o 01 ("${ERRO_DE_TODOS}")`);
  if (ehErro && s.errorWorkflow) erro(f, 'o 01 não aponta para si mesmo como workflow de erro');
  for (const n of w.nodes || []) {
    if (/telegram/i.test(n.type || '') || /api\.telegram\.org/i.test(JSON.stringify(n.parameters || {}))) erro(f, `o nó "${n.name}" usa o Telegram (DEC-055)`);
    for (const [tipo, c] of Object.entries(n.credentials || {})) {
      if (!c || !c.name) erro(f, `o nó "${n.name}" usa uma credencial ${tipo} sem nome`);
      else if (!c.id || /^PREENCHER/.test(c.id)) avisos.push(`${f}: o nó "${n.name}" usa a credencial "${c.name}" ainda sem o id (a publicação para até o id entrar no arquivo)`);
    }
    const txt = JSON.stringify(n.parameters || {});
    if (/(re_[A-Za-z0-9]{20,}|sk-[A-Za-z0-9]{20,}|ghp_[A-Za-z0-9]{20,}|eyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}|password["']?\s*[:=]\s*["'][^"']{6,})/i.test(txt)) erro(f, `o nó "${n.name}" parece ter um segredo escrito`);
  }
}

// DEC-077: sem banco no servidor, o token do deploy saiu. Se voltar sem nenhum arquivo .sql em sql/, é erro: nos
// workflows, nos scripts, nas Actions e nos documentos (menos o docs/decisoes.md, que guarda a própria decisão).
const temSql = fs.existsSync('sql') && fs.readdirSync('sql').some(f => f.endsWith('.sql'));
if (!temSql) {
  const TOKEN = /DEPLOY_TOKEN|X-Deploy-Token|Token do deploy/i;
  const andar = d => fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? andar(path.join(d, e.name)) : [path.join(d, e.name)]) : [];
  const onde = [
    ...arquivos.map(f => path.join('n8n', f)),
    ...andar('scripts').filter(f => f.endsWith('.mjs') && path.basename(f) !== 'conferir_n8n.mjs'),
    ...andar('.github').filter(f => /\.(ya?ml|md)$/.test(f)),
    ...andar('docs').filter(f => f.endsWith('.md') && f !== path.join('docs', 'decisoes.md') && !f.startsWith(path.join('docs', 'planos') + path.sep)), // os planos descrevem o que vem depois
    ...['README.md', 'CLAUDE.md', path.join('n8n', 'LEIA-ME.md')].filter(f => fs.existsSync(f)),
  ];
  for (const f of onde) if (TOKEN.test(fs.readFileSync(f, 'utf8'))) erro(f, 'cita o token do deploy, que saiu da AVX (DEC-077); ele só volta com banco no servidor (sql/) e decisão nova');
}

for (const a of avisos) console.log('::warning::' + a);
if (erros.length) { for (const e of erros) console.log('::error::' + e); console.log(`\n${erros.length} problema(s).`); process.exit(1); }
console.log(`OK n8n conferido: ${arquivos.length} workflow(s)${avisos.length ? `, ${avisos.length} aviso(s)` : ''}.`);
