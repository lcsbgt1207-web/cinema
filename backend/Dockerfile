FROM node:20-alpine

ENV NODE_ENV=production PORT=3000
WORKDIR /app

COPY backend/package*.json ./
RUN npm ci --omit=dev --ignore-scripts

COPY backend/ ./

# L'utilisateur "node" (non-root) doit pouvoir écrire les caches dans data/.
RUN chown -R node:node /app/data
USER node

EXPOSE 3000
CMD ["node", "server.js"]
