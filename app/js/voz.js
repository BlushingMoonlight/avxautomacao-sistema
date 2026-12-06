// A voz do pedido ao mordomo (DEC-020, DEC-215, DEC-217): o celular grava no formato que sabe (MP4 no iPhone, WebM no
// Android), até 60 segundos, e o áudio vai à Central só no "Enviar", em base64, para virar texto na OpenAI. Nada fica
// guardado no App AVX: o áudio vive na memória entre o "Falar" e o "Enviar" (ou o "Cancelar") e o microfone fecha logo.
// Para quem: o app.js, que começa a gravar no toque do "Falar" (o iPhone só abre o microfone num toque) e para no
// "Enviar".

const FORMATOS = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus'];
export const SEGUNDOS = 60;

let gravando = null;   // { gravador, partes, fluxo, tipo, prazo, pronto }

function formato() {
  if (typeof MediaRecorder === 'undefined') return null;
  if (typeof MediaRecorder.isTypeSupported !== 'function') return '';
  return FORMATOS.find(f => MediaRecorder.isTypeSupported(f)) ?? '';
}

function fechar(g) {
  clearTimeout(g.prazo);
  for (const t of g.fluxo.getTracks()) t.stop();
}

// Começa a gravar; sem microfone (sem permissão, sem HTTPS, navegador antigo), não grava e o "Enviar" avisa
export async function comecar() {
  cancelar();
  const tipo = formato();
  if (tipo === null || !navigator.mediaDevices?.getUserMedia) return false;
  const g = { partes: [], tipo };
  gravando = g;
  try {
    g.fluxo = await navigator.mediaDevices.getUserMedia({ audio: true });
  } catch { if (gravando === g) gravando = null; return false; }
  if (gravando !== g) { for (const t of g.fluxo.getTracks()) t.stop(); return false; }   // cancelado enquanto pedia
  // 64 kbps bastam para a fala e deixam 60 segundos bem abaixo dos 2 MB do pedido (DEC-217)
  g.gravador = new MediaRecorder(g.fluxo, { audioBitsPerSecond: 64000, ...(tipo ? { mimeType: tipo } : {}) });
  // Parou (no Enviar ou nos 60 segundos): o microfone fecha na hora, mesmo que a pessoa ainda não tenha enviado
  g.pronto = new Promise(r => { g.gravador.onstop = () => { fechar(g); r(); }; });
  g.gravador.ondataavailable = e => { if (e.data?.size) g.partes.push(e.data); };
  g.gravador.start();
  g.prazo = setTimeout(() => { if (g.gravador.state === 'recording') g.gravador.stop(); }, SEGUNDOS * 1000);
  return true;
}

// Para e devolve { audio: base64, tipo } para o pedido, ou null quando não gravou nada
export async function parar() {
  const g = gravando;
  gravando = null;
  if (!g?.gravador) { if (g?.fluxo) fechar(g); return null; }
  if (g.gravador.state === 'recording') g.gravador.stop();
  await g.pronto;
  fechar(g);
  const tipo = (g.gravador.mimeType || g.tipo || g.partes[0]?.type || '').split(';')[0];
  if (!g.partes.length || !tipo) return null;
  const blob = new Blob(g.partes, { type: tipo });
  const audio = await new Promise(r => { const f = new FileReader(); f.onload = () => r(String(f.result).split(',')[1] || ''); f.onerror = () => r(''); f.readAsDataURL(blob); });
  return audio ? { audio, tipo } : null;
}

// Saiu do "Ouvindo" sem enviar: o áudio é jogado fora e o microfone fecha
export function cancelar() {
  const g = gravando;
  gravando = null;
  if (!g) return;
  if (g.gravador?.state === 'recording') { g.gravador.ondataavailable = null; g.gravador.stop(); }
  if (g.fluxo) fechar(g);
}

export const gravandoAgora = () => gravando !== null;

// O app foi para o fundo (outro app, a tela apagou): a gravação é jogada fora e o microfone fecha
document.addEventListener('visibilitychange', () => { if (document.hidden) cancelar(); });
