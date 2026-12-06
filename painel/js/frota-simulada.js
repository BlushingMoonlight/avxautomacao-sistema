// A frota simulada do painel (DEC-213): 12 Centrais inventadas, pelo código ("AVX-" e 4 algarismos, DEC-160), com os
// sinais técnicos que cada uma manda pelo túnel (ligada, espaço, temperatura, versão, internet; nada do que acontece
// na casa e nada de "há quanto tempo ligada", DEC-010, DEC-160). Nenhum nome de morador nem endereço. A frota de
// verdade vem do servidor da AVX, que guarda os sinais 90 dias (DEC-164), no PR dele.
//
// Os estados que a demonstração mostra, pelo endereço:
//   ?papel=administrador | suporte          (quem entrou; o administrador vê tudo, o suporte só Início e Centrais)
//   ?frota=tudo-certo                      (todas as Centrais com sinal: nada pede ação)
//   ?frota=atencao                         (a AVX-0007 com pouco espaço e quente)

const H = 3600000;
const agora = Date.now();
const antes = horas => new Date(agora - horas * H).toISOString();

function central(codigo, versao, uso, temp, extra = {}) {
  return { codigo, versao, anterior: versao === '2026.12' ? '2026.11' : '2026.10', versaoDesde: antes(versao === '2026.12' ? 96 : 600),
    ultimoSinal: antes(0.2), espacoUsado: uso, espacoFolga: true, temperatura: temp, temperaturaNormal: true, internet: true,
    historia: [{ quando: antes(96), texto: `Atualizou para a ${versao}` }], voltar: null, ...extra };
}

export class FrotaSimulada {
  constructor(parametros = new URLSearchParams()) {
    this.papel = parametros.get('papel') === 'suporte' ? 'suporte' : 'administrador';
    // O Jean é o administrador (DEC-029); o suporte, uma pessoa inventada
    this.pessoa = { nome: this.papel === 'suporte' ? 'Lia' : 'Jean', papel: this.papel };
    this.centrais = [
      central('AVX-0007', '2026.12', 38, 51, { historia: [{ quando: antes(96), texto: 'Atualizou para a 2026.12' }, { quando: antes(400), texto: 'Ficou 40 minutos sem internet' }] }),
      central('AVX-0019', '2026.12', 22, 47), central('AVX-0023', '2026.11', 41, 53), central('AVX-0031', '2026.12', 35, 49),
      central('AVX-0042', '2026.12', 29, 50), central('AVX-0058', '2026.11', 47, 55), central('AVX-0066', '2026.12', 31, 46),
      central('AVX-0071', '2026.12', 26, 48), central('AVX-0085', '2026.12', 33, 52), central('AVX-0093', '2026.12', 24, 45),
      central('AVX-0110', '2026.12', 30, 49),
      central('AVX-0142', '2026.11', 44, 49, { ultimoSinal: antes(26), internet: false }),
    ];
    if (parametros.get('frota') === 'tudo-certo') Object.assign(this.um('AVX-0142'), { ultimoSinal: antes(0.2), internet: true });
    if (parametros.get('frota') === 'atencao') Object.assign(this.um('AVX-0007'), { espacoUsado: 93, espacoFolga: false, temperatura: 82, temperaturaNormal: false });
  }

  um(codigo) { return this.centrais.find(c => c.codigo === codigo) || null; }

  // Sem sinal: nenhum sinal há 24 horas ou mais (DEC-131)
  semSinal(c) { return Date.now() - new Date(c.ultimoSinal) >= 24 * H; }

  // Mandar voltar à versão anterior (P1a, DEC-133): só o administrador; volta de madrugada, no horário da casa
  async voltar(codigo) {
    const c = this.um(codigo);
    if (this.papel !== 'administrador') return { ok: false, motivo: 'Só o administrador manda voltar a versão.' };
    if (!c || this.semSinal(c)) return { ok: false, motivo: 'A Central precisa estar com sinal para receber o pedido.' };
    c.voltar = c.anterior;
    return { ok: true };
  }
}
