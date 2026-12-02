# Questões abertas

O que falta o Jean decidir, juntado de todos os documentos. Cada documento também termina com as suas questões, no
lugar em que elas aparecem.

Como funciona:

- cada questão tem um número (`Q-NNN`), o documento de onde veio e uma sugestão;
- a sugestão é só um ponto de partida: o Jean pode responder "sim", "não" ou outra coisa;
- quando o Jean responde, a resposta vira uma decisão (`DEC-NNN` em [decisoes.md](decisoes.md)) e a questão sai
  daqui, no mesmo PR.

Próximo número livre: **Q-143**. As respondidas ficam na seção "Respondidas", no fim, e o número
nunca é reusado.

Entre parênteses, o documento de onde a questão veio.

## Em aberto

As Q-001 a Q-131 estão respondidas (DEC-005 a DEC-077 e DEC-080 a DEC-105). As próximas nascem no fluxograma
(`docs/fluxo/`) e nos planos (`docs/planos/`), no fim de cada documento.

- **Q-132** (planos/cadastro-clientes) Quando o plano é executado: agora, durante a Fase 1, ou só na Fase 2?
  *Sugestão:* agora (o que muda a regra do `CLAUDE.md` de que a Fase 1 é só documentos, sem servidor nem banco, para
  esta exceção), só a parte do formulário (as partes 1, 2 e 5: o banco, o workflow 10 gravando, a limpeza e a
  Política), porque o site já recebe contatos e hoje nada fica guardado. As propostas, as vendas e as casas vendidas
  entram com o painel, na Fase 2. Até lá, a venda segue pelo e-mail do `sac@`.
- **Q-133** (planos/cadastro-clientes) Quantos anos é o prazo fiscal que vem depois do contrato e da garantia (DEC-031)?
  *Sugestão:* 5 anos depois do fim da garantia, o prazo geral dos tributos (Código Tributário Nacional, art. 173 e
  174), a confirmar pelo Jean, como tarefa jurídica (como na DEC-016).
- **Q-134** (planos/cadastro-clientes) Onde ficam o PDF da proposta e o contrato assinado?
  *Sugestão:* fora do banco, num volume do projeto `avx` no Dokploy, com o mesmo backup da VPS e os mesmos prazos da
  seção 4, nunca no GitHub nem em e-mail aberto; o banco guarda só o nome do arquivo.
- **Q-135** (fluxo/instalacao) Quem prepara a Central, e quando?
  *Sugestão:* a AVX, na base, antes de ir à casa: instala a versão testada do sistema (a mesma da onda de
  atualizações, DEC-010), gera a chave própria do túnel com a etiqueta `central` (DEC-023) e confere que ela aparece no
  painel. O instalador só a liga na casa. Quem faz é o administrador, até haver uma equipe de suporte.
- **Q-136** (fluxo/instalacao) Como o código de entrada chega ao titular na entrega?
  *Sugestão:* na própria casa, sem SMS: o App AVX do instalador mostra um código de entrega, válido por 1 hora; o
  titular instala o App AVX, digita o celular e o código, e vira o titular. Assim nada sai da casa pela AVX, como no
  convite (DEC-092). Se ele não puder estar na entrega, o administrador gera um código novo pelo painel e o manda pelo
  compartilhar do próprio celular, com a mensagem pronta, ao celular do morador final que está no cadastro (DEC-025),
  como no convite.
- **Q-137** (fluxo/instalacao) A entrega tem um termo assinado, e quando começa a garantia?
  *Sugestão:* sim, um termo de entrega assinado pelo gov.br (como o contrato, DEC-100), com a lista dos aparelhos, das
  cenas de entrega e das automações; a data do termo é o começo dos "5 anos de garantia com check-ups anuais
  inclusos" e do prazo de quem comprou (DEC-031). O restante do pagamento vence nessa data (DEC-101).
- **Q-138** (fluxo/instalacao) Como e quando o projeto da casa chega à AVX?
  *Sugestão:* na entrega, a Central manda o `projeto_casa` pelo túnel da frota ao servidor da AVX, que o guarda (onde,
  no `arquitetura.md`); a cada mudança feita pela equipe (DEC-048) ou visita (DEC-049), ele é mandado de novo. O
  renomear do titular (DEC-048) também atualiza os nomes no projeto, para a casa voltar com os nomes de agora. O que a
  família cria depois (cenas, regras, histórico) nunca vai (DEC-017).
- **Q-139** (fluxo/instalacao) Na incorporadora, o que acontece se a unidade fica pronta sem o morador final informado?
  *Sugestão:* a Central fica instalada e testada, sem titular, só com os sinais técnicos; o acesso do instalador fecha
  ao fim da instalação; quando a incorporadora informar o morador final (DEC-025), a entrega acontece como na Q-136,
  com o código gerado pelo administrador. Isso muda em parte a DEC-030 (o acesso fecha ao fim da instalação, e não na
  entrega) e cria um estado novo da casa, "instalada, sem titular", que entra no `fluxo/casa.md` (seção 7).
- **Q-140** (fluxo/instalacao) Quem monta o gêmeo a partir da planta?
  *Sugestão:* a equipe da AVX monta o gêmeo pela planta antes da instalação (a planta vem da visita ou do estudo,
  DEC-099), e o instalador só põe cada aparelho no lugar; o projeto da casa sai pronto.
- **Q-141** (fluxo/instalacao) Onde, no App AVX da casa em instalação, o instalador adiciona os aparelhos (os do catálogo e os do
  cliente), integra as câmeras, instala os sensores de segurança e põe cada aparelho no lugar do gêmeo? Hoje a árvore
  não tem essas ações (e o instalador não vê S3).
  *Sugestão:* uma tela só do instalador, "Montar a casa", em Ajustes, que existe só na casa em instalação e some na
  entrega: os ambientes, cada um com "adicionar aparelho" (do catálogo ou do cliente) e "pôr no lugar" no gêmeo; as
  câmeras do cliente; os sensores de segurança. Entra na árvore com DEC, e nenhum outro papel a vê.
- **Q-142** (fluxo/instalacao) Criar um ambiente (4 toques) e montar uma cena de entrega (4, mais 1 por estado) podem passar da meta?
  *Sugestão:* sim, como mais duas exceções à meta da DEC-013, como as da DEC-071 e da DEC-096: digitar o nome é um
  toque, e as duas são trabalho de montar a casa, de vez em quando.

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
- Q-123 → DEC-097
- Q-124 → DEC-098
- Q-125 → DEC-099
- Q-126 → DEC-100
- Q-127 → DEC-101
- Q-128 → DEC-102
- Q-129 → DEC-103
- Q-130 → DEC-104
- Q-131 → DEC-105
