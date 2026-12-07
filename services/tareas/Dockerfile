FROM node:20-alpine

WORKDIR /app

COPY services/tareas/package*.json ./

RUN npm install --omit=dev

COPY services/tareas/src ./src

COPY docs/FamQuestAPI.yaml ./FamQuestAPI.yaml

CMD ["node", "src/index.js"]
