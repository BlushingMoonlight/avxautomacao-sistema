"""A integração da AVX no Home Assistant (DEC-121), para as sessões do Claude e para quem confere os PRs.

Esta pasta vira o componente `avx` do Home Assistant da Central. Por enquanto, só o núcleo (`nucleo/`) está no
código: a entrada do celular, os papéis e o caminho de cada pedido, em Python puro, sem o Home Assistant, testado com
uma casa falsa e um relógio fixo. A ligação ao Home Assistant, a porta própria da integração e o banco local entram
nos PRs seguintes (central/integracao/LEIA-ME.md). O fluxo é o docs/fluxo/integracao.md.
"""
