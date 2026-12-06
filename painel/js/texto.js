// As palavras e os números do painel: o escape do HTML, os números marcados e as datas no horário de Brasília (as
// datas do produto são de Brasília). Nada vem pronto em HTML de fora.

export const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Um número sempre com os algarismos do mesmo tamanho (a classe .numero dos componentes)
export const num = t => `<span class="numero">${esc(t)}</span>`;

const BR = { timeZone: 'America/Sao_Paulo' };
export const hora = iso => new Date(iso).toLocaleTimeString('pt-BR', { ...BR, hour: '2-digit', minute: '2-digit' });
export const dia = iso => new Date(iso).toLocaleDateString('pt-BR', { ...BR, day: '2-digit', month: '2-digit' });

// O dia de ontem, em Brasília
export const ontem = (agora = Date.now()) => dia(new Date(agora - 86400000).toISOString());

// Há quantas horas, arredondado para baixo, a partir de agora
export const horasDesde = (iso, agora = Date.now()) => Math.floor((agora - new Date(iso)) / 3600000);

export const conta = (n, um, varios) => `${num(n)} ${n === 1 ? um : varios}`;
