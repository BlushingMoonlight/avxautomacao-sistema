# O portão do App AVX (servidor/portao/nginx.conf; ADR 0013, item 4; DEC-204), montado pelo Dokploy a partir deste
# repositório (o contexto é a raiz, para levar a pasta app/). Para quem monta o servidor da AVX.
# A imagem leva as telas do App AVX e a configuração; nenhuma chave, nenhum dado de casa.
FROM nginx:1.27-alpine
RUN rm -f /etc/nginx/conf.d/default.conf
COPY servidor/portao/nginx.conf /etc/nginx/nginx.conf
COPY app/ /usr/share/nginx/html/
# Os testes e as notas do app não vão ao ar
RUN rm -rf /usr/share/nginx/html/testes /usr/share/nginx/html/LEIA-ME.md /usr/share/nginx/html/design/ORIGEM.md
USER nginx
EXPOSE 8080
