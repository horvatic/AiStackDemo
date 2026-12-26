FROM node:24-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY *.js ./
COPY public ./public
COPY test ./test
USER node
CMD ["node", "web.js"]
