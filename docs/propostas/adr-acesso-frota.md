# Proposta de ADR: o acesso remoto da AVX à frota de Centrais

> **Virou o ADR 0010 do `saas-standards`** (01/12/2026): **Headscale** no Dokploy da VPS, com o cliente do Tailscale
> nas Centrais apontado para o servidor da AVX, uma chave por Central e as regras (ACL) com a etiqueta `central`. O
> ADR escolheu a opção B, e não a A proposta abaixo, porque o plano grátis do Tailscale é só para uso não comercial
> e o Jean pediu "grátis e sem mudar depois". Aplicado na DEC-023. Este arquivo fica como o registro da comparação.

Para o orquestrador (a sessão do `saas-standards`), que escreveu o ADR. Escrito em 01/12/2026 a partir da DEC-010.
Decisão transversal é ADR, e o ADR vence a DEC.

## Contexto

- Cada casa tem uma Central (Raspberry Pi 5 com o Home Assistant e o Postgres local, DEC-006 e DEC-009).
- A AVX precisa chegar a cada Central para suporte, para atualizar em ondas e para o painel técnico (DEC-010).
- O Jean decidiu (DEC-010): **sem Nabu Casa** e **sem abrir porta no roteador do cliente**. Então, **um túnel que sai
  da Central**.
- O cliente não pode cortar o acesso da AVX (DEC-010); o risco com a LGPD e o CDC é tarefa jurídica do Jean (DEC-016).
- O Jean trabalha só pelo iPad: o que for escolhido precisa ser operado de lá.
- A VPS da Hostinger e o Dokploy são de todos os projetos: servidor novo neles é recurso compartilhado. (Pelo ADR 0011,
  DEC-053, o Headscale fica no projeto próprio da AVX do Dokploy.)

## O que o acesso precisa garantir

1. **Só saída:** a Central disca para fora; nada entra pelo roteador do cliente.
2. **Uma chave por Central**, que pode ser desfeita uma a uma (no "entregar a casa", DEC-012, ou com a Central roubada).
3. **Isolamento:** a AVX alcança as Centrais; uma Central nunca alcança outra.
4. **Registro:** quem entrou, em qual Central, quando. (Não adotado: entrar numa Central não deixa registro, DEC-041 e item 6 do ADR 0010.)
5. **A casa não depende do túnel:** sem ele, tudo funciona; só o suporte e o painel param.
6. **Operável pelo iPad** e sem servidor novo na VPS compartilhada sem decisão.

## Opções

| Opção | Como funciona | A favor | Contra |
| --- | --- | --- | --- |
| A. Tailscale | Rede privada gerenciada (WireGuard por baixo); a Central entra com uma chave própria; regras por etiqueta | Sem servidor próprio; regras de isolamento prontas; desfazer uma Central é um toque; app no iPad | Serviço de terceiro (vê os metadados da rede, não o conteúdo); custo conforme o plano e o número de aparelhos (conferir na hora) |
| B. Headscale | O mesmo cliente da opção A, com o servidor de coordenação hospedado pela AVX | Sem terceiro na coordenação; o mesmo cliente nas Centrais (migrar da A pede apontar cada uma para o servidor novo e autorizá-la de novo) | Precisa de servidor (na VPS compartilhada é recurso compartilhado); manutenção é da AVX |
| C. WireGuard com um servidor da AVX | Cada Central disca para um servidor central | Sem terceiro; simples | Porta aberta no servidor da AVX; chaves e registro feitos à mão |
| D. Cloudflare Tunnel | A Central abre um túnel para a Cloudflare, com login na frente | Sem servidor; bom para páginas web | A Cloudflare abre o tráfego das páginas no meio do caminho; pior para dado da casa |
| E. SSH reverso | A Central mantém uma conexão SSH com um servidor | Muito simples | Frágil, sem gestão nem regras; não escala |

## Proposta

**Opção A (Tailscale) para começar**, com a B (Headscale) como saída planejada se o custo ou a dependência pesarem: as
Centrais mantêm o mesmo cliente; cada uma é apontada para o servidor novo e autorizada de novo.

- Cada Central entra com a etiqueta `central` e uma chave só dela; a regra de isolamento deixa só os aparelhos da AVX
  falarem com as Centrais.
- O painel técnico (DEC-010) e as atualizações em ondas usam o mesmo túnel; o painel recebe **só sinais técnicos**.
- ~~Entrar numa Central para suporte fica registrado.~~ Não adotado: não há registro (DEC-041).
- A conta da AVX no serviço tem verificação em duas etapas e pouquíssimos administradores (o Jean), porque abre todas
  as casas.
- O túnel é tratamento de dados pela AVX (DEC-012): entra na Política de Privacidade e nos Termos (DEC-015, DEC-016).

## Fora desta proposta

- **O acesso do morador de fora de casa** pelo App AVX (parte da mensalidade, DEC-011) é outro caminho, com outro
  público: entra no `fluxo/arquitetura.md` na etapa 3 da Fase 1 e, se for transversal, em outro ADR.
- **O mordomo pela OpenAI e pelo WhatsApp** (DEC-007, DEC-009) não passa por este túnel.

## Questões abertas para o Jean (respondidas)

Nenhuma: a Q-039 virou a DEC-016 e a Q-038, a DEC-015.
