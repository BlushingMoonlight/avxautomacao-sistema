// As partes do App AVX que ainda não estão no código: Cenas, Segurança, Ajustes e a conversa com o mordomo. As
// pranchetas delas estão aprovadas (docs/design/pranchetas.md), e cada uma entra num PR próprio do plano (PR 15 e
// PR 17). Até lá, a tela diz isso, sem inventar nada da casa. Esta página some quando a última seção entrar.

import { moldura } from './moldura.js';
import { esc } from '../texto.js';

const NOMES = { cenas: 'Cenas', seguranca: 'Segurança', ajustes: 'Ajustes', mordomo: 'Mordomo' };

export function aindaNao({ estado }, secao) {
  return moldura({
    nome: NOMES[secao] || 'App AVX', apoio: estado ? esc(estado.casa.nome) : '', secao,
    voltar: secao === 'mordomo' ? ['#/', 'Casa'] : null,
    corpo: `<div class="estado">
      <p class="estado__titulo">Esta parte ainda não está no código</p>
      <p class="estado__texto">Ela chega num dos próximos PRs do App AVX, a partir da prancheta aprovada.</p></div>`,
  });
}
