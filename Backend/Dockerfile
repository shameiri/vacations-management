FROM node:24-bookworm-slim

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY src/ ./src/
COPY uploads/ ./uploads/

EXPOSE 3001

CMD ["npm", "start"]