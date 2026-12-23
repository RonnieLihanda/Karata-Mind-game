FROM node:26-bookworm-slim
WORKDIR /app
COPY server.cjs index.html game.js online.js ./
ENV HOST=0.0.0.0 PORT=3000 DB_PATH=/data/karata.sqlite
RUN mkdir -p /data && chown node:node /data
EXPOSE 3000
CMD ["sh", "-ec", "chown node:node /data && exec runuser -u node -- node server.cjs"]
