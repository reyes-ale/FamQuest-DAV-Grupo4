FROM node:20-alpine
WORKDIR /app
COPY services/recompensas/package*.json ./
RUN npm install --omit=dev
COPY services/recompensas/src ./src
COPY docs/FamQuestAPI.yaml ./FamQuestAPI.yaml
CMD ["node", "src/index.js"]
