FROM node:24-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY src ./src
COPY demo ./demo
COPY tests ./tests
USER node
CMD ["node", "src/api/server.js"]
