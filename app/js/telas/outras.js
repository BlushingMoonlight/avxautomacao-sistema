// A parte do App AVX que ainda não está no código: a conversa com o mordomo. A prancheta dela está aprovada
// (docs/design/pranchetas.md) e entra num PR próprio do plano (PR 17). Até lá, a tela diz isso, sem inventar nada da
// casa. Esta página some quando a conversa entrar.

import { moldura } from './moldura.js';
import { esc } from '../texto.js';

const NOMES = { mordomo: 'Mordomo' };

export function aindaNao({ estado }, secao) {
  return moldura({
    nome: NOMES[secao] || 'App AVX', apoio: estado ? esc(estado.casa.nome) : '', secao,
    voltar: secao === 'mordomo' ? ['#/', 'Casa'] : null,
    corpo: `<div class="estado">
      <p class="estado__titulo">Esta parte ainda não está no código</p>
      <p class="estado__texto">Ela chega num dos próximos PRs do App AVX, a partir da prancheta aprovada.</p></div>`,
  });
}
