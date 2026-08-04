# ── Single stage: build everything together ─────────────
FROM node:22-alpine

# Install build tools needed for better-sqlite3 native compilation
RUN apk add --no-cache python3 make g++

WORKDIR /app

# Copy package files first (layer cache optimization)
COPY package*.json ./

# Install ALL deps (devDeps for Vite + native deps for better-sqlite3)
RUN npm ci

# Copy source files
COPY . .

# Build the React frontend into dist/
RUN npm run build

# Remove devDependencies after build to slim the image
RUN npm prune --omit=dev

EXPOSE 8080

ENV PORT=8080
ENV NODE_ENV=production

CMD ["node", "server.js"]
