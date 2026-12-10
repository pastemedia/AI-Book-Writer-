FROM node:24-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY index.html welcome.html vite.config.js ./
COPY src ./src
COPY shared ./shared
COPY public ./public
RUN npm run build

FROM node:24-bookworm-slim
ENV NODE_ENV=production PORT=3000 BIND_ADDRESS=0.0.0.0 \
    DATA_DIR=/app/data CHROMIUM_PATH=/usr/bin/chromium
RUN apt-get update && apt-get install -y --no-install-recommends \
    ca-certificates chromium fonts-dejavu-core fonts-noto-core \
    && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY package.json ./
COPY server ./server
COPY companion-skills/ai-book-writer-companion/skills ./companion-skills/ai-book-writer-companion/skills
COPY shared ./shared
RUN install -d -m 0700 -o node -g node /app/data
USER node
EXPOSE 3000
CMD ["node", "server/index.js"]
