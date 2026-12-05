#!/usr/bin/env node
// Conferência dos documentos do avxautomacao-sistema. Roda em todo PR (Action "Conferir") e antes de abrir o PR:
//
//   node scripts/verificar.mjs
//
// O que confere (sai com erro se algo falhar):
//   1. Todo .md começa com um título "# ...".
//   2. Links relativos dos .md apontam para arquivos que existem (e, com "#âncora", para um título que existe).
//   3. O CLAUDE.md começa pelo bloco v11 do saas-standards (as marcas de início e de fim).
//   4. docs/decisoes.md: DECs sem repetição, da mais nova para a mais antiga, e o "Próximo número livre" certo.
//   5. docs/questoes-abertas.md: Q-NNN sem repetição, em ordem, e o "Próximo número livre" certo (contando as
//      respondidas, que ficam na seção "Respondidas" como "- Q-NNN → DEC-NNN" e nunca têm o número reusado); toda
//      Q-NNN citada em outro documento existe (aberta ou respondida) e toda DEC-NNN citada existe em decisoes.md.
//   6. docs/fluxo/ (menos o LEIA-ME.md, que explica a regra): nenhuma palavra de visual (cor, fonte, ícone, cartão...).
//   7. Nada parecido com token, chave ou senha em nenhum arquivo de texto.
//   8. Nenhum arquivo cita a ferramenta de design de terceiros: o design é em HTML (ADR 0004, DEC-079).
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
  const FIM = '<!-- bloco-saas-standards v11 — fim -->';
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

// 3: o bloco do saas-standards no topo do CLAUDE.md. Quando o saas-standards mudar o bloco, atualize esta lista.
const BLOCO_V11 = [
  'Este repositório segue os padrões de `saas-standards` (fonte única da verdade).',
  '**Em conflito entre este bloco e o conteúdo local abaixo, o bloco vence** (ex.: fluxo, PR, revisão, merge).',
  '- **Fluxograma primeiro:** toda feature nova **ou mudança de comportamento** passa pelo fluxograma antes do design. Depois: pesquisa → protótipo em HTML → código. O fluxograma é fluxo/dados/conexões/toques, não visual.',
  '- **Git é a única via de escrita em produção;** MCP é leitura/rascunho.',
  '- **Tudo por PR em português, com revisor independente; nunca push na `main`.** Quem dá o merge é o **orquestrador** (sessão do `saas-standards`), com a CI verde; PR que apaga dado em produção precisa do ok do Jean antes. Esta sessão abre o PR e para; não mergeia.',
  '- **Alinhamento perfeito:** o PR escreve a doc no estado de **depois do merge** ("saiu", "concluída", nunca "aberto" sobre si mesmo); o último PR de um trabalho fecha tudo; Issues e índice são atualizados logo depois do merge.',
  '- **Transversal é ADR; local é DEC; ADR vence DEC.**',
  '- **Banco:** mora no projeto de cada um no Dokploy, no Postgres do modelo "n8n with Postgres", num banco separado do banco do n8n (ADR 0012). **Sem Supabase.** Mudança de banco só por plano aprovado — não migre nem adapte por conta própria.',
  '- **Tarefas do Jean:** a lista única do que o Jean faz à mão é a Issue "Tarefas do Jean" do `saas-standards` (saas-standards#2, ADR 0015); só o orquestrador escreve nela. A sessão não mantém lista própria: termina cada resultado com "O que o Jean faz à mão", só o obrigatório, passo a passo.',
  '- **GitHub Actions econômico (ADR 0016):** todo workflow de PR com `concurrency` e `cancel-in-progress` (a publicação e a cópia não cancelam), `timeout-minutes`, `paths` nos testes pesados (os de tela só quando mexe em tela; PR só de `docs/` roda só a conferência leve), o leve antes do pesado, cache, só `ubuntu-latest` e rotina agendada no mínimo necessário.',
  '- **Recurso compartilhado: pare e pergunte.** A VPS da Hostinger e o Dokploy são de todos os projetos (ADR 0011); dentro deles, cada projeto tem o seu n8n, banco e Evolution, sem nada dividido entre projetos. A "Central RXSync" é o painel admin do RXSync e **fica**.',
];
{
  const c = join(RAIZ, 'CLAUDE.md');
  if (!existsSync(c)) erro('CLAUDE.md', 'não existe');
  else {
    const t = ler(c);
    if (!t.startsWith('<!-- bloco-saas-standards v11 — início')) erro('CLAUDE.md', 'não começa pelo bloco v11 do saas-standards');
    if (!t.includes('<!-- bloco-saas-standards v11 — fim -->')) erro('CLAUDE.md', 'falta a marca de fim do bloco v11');
    // As linhas do bloco v11 (variante privada), como no templates/CLAUDE.md do saas-standards.
    for (const trecho of BLOCO_V11) if (!t.includes(trecho)) erro('CLAUDE.md', `o bloco v11 foi mudado: falta "${trecho.slice(0, 60)}…"`);
  }
}

// Confere uma lista numerada: sem repetição, na ordem pedida e com o "Próximo número livre" certo.
function conferirNumeracao(arquivo, prefixo, regexItem, ordem, regexUsados = null) {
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
  // Números já usados fora da lista (as questões respondidas) também contam para o próximo livre.
  const usados = regexUsados ? [...t.matchAll(regexUsados)].map((m) => Number(m[1])) : [];
  for (const n of usados) {
    if (vistos.has(n)) erro(arquivo, `${prefixo}-${String(n).padStart(3, '0')} está aberta e respondida ao mesmo tempo`);
  }
  const maior = Math.max(0, ...nums, ...usados);
  if (!proximo) erro(arquivo, `falta a linha "Próximo número livre: **${prefixo}-NNN**"`);
  else if (Number(proximo[1]) !== maior + 1) {
    erro(arquivo, `o próximo número livre é ${prefixo}-${String(maior + 1).padStart(3, '0')}, não ${prefixo}-${proximo[1]}`);
  }
  return new Set([...vistos, ...usados]);
}

// 4 e 5: decisões e questões.
const decisoes = conferirNumeracao('docs/decisoes.md', 'DEC', /^## DEC-(\d{3})\b/gm, 'desc');
const questoes = conferirNumeracao('docs/questoes-abertas.md', 'Q', /^- \*\*Q-(\d{3})\*\*/gm, 'asc', /^- Q-(\d{3}) → DEC-\d{3}/gm);

// Questão e decisão citadas precisam existir (questão aberta ou respondida; o "-NNN" dos modelos não conta).
for (const arquivo of markdowns) {
  const nome = rel(arquivo);
  if (nome.startsWith('.github/')) continue;
  const texto = ler(arquivo);
  if (nome !== 'docs/questoes-abertas.md') {
    for (const m of texto.matchAll(/\bQ-(\d{3})\b/g)) {
      if (!questoes.has(Number(m[1]))) erro(nome, `cita a Q-${m[1]}, que não está em docs/questoes-abertas.md`);
    }
  }
  for (const m of texto.matchAll(/\bDEC-(\d{3})\b/g)) {
    if (!decisoes.has(Number(m[1])) && !texto.includes(`Próximo número livre: **DEC-${m[1]}**`)) {
      erro(nome, `cita a DEC-${m[1]}, que não está em docs/decisoes.md`);
    }
  }
}

// 6: nada de visual em docs/fluxo/.
// Limites de palavra que entendem acento (o \b do JavaScript não entende "ícone" nem "degradê").
// "fonte" sozinha é origem ("a fonte do dado"); "cartão de memória" e "cartão de crédito" não são visual.
const VISUAL = /(?<![\p{L}\p{N}])(cor|cores|fonte da letra|tipografia|tamanho da letra|ícone|ícones|cartão|cartões|modal|modais|carrossel|aba|abas|gaveta|botão flutuante|negrito|sombra|degradê|pixels?|px)(?![\p{L}\p{N}])(?! de (memória|crédito))/iu;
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
  [/\b\d{8,10}:[A-Za-z0-9_-]{35}\b/, 'token de bot do Telegram'],
  // Valor sem espaço, com letra e número misturados (não acusa "Senha: mínimo de 12 letras").
  [/\b(senha|password|api[_-]?key|secret|token)\s*[:=]\s*["']?(?=[^\s"'`]*\d)(?=[^\s"'`]*[A-Za-z])[^\s"'`]{8,}/i, 'senha ou chave escrita'],
];
for (const arquivo of todos) {
  const nome = rel(arquivo);
  if (!TEXTO.has(extname(arquivo)) || nome === 'scripts/verificar.mjs') continue;
  const linhas = ler(arquivo).split('\n');
  linhas.forEach((linha, i) => {
    for (const [re, oque] of SEGREDOS) if (re.test(linha)) erro(`${nome}:${i + 1}`, `parece ${oque}`);
  });
}

// 8: o design é em HTML (ADR 0004, DEC-079); nenhum arquivo cita a ferramenta de design de terceiros.
{
  const ferramenta = new RegExp('fig' + 'ma', 'i'); // montado em pedaços para este arquivo não se acusar
  for (const arquivo of todos) {
    if (ferramenta.test(readFileSync(arquivo, 'latin1'))) erro(rel(arquivo), 'cita a ferramenta de design de terceiros; o design é em HTML (DEC-079)');
  }
}

if (erros.length) {
  console.error(`✗ ${erros.length} problema(s):`);
  for (const e of erros) console.error(`  - ${e}`);
  process.exit(1);
}
console.log(`✓ Conferência ok: ${markdowns.length} documentos, links, numeração, fluxo sem visual, nenhum segredo e o design em HTML.`);
