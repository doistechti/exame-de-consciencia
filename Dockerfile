FROM node:24-alpine

ENV NODE_ENV=production \
    PORT=3000 \
    DB_PATH=/app/data/pesquisa.db \
    TRUST_PROXY=1

WORKDIR /app

COPY package.json ./
COPY server ./server
COPY scripts ./scripts
COPY index.html ./
COPY css ./css
COPY js ./js
COPY img ./img
COPY admin ./admin

# O banco fica em /app/data: monte um volume persistente nesse caminho
RUN mkdir -p /app/data && chown node:node /app/data
USER node

EXPOSE 3000
# Usa a mesma porta do servidor (o EasyPanel pode definir PORT, ex.: 80)
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- "http://127.0.0.1:${PORT}/api/saude" >/dev/null || exit 1

CMD ["node", "server/index.js"]
