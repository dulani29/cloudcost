# 1) Build the React app
FROM node:22-alpine AS web
WORKDIR /web
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
ARG VITE_SUPPORT_EMAIL
RUN VITE_SUPPORT_EMAIL="$VITE_SUPPORT_EMAIL" npm run build

# 2) Run the API, which also serves the built app
FROM node:22-alpine
ENV NODE_ENV=production PORT=4000
WORKDIR /app/backend
COPY backend/package*.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY backend/src ./src
COPY --from=web /web/dist /app/frontend/dist
USER node
EXPOSE 4000
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- "http://127.0.0.1:$PORT/api/health" || exit 1
CMD ["node", "src/server.js"]
