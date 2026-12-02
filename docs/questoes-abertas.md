# Questões abertas

O que falta o Jean decidir, juntado de todos os documentos. Cada documento também termina com as suas questões, no
lugar em que elas aparecem.

Como funciona:

- cada questão tem um número (`Q-NNN`), o documento de onde veio e uma sugestão;
- a sugestão é só um ponto de partida: o Jean pode responder "sim", "não" ou outra coisa;
- quando o Jean responde, a resposta vira uma decisão (`DEC-NNN` em [decisoes.md](decisoes.md)) e a questão sai
  daqui, no mesmo PR.

Próximo número livre: **Q-132**. As respondidas ficam na seção "Respondidas", no fim, e o número
nunca é reusado.

Entre parênteses, o documento de onde a questão veio.

## Em aberto

As Q-001 a Q-122 estão respondidas (DEC-005 a DEC-077 e DEC-080 a DEC-096). As próximas nascem no fluxograma (`docs/fluxo/`), no fim de
cada documento.

- **Q-123** (fluxo/arvore) Onde entra, na ordem do início (AV), o aviso da parte de uma cena que espera confirmação
  (a porta ou o alarme, quando a cena foi ligada pelo keypad ou pela assistente de mercado, DEC-094)?
  *Sugestão:* junto do aviso da casa vazia, logo depois do de segurança, porque os dois são sobre a porta e o alarme.
  Vai ao titular e aos moradores adultos, como o da casa vazia (o keypad não sabe quem apertou), e some sozinho se
  alguém trancar ou armar antes.
- **Q-124** (fluxo/venda) Como o contato do site entra no cadastro de clientes, e onde a venda trabalha?
  *Sugestão:* o cadastro fica no servidor da AVX, num banco próprio do projeto `avx` no Dokploy (ADR 0012), criado por
  plano aprovado e desenhado no `arquitetura.md`; isso traz de volta o `sql/` e a publicação do SQL que a DEC-077 tirou,
  por decisão nova. O workflow 10 passa a gravar o contato lá (com o projeto do simulador como dado, não como texto),
  além do e-mail ao `sac@`, e a Política ganha versão nova no mesmo par de PRs. A venda e o administrador trabalham numa
  seção "Clientes" do mesmo painel da AVX que o `frota.md` desenhar, sem nada das casas. Se alguém além do Jean passar
  a ler o `sac@`, a DEC-065 e a Política mudam junto. Até lá, o Jean registra à mão só quem seguir para a proposta.
- **Q-125** (fluxo/venda) Há visita técnica antes da proposta?
  *Sugestão:* sim, na casa pronta, uma visita da própria venda, sem custo; na casa em obra, o estudo a partir da planta.
  A proposta sai depois. O instalador não visita antes da venda, porque ele só lê do cadastro o nome e o celular do
  morador final (DEC-034).
- **Q-126** (fluxo/venda) Como a proposta chega ao cliente, por quanto tempo vale e como ele aceita?
  *Sugestão:* em PDF, pelo e-mail da AVX, com a versão e a validade de 15 dias; o aceite é o contrato assinado por
  assinatura eletrônica grátis (a do gov.br), que vira a `venda`. Na incorporadora, assina o representante dela.
- **Q-127** (fluxo/venda) Como e quando o cliente paga o projeto e a instalação?
  *Sugestão:* um sinal na assinatura e o resto na entrega, por Pix ou boleto na conta da AVX, sem plataforma de
  cobrança no começo. A mensalidade (DEC-032) é outro assunto, depois da entrega.
- **Q-128** (fluxo/venda) As opções comerciais e industriais do formulário (loja, escritório, hotel, indústria, galpão, silo)
  continuam, se o produto é só residencial (DEC-005)?
  *Sugestão:* saem do formulário num PR do `avxautomacao` (com o par no `n8n/` do workflow 10, se ele conferir a
  lista), ficando Projeto Residencial, Estudo de Viabilidade, Incorporadora, Parceria Arquiteto e Outro.
- **Q-129** (fluxo/venda) Na incorporadora, como a proposta e a venda se dividem pelas unidades?
  *Sugestão:* uma proposta por empreendimento, com as unidades listadas; cada unidade vira uma casa no produto, com a
  própria Central e o próprio `morador_final`, informado antes da entrega daquela unidade.
- **Q-130** (fluxo/venda) Como o administrador passa a casa vendida ao instalador (DEC-030)?
  *Sugestão:* pelo painel da AVX, ao registrar a venda: ele escolhe um instalador credenciado e abre o acesso dele só
  àquela casa; o instalador recebe o nome e o celular do morador final (DEC-034) e o que a instalação precisa, que é
  desenhado no `instalacao.md`. Se ele precisar do projeto do simulador, isso muda a DEC-034 e o `dados.md` (seção 2).
- **Q-131** (fluxo/venda) O endereço da obra entra no cadastro de clientes? Hoje o `cliente_local` é só o estado e a cidade.
  *Sugestão:* sim, um dado novo, o `endereco_obra`, gravado pela venda só depois do aceite da proposta (ou para a
  visita, se a Q-125 for aceita); lido pela venda, pelo administrador e, até a entrega, pelo instalador daquela casa
  (o que muda a DEC-034); guardado pelo prazo de quem comprou (DEC-031). Nunca sai em PR, Issue nem log.

## Respondidas

Cada questão respondida fica aqui, com a decisão que a respondeu (`- Q-NNN → DEC-NNN`), para o número nunca ser
reusado.

- Q-001 → DEC-005
- Q-002 → DEC-005
- Q-003 → DEC-005
- Q-004 → DEC-005
- Q-005 → DEC-006
- Q-006 → DEC-006
- Q-007 → DEC-006
- Q-008 → DEC-006
- Q-009 → DEC-007
- Q-010 → DEC-008
- Q-011 → DEC-007
- Q-012 → DEC-008
- Q-013 → DEC-008
- Q-014 → DEC-008
- Q-015 → DEC-009
- Q-016 → DEC-009
- Q-017 → DEC-006
- Q-018 → DEC-009
- Q-019 → DEC-009
- Q-020 → DEC-010
- Q-021 → DEC-010
- Q-022 → DEC-010
- Q-023 → DEC-010
- Q-024 → DEC-011
- Q-025 → DEC-011
- Q-026 → DEC-011
- Q-027 → DEC-011
- Q-028 → DEC-011
- Q-029 → DEC-012
- Q-030 → DEC-012
- Q-031 → DEC-012
- Q-032 → DEC-012
- Q-033 → DEC-012
- Q-034 → DEC-009
- Q-035 → DEC-012
- Q-036 → DEC-013
- Q-037 → DEC-014
- Q-038 → DEC-015
- Q-039 → DEC-016
- Q-040 → DEC-017
- Q-041 → DEC-018
- Q-042 → DEC-019
- Q-043 → DEC-020
- Q-044 → DEC-021
- Q-045 → DEC-022
- Q-046 → DEC-024
- Q-047 → DEC-025
- Q-048 → DEC-025
- Q-049 → DEC-026
- Q-050 → DEC-024
- Q-051 → DEC-028
- Q-052 → DEC-029
- Q-053 → DEC-030
- Q-054 → DEC-027
- Q-055 → DEC-027
- Q-056 → DEC-031
- Q-057 → DEC-032
- Q-058 → DEC-033
- Q-059 → DEC-034
- Q-060 → DEC-035
- Q-061 → DEC-036
- Q-062 → DEC-037
- Q-063 → DEC-035
- Q-064 → DEC-038
- Q-065 → DEC-039
- Q-066 → DEC-040
- Q-067 → DEC-041
- Q-068 → DEC-034
- Q-069 → DEC-042
- Q-070 → DEC-043
- Q-071 → DEC-043
- Q-072 → DEC-044
- Q-073 → DEC-045
- Q-074 → DEC-046
- Q-075 → DEC-047
- Q-076 → DEC-048
- Q-077 → DEC-049
- Q-078 → DEC-050
- Q-079 → DEC-051
- Q-080 → DEC-052
- Q-081 → DEC-054
- Q-082 → DEC-055
- Q-083 → DEC-056
- Q-084 → DEC-057
- Q-085 → DEC-058
- Q-086 → DEC-059
- Q-087 → DEC-060
- Q-088 → DEC-061
- Q-089 → DEC-062
- Q-090 → DEC-063
- Q-091 → DEC-064
- Q-092 → DEC-063
- Q-093 → DEC-065
- Q-094 → DEC-066
- Q-095 → DEC-067
- Q-096 → DEC-068
- Q-097 → DEC-066
- Q-098 → DEC-069
- Q-099 → DEC-070
- Q-100 → DEC-071
- Q-101 → DEC-072
- Q-102 → DEC-073
- Q-103 → DEC-075
- Q-104 → DEC-076
- Q-105 → DEC-077
- Q-106 → DEC-080
- Q-107 → DEC-081
- Q-108 → DEC-082
- Q-109 → DEC-083
- Q-110 → DEC-084
- Q-111 → DEC-085
- Q-112 → DEC-086
- Q-113 → DEC-087
- Q-114 → DEC-088
- Q-115 → DEC-089
- Q-116 → DEC-090
- Q-117 → DEC-091
- Q-118 → DEC-092
- Q-119 → DEC-093
- Q-120 → DEC-094
- Q-121 → DEC-095
- Q-122 → DEC-096
