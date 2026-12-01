# Fluxo: o esqueleto do produto AVX

Esta pasta descreve **o que** o produto tem e **como** cada pessoa usa, sem nenhum visual. É o passo 1 do método
(DEC-003, `standards/fluxograma.md` do `saas-standards`): primeiro o fluxo, depois a pesquisa de design, o Figma e o
código.

O fluxograma é o mapa **completo e vivo** do produto: cada tela, ação, aviso e comando tem registrado de onde nasce,
para onde vai, que dado lê, que dado grava, com o que se conecta e a quantos toques (ou frases) fica.

## A regra desta pasta

Aqui se escreve só o que a pessoa vê, o que ela faz, em que ordem e com quantos toques, e de onde cada dado vem e para
onde vai. Aqui **não** entram:

- cor, fonte, tamanho, espaçamento ou ícone;
- nome de componente visual (cartão, modal, carrossel, aba, gaveta, botão flutuante);
- posição na tela ("no canto", "embaixo") além da ordem em que as coisas aparecem.

Em vez de "um cartão com a temperatura da sala", escreva "a sala: temperatura, umidade e quem está nela, nesta
ordem". O jeito de mostrar vem depois, na pesquisa de design e no Figma. O `scripts/verificar.mjs` acusa as palavras de
visual nos outros documentos desta pasta.

Também valem as regras do `saas-standards`: o esqueleto é completo (nada de "fica para depois": o que não entra na
primeira entrega leva a ordem de implementação), toda mudança de comportamento atualiza esta pasta no mesmo PR, e o que
não se sabe vai para as questões, nunca para o texto como se estivesse decidido.

## Os jeitos de comandar a casa

A AVX tem mais de uma porta de entrada para a mesma casa. O fluxograma desenha todas, com a mesma árvore e os mesmos
nomes. A lista abaixo é a proposta das Q-009 e Q-011, até o Jean responder:

- **o toque físico:** interruptor e keypad (AVX-Touchpad), que funcionam com ou sem internet;
- **o App AVX:** o gêmeo digital, as cenas, o mordomo e os ajustes;
- **a voz:** com o mordomo e com as assistentes de mercado;
- **a casa sozinha:** as automações e o que o mordomo faz por conta, dentro das regras do titular.


## Como contar os toques

- No app, o ponto de partida é o **início** (a primeira tela depois de abrir), com a pessoa já dentro da conta.
- Conta cada toque até chegar ao que a pessoa queria, incluindo o de confirmar. Digitar um texto conta como um toque.
- Na voz, conta cada frase que a pessoa diz, incluindo a de confirmar.
- No keypad, conta cada aperto.
- Meta (proposta, Q-036): o que é de **todo dia** (luz, cena, clima, cortina) fica a **1 toque ou 1 frase**; o que é
  de toda semana, a até 2; o resto, a até 3.

## Os documentos, na ordem em que serão escritos

Nenhum deles existe ainda: são escritos na etapa 3 da Fase 1 (Issue #1), depois das respostas do Jean às questões.

| Documento | O que responde |
| --- | --- |
| `pessoas.md` | Quem usa (titular, morador, convidado, funcionário, instalador, suporte da AVX) e o que cada um pode |
| `dados.md` | O dicionário: que informações existem, de onde vêm, onde ficam (casa ou nuvem), quem usa e o que é sensível |
| `casa.md` | O modelo da casa: ambientes, aparelhos, cenas, automações e como o gêmeo 3D representa cada um |
| `arvore.md` | As seções, telas e ações do App AVX, e a quantos toques cada uma fica do início |
| `mordomo.md` | O mordomo: o que sabe, o que faz sozinho, quando fala, o tom e o que nunca faz |
| `jornadas.md` | As situações do dia a dia, passo a passo, com a conta dos toques e das frases |
| `instalacao.md` | Da casa vendida à casa entregue: o projeto, a instalação, o gêmeo e a primeira conta |
| `frota.md` | Como a AVX acompanha, atualiza e dá suporte às centrais sem ver a vida da casa |
| `arquitetura.md` | O que roda na casa e o que roda na nuvem, o banco local, as cópias e o acesso remoto |
| `funcionalidades.md` | A lista única de tudo o que o produto faz, com a entrega de cada item |

## Termos usados

- **Central:** o Raspberry da casa, com o Home Assistant e o Postgres local (Q-006).
- **Mordomo:** a IA do produto (o nome e o tom são a Q-012).
- **Gêmeo:** o gêmeo digital 3D da casa.
- **Cena:** um conjunto de estados que se liga de uma vez ("Cinema", "Dormir").
- **Automação:** uma regra que a casa cumpre sozinha ("quando o sol bater na fachada, baixa a cortina").
- **Titular:** quem responde pela casa no produto (Q-002).
- **Frota:** todas as centrais instaladas pela AVX.

## Questões abertas para o Jean

As que travam o começo do fluxograma estão em [questoes-abertas.md](../questoes-abertas.md), sobretudo Q-002 (os
papéis), Q-009 e Q-011 (os jeitos de comandar), Q-010 (o que o mordomo faz sozinho) e Q-036 (a meta de toques).
