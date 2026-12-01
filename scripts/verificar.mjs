#!/usr/bin/env node
// Conferência dos documentos do avxautomacao-sistema. Roda em todo PR (Action "Conferir") e antes de abrir o PR:
//
//   node scripts/verificar.mjs
//
// O que confere (sai com erro se algo falhar):
//   1. Todo .md começa com um título "# ...".
//   2. Links relativos dos .md apontam para arquivos que existem (e, com "#âncora", para um título que existe).
//   3. O CLAUDE.md começa pelo bloco v6 do saas-standards (as marcas de início e de fim).
//   4. docs/decisoes.md: DECs sem repetição, da mais nova para a mais antiga, e o "Próximo número livre" certo.
//   5. docs/questoes-abertas.md: Q-NNN sem repetição, em ordem, e o "Próximo número livre" certo; toda Q-NNN citada
//      em outro documento existe na lista.
//   6. docs/fluxo/ (menos o LEIA-ME.md, que explica a regra): nenhuma palavra de visual (cor, fonte, ícone, cartão...).
//   7. Nada parecido com token, chave ou senha em nenhum arquivo de texto.
// Sem dependências: só Node 18 ou mais novo.

import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, dirname, relative, resolve, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const erros = [];
const erro = (arquivo, msg) => erros.push(`${arquivo}: ${msg}`);

function listar(pasta) {
  const saida = [];
  for (const nome of readdirSync(pasta)) {
    if (nome === '.git' || nome === 'node_modules') continue;
    const caminho = join(pasta, nome);
    if (statSync(caminho).isDirectory()) saida.push(...listar(caminho));
    else saida.push(caminho);
  }
  return saida;
}

const todos = listar(RAIZ);
const rel = (c) => relative(RAIZ, c).split('\\').join('/');
const ler = (c) => readFileSync(c, 'utf8');
const markdowns = todos.filter((c) => extname(c) === '.md');
const TEXTO = new Set(['.md', '.mjs', '.js', '.json', '.yml', '.yaml', '.sql', '.txt', '']);

// Âncora no jeito do GitHub: minúsculas, sem pontuação, espaços viram hífen.
function ancora(titulo) {
  return titulo
    .trim()
    .toLowerCase()
    .replace(/[`*_]/g, '')
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .replace(/\s/g, '-');
}

function ancorasDe(texto) {
  const vistas = new Map();
  const lista = new Set();
  for (const linha of semCodigo(texto).split('\n')) {
    const m = linha.match(/^#{1,6}\s+(.*)$/);
    if (!m) continue;
    const base = ancora(m[1]);
    const n = vistas.get(base) ?? 0;
    vistas.set(base, n + 1);
    lista.add(n === 0 ? base : `${base}-${n}`);
  }
  return lista;
}

// Tira blocos de código (``` ... ```) e comentários HTML, para não conferir o que é exemplo.
function semCodigo(texto) {
  return texto.replace(/```[\s\S]*?```/g, '').replace(/<!--[\s\S]*?-->/g, '');
}

// 1 e 2: títulos e links.
for (const arquivo of markdowns) {
  const nome = rel(arquivo);
  const texto = ler(arquivo);
  // No CLAUDE.md, o título vem logo depois do bloco do saas-standards.
  const FIM = '<!-- bloco-saas-standards v6 — fim -->';
  const corpo = nome === 'CLAUDE.md' && texto.includes(FIM) ? texto.slice(texto.indexOf(FIM) + FIM.length) : texto;
  const primeira = corpo.split('\n').find((l) => l.trim() !== '' && !l.startsWith('<!--'));
  const ehModelo = nome.startsWith('.github/');
  if (!ehModelo && !(primeira ?? '').startsWith('# ')) erro(nome, 'o arquivo não começa com um título "# ..."');

  const limpo = semCodigo(texto).replace(/`[^`\n]*`/g, '');
  for (const m of limpo.matchAll(/\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) {
    const alvo = m[1];
    if (/^(https?:|mailto:)/i.test(alvo)) continue;
    const [caminho, frag] = alvo.split('#');
    const destino = caminho ? resolve(dirname(arquivo), decodeURI(caminho)) : arquivo;
    if (!existsSync(destino)) {
      erro(nome, `link quebrado: ${alvo}`);
      continue;
    }
    if (frag && extname(destino) === '.md' && !ancorasDe(ler(destino)).has(frag.toLowerCase())) {
      erro(nome, `âncora que não existe: ${alvo}`);
    }
  }
}

// 3: o bloco do saas-standards no topo do CLAUDE.md.
{
  const c = join(RAIZ, 'CLAUDE.md');
  if (!existsSync(c)) erro('CLAUDE.md', 'não existe');
  else {
    const t = ler(c);
    if (!t.startsWith('<!-- bloco-saas-standards v6 — início')) erro('CLAUDE.md', 'não começa pelo bloco v6 do saas-standards');
    if (!t.includes('<!-- bloco-saas-standards v6 — fim -->')) erro('CLAUDE.md', 'falta a marca de fim do bloco v6');
  }
}

// Confere uma lista numerada: sem repetição, na ordem pedida e com o "Próximo número livre" certo.
function conferirNumeracao(arquivo, prefixo, regexItem, ordem) {
  const c = join(RAIZ, arquivo);
  if (!existsSync(c)) {
    erro(arquivo, 'não existe');
    return new Set();
  }
  const t = ler(c);
  const nums = [...t.matchAll(regexItem)].map((m) => Number(m[1]));
  const vistos = new Set();
  for (const n of nums) {
    if (vistos.has(n)) erro(arquivo, `${prefixo}-${String(n).padStart(3, '0')} aparece duas vezes`);
    vistos.add(n);
  }
  for (let i = 1; i < nums.length; i++) {
    const certo = ordem === 'desc' ? nums[i] < nums[i - 1] : nums[i] > nums[i - 1];
    if (!certo) erro(arquivo, `${prefixo}-${String(nums[i]).padStart(3, '0')} fora de ordem (${ordem === 'desc' ? 'a mais nova vem primeiro' : 'em ordem crescente'})`);
  }
  const proximo = t.match(new RegExp(`Próximo número livre: \\*\\*${prefixo}-(\\d{3})\\*\\*`));
  const maior = nums.length ? Math.max(...nums) : 0;
  if (!proximo) erro(arquivo, `falta a linha "Próximo número livre: **${prefixo}-NNN**"`);
  else if (Number(proximo[1]) !== maior + 1) {
    erro(arquivo, `o próximo número livre é ${prefixo}-${String(maior + 1).padStart(3, '0')}, não ${prefixo}-${proximo[1]}`);
  }
  return vistos;
}

// 4 e 5: decisões e questões.
conferirNumeracao('docs/decisoes.md', 'DEC', /^## DEC-(\d{3})\b/gm, 'desc');
const questoes = conferirNumeracao('docs/questoes-abertas.md', 'Q', /^- \*\*Q-(\d{3})\*\*/gm, 'asc');

// Questão citada em outro documento precisa existir (aceita faixas "Q-001 a Q-004").
for (const arquivo of markdowns) {
  const nome = rel(arquivo);
  if (nome === 'docs/questoes-abertas.md' || nome.startsWith('.github/')) continue;
  for (const m of ler(arquivo).matchAll(/\bQ-(\d{3})\b/g)) {
    if (!questoes.has(Number(m[1]))) erro(nome, `cita a Q-${m[1]}, que não está em docs/questoes-abertas.md`);
  }
}

// 6: nada de visual em docs/fluxo/.
const VISUAL = /\b(cor|cores|fonte|fontes|tamanho da letra|ícone|ícones|cartão|cartões|modal|modais|carrossel|aba|abas|gaveta|botão flutuante|negrito|sombra|degradê|pixels?|px)\b/i;
for (const arquivo of todos) {
  const nome = rel(arquivo);
  if (!nome.startsWith('docs/fluxo/') || extname(arquivo) !== '.md' || nome === 'docs/fluxo/LEIA-ME.md') continue;
  semCodigo(ler(arquivo)).split('\n').forEach((linha, i) => {
    const m = linha.match(VISUAL);
    if (m) erro(`${nome}:${i + 1}`, `palavra de visual em documento de fluxo: "${m[0]}"`);
  });
}

// 7: nada parecido com segredo.
const SEGREDOS = [
  [/\bgh[pousr]_[A-Za-z0-9]{20,}/, 'token do GitHub'],
  [/\bsk-[A-Za-z0-9_-]{20,}/, 'chave de API'],
  [/\bAKIA[0-9A-Z]{16}\b/, 'chave da AWS'],
  [/\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/, 'token JWT'],
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, 'chave privada'],
  [/\b(senha|password|api[_-]?key|secret)\s*[:=]\s*["']?[^\s"'`]{6,}/i, 'senha ou chave escrita'],
];
for (const arquivo of todos) {
  const nome = rel(arquivo);
  if (!TEXTO.has(extname(arquivo)) || nome === 'scripts/verificar.mjs') continue;
  const linhas = ler(arquivo).split('\n');
  linhas.forEach((linha, i) => {
    for (const [re, oque] of SEGREDOS) if (re.test(linha)) erro(`${nome}:${i + 1}`, `parece ${oque}`);
  });
}

if (erros.length) {
  console.error(`✗ ${erros.length} problema(s):`);
  for (const e of erros) console.error(`  - ${e}`);
  process.exit(1);
}
console.log(`✓ Conferência ok: ${markdowns.length} documentos, links, numeração, fluxo sem visual e nenhum segredo.`);
