// As palavras e os números do App AVX: o escape do HTML, os números em português (23,5 °C, 70%) e a saudação pela hora.
// Tudo o que a pessoa lê sai daqui ou das telas; nada vem pronto da Central em HTML.

export const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Um número sempre com os algarismos do mesmo tamanho (a classe .numero dos componentes)
export const num = t => `<span class="numero">${esc(t)}</span>`;

export const graus = g => `${Number(g).toLocaleString('pt-BR', { minimumFractionDigits: g % 1 ? 1 : 0, maximumFractionDigits: 1 })} °C`;
export const porcento = p => `${Math.round(p)}%`;

// A hora de um momento, "18:05", no horário de Brasília (as datas do produto são de Brasília)
export const hora = iso => new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' });

export function saudacao(nome, papel, agora = new Date()) {
  if (papel === 'limites') return `Oi, ${nome}`;
  const h = Number(agora.toLocaleString('pt-BR', { hour: '2-digit', hour12: false, timeZone: 'America/Sao_Paulo' }));
  const bom = h >= 5 && h < 12 ? 'Bom dia' : h >= 12 && h < 18 ? 'Boa tarde' : 'Boa noite';
  return `${bom}, ${nome}`;
}

// "1 luz acesa", "3 luzes acesas": o plural das frases do estado de um ambiente
export const conta = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;

// A foto de agora de uma câmera (DEC-070, DEC-217): só uma imagem em base64 que a própria Central montou; qualquer
// outra coisa (um endereço, um script) não vira imagem e a tela mostra o lugar da foto
export function imagemDaFoto(imagem, nome) {
  if (typeof imagem !== 'string' || !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(imagem)) return '';
  return `<img class="foto__imagem" src="${esc(imagem)}" alt="${esc(nome)}">`;
}
