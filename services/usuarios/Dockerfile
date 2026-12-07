FROM node:20-alpine

WORKDIR /app

COPY services/usuarios/package*.json ./

RUN npm ci

COPY services/usuarios/src ./src

COPY docs/FamQuestAPI.yaml /docs/FamQuestAPI.yaml

EXPOSE 3001

CMD ["node", "src/index.js"]
