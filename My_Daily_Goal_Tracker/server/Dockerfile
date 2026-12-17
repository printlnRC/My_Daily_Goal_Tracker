FROM node:22-bookworm-slim AS development

WORKDIR /server
RUN apt-get update \
    && apt-get install -y --no-install-recommends openssl \
    && rm -rf /var/lib/apt/lists/*
COPY package*.json ./
RUN npm ci
COPY prisma ./prisma
COPY prisma.config.ts tsconfig.json ./
COPY src ./src
EXPOSE 5000
CMD ["npm", "run", "dev"]

FROM node:22-bookworm-slim AS build

WORKDIR /server
RUN apt-get update \
    && apt-get install -y --no-install-recommends openssl \
    && rm -rf /var/lib/apt/lists/*
COPY package*.json ./
RUN npm ci
COPY prisma ./prisma
COPY prisma.config.ts tsconfig.json ./
COPY src ./src
RUN npm run build

FROM build AS migrator
ENV NODE_ENV=production
CMD ["npx", "prisma", "migrate", "deploy"]

FROM node:22-bookworm-slim AS production-dependencies

WORKDIR /server
COPY package*.json ./
RUN npm ci --omit=dev

FROM node:22-bookworm-slim AS production

ENV NODE_ENV=production
WORKDIR /server
COPY --from=production-dependencies --chown=node:node /server/node_modules ./node_modules
COPY --from=build --chown=node:node /server/node_modules/.prisma ./node_modules/.prisma
COPY --from=build --chown=node:node /server/dist ./dist
USER node
EXPOSE 5000
CMD ["node", "dist/index.js"]
