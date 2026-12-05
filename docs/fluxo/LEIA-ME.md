# Fluxo: o esqueleto do produto AVX

Esta pasta descreve **o que** o produto tem e **como** cada pessoa usa, sem nenhum visual. É o passo 1 do método
(DEC-003, `standards/fluxograma.md` do `saas-standards`): primeiro o fluxo, depois a pesquisa de design, o protótipo em
HTML e o código (ADR 0004, DEC-079).

O fluxograma é o mapa **completo e vivo** do produto: cada tela, ação, aviso e comando tem registrado de onde nasce,
para onde vai, que dado lê, que dado grava, com o que se conecta e a quantos toques (ou frases) fica.

## A regra desta pasta

Aqui se escreve só o que a pessoa vê, o que ela faz, em que ordem e com quantos toques, e de onde cada dado vem e para
onde vai. Aqui **não** entram:

- cor, fonte, tamanho, espaçamento ou ícone;
- nome de componente visual (cartão, modal, carrossel, aba, gaveta, botão flutuante);
- posição na tela ("no canto", "embaixo") além da ordem em que as coisas aparecem.

Em vez de "um cartão com a temperatura da sala", escreva "a sala: temperatura, umidade e quem está nela, nesta
ordem". O jeito de mostrar vem depois, na pesquisa de design e no protótipo em HTML. O `scripts/verificar.mjs` acusa as palavras de
visual nos outros documentos desta pasta.

Também valem as regras do `saas-standards`: o esqueleto é completo (nada de "fica para depois": o que não entra na
primeira entrega leva a ordem de implementação), toda mudança de comportamento atualiza esta pasta no mesmo PR, e o que
não se sabe vai para as questões, nunca para o texto como se estivesse decidido.

## Os jeitos de comandar a casa

A AVX tem mais de uma porta de entrada para a mesma casa. O fluxograma desenha todas, com a mesma árvore e os mesmos
nomes (DEC-007):

- **o toque físico:** interruptor e keypad (AVX-Touchpad), que sempre funcionam;
- **o App AVX:** o gêmeo digital, as cenas, o mordomo (por texto e por voz) e os ajustes;
- **as assistentes de mercado:** comandam as cenas;
- **o WhatsApp:** o mordomo atende também por lá, pela Evolution, sem trancar nem destrancar a porta e sem mexer no alarme (DEC-018);
- **a casa sozinha:** as automações e o que o mordomo faz por conta, dentro das regras do titular (DEC-008).


## Como contar os toques

- No app, o ponto de partida é o **início** (a primeira tela depois de abrir), com a pessoa já dentro da conta.
- Conta cada toque até chegar ao que a pessoa queria, incluindo o de confirmar. Digitar um texto conta como um toque.
- Na voz, conta cada frase que a pessoa diz, incluindo a de confirmar.
- No keypad, conta cada aperto.
- No WhatsApp, conta cada mensagem que a pessoa manda, incluindo a de confirmar.
- Meta (DEC-013, a mesma do Toada): o que é de **todo dia** (luz, cena, clima, cortina) fica a **1 ou 2 toques** (ou
  frases); o resto, a **até 3**.

## Os documentos, na ordem em que serão escritos

São escritos na etapa 3 da Fase 1 (Issue #1), um PR por documento, nesta ordem. Os que já existem têm link. As
respostas do Jean às Q-001 a Q-080 estão nas DEC-005 a DEC-022 e DEC-024 a DEC-052 (a DEC-023 aplica o ADR 0010, e a
DEC-053, o ADR 0011) e na
[visão](../produto/visao.md).

| Documento | O que responde |
| --- | --- |
| [pessoas.md](pessoas.md) | Quem compra (morador, incorporadora, arquiteto), quem usa (titular e morador), o instalador e o suporte da AVX, e o que cada um pode |
| [dados.md](dados.md) | O dicionário: que informações existem, de onde vêm, onde ficam (casa ou nuvem), quem usa e o que é sensível; e a lista fechada do que sai da casa, com destino e finalidade (DEC-015) |
| [casa.md](casa.md) | O modelo da casa: ambientes, aparelhos, cenas, automações e como o gêmeo 3D representa cada um |
| [arvore.md](arvore.md) | As seções, telas e ações do App AVX, e a quantos toques cada uma fica do início |
| [mordomo.md](mordomo.md) | O mordomo: o que sabe, o que faz sozinho, quando fala, o tom e o que nunca faz (com o convite e o renomear pela voz, DEC-071) |
| [jornadas.md](jornadas.md) | As situações do dia a dia, passo a passo, com a conta dos toques e das frases |
| [venda.md](venda.md) | Do simulador do site à casa vendida: o projeto, a proposta, a venda e o cadastro de clientes (DEC-011, DEC-022) |
| [instalacao.md](instalacao.md) | Da casa vendida à casa entregue: o projeto, a instalação, o gêmeo e a primeira conta |
| [frota.md](frota.md) | Como a AVX acompanha, atualiza e dá suporte às centrais sem ver a vida da casa, e o "entregar a casa" |
| [arquitetura.md](arquitetura.md) | O que roda na casa e o que roda na nuvem, o banco local, o projeto guardado pela AVX (DEC-017) e o acesso remoto (ADR 0010) |
| [integracao.md](integracao.md) | A integração da AVX na Central: quem fala com ela, a entrada do celular com o código e o caminho de cada pedido do App AVX até o Home Assistant |
| [material.md](material.md) | O material de vendas (para arquitetos, para quem vai morar na casa e a ficha técnica): o que cada página responde, para quem e a chamada única (DEC-177 a DEC-180) |
| [funcionalidades.md](funcionalidades.md) | A lista única de tudo o que o produto faz, quem usa, onde fica, a peça do plano que o constrói e o estado de cada item |

## Termos usados

- **Central:** a Central de Controle (AVX-Pro-Server), o Raspberry da casa com o Home Assistant e o Postgres local
  (DEC-006).
- **Mordomo:** a IA do produto. Fala como "a casa", sem nome; os moradores podem dar um nome (DEC-008).
- **Gêmeo:** o gêmeo digital 3D da casa.
- **Cena:** um conjunto de estados que se liga de uma vez ("Cinema", "Dormir").
- **Automação:** uma regra que a casa cumpre sozinha ("quando o sol bater na fachada, baixa a cortina").
- **Titular:** quem responde pela casa no produto e liga as regras; o outro papel da casa é o **morador** (DEC-005).
- **Instalador:** o parceiro credenciado que instala; só acessa a casa em obra (DEC-011).
- **Frota:** todas as centrais instaladas pela AVX.

## Questões abertas para o Jean

Nenhuma neste documento. As de cada documento do fluxograma ficam no fim dele e em
[questoes-abertas.md](../questoes-abertas.md); as de [pessoas.md](pessoas.md), [dados.md](dados.md) e
[casa.md](casa.md) e [arvore.md](arvore.md) estão todas respondidas (a Q-103, que veio da DEC-073, virou a DEC-075); as de
[mordomo.md](mordomo.md), as Q-106 a Q-114, viraram as DEC-080 a DEC-088, e as Q-115 a Q-117, as DEC-089 a DEC-091; as de [jornadas.md](jornadas.md), as Q-118 a Q-122, viraram
as DEC-092 a DEC-096. A Q-123, da [arvore.md](arvore.md), virou a DEC-097, e as Q-124 a Q-131, do [venda.md](venda.md), as DEC-098 a
DEC-105; as Q-135 a Q-142, do [instalacao.md](instalacao.md), as DEC-110 a DEC-117, e a Q-147, a DEC-124; as Q-153 a Q-158, do [frota.md](frota.md), as DEC-130 a DEC-135; as Q-159 a Q-164, do [arquitetura.md](arquitetura.md), as DEC-136 a DEC-141, e as Q-168
a Q-170, as DEC-145 a DEC-147; as Q-171 e Q-172, da [arvore.md](arvore.md), as DEC-150 e DEC-151; as Q-173 e Q-174,
da prancheta de Segurança, sobre a [arvore.md](arvore.md), as DEC-153 e DEC-154; as Q-175 a Q-177, da
prancheta de Ajustes, sobre a [arvore.md](arvore.md), as DEC-156 a DEC-158; a Q-178, da prancheta do painel, sobre o
[frota.md](frota.md), a DEC-165; as Q-179 a Q-181, do rascunho jurídico ([`docs/juridico/`](../juridico/politica-e-termos.md)), sobre o
[mordomo.md](mordomo.md), o [dados.md](dados.md) e a [arvore.md](arvore.md), as DEC-166 a DEC-168; e a Q-182, da
prancheta do mordomo, sobre a [arvore.md](arvore.md), a DEC-169; e as Q-183 a Q-185, da seção Casa do App AVX em
código ([`app/`](../../app/LEIA-ME.md)), sobre a [arvore.md](arvore.md), a DEC-172; as Q-186 e Q-187, da seção Ajustes em código,
sobre os toques de duas ações e o dia do lembrete do mês na [arvore.md](arvore.md), as DEC-174 e DEC-175; e a Q-188, da
conversa com o mordomo em código, sobre o nome da criança no nome de um ambiente, no [mordomo.md](mordomo.md), a
DEC-176; e as Q-189 a Q-191, do [material.md](material.md) (por onde se marca a reunião, a ficha técnica e a linha da
reserva técnica), as DEC-178 a DEC-180; e a Q-198, da rede, a DEC-181; e as Q-200 e Q-202, do radar que "ignora pets" e da tomada que mede, as DEC-183 e
DEC-184; e as Q-199, Q-201, Q-203 e Q-204, dos modelos, da linha do fornecedor, da tomada de 20 A e do rádio no chip, as
DEC-185 a DEC-188; e as Q-192 a Q-197, da ficha técnica no [material.md](material.md), com as Q-205 e Q-206, da
[lista de compras](../planos/lista-de-compras.md), a DEC-193 (cada nome AVX é uma família de produto).
