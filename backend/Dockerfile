FROM node:24-bookworm-slim

WORKDIR /app

ENV NODE_ENV=development

RUN apt-get update \
    && apt-get install -y --no-install-recommends openssl \
    && rm -rf /var/lib/apt/lists/*

COPY package*.json ./

RUN npm ci

COPY . .

RUN npx prisma generate && npm run build

EXPOSE 3000

CMD ["sh", "-c", "if [ \"$NODE_ENV\" = \"production\" ]; then npm run start:prod; elif [ \"$NODE_ENV\" = \"development\" ]; then npx prisma db push && npm run db:seed && npm run start:dev; else npm run start:dev; fi"]
