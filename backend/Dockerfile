FROM oven/bun:1 AS base
WORKDIR /usr/src/app

COPY package.json ./
RUN bun install --production

COPY tsconfig.json ./
COPY src ./src

ENV NODE_ENV=production
USER bun
EXPOSE 4000

CMD ["bun", "run", "src/index.ts"]
