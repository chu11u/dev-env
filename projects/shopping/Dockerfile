# ---- Build stage ----
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

# ---- Runtime stage (non-root Node BFF + static SPA) ----
FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3009
COPY --from=build /app/dist ./dist
COPY server.mjs ./server.mjs
COPY src/data/fixtures.json ./src/data/fixtures.json
USER node
EXPOSE 3009
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3009/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "server.mjs"]
