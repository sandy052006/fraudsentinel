# ── Stage 1: Build React frontend ──────────────────────
FROM node:22-alpine AS builder

WORKDIR /app

# Copy package files and install ALL deps (includes Vite devDeps)
COPY package*.json ./
RUN npm ci

# Copy source and build
COPY . .
RUN npm run build

# ── Stage 2: Production server ──────────────────────────
FROM node:22-alpine AS production

# Install build tools needed for better-sqlite3 native compilation
RUN apk add --no-cache python3 make g++

WORKDIR /app

# Copy package files and install production deps only
COPY package*.json ./
RUN npm ci --omit=dev

# Copy built frontend from stage 1
COPY --from=builder /app/dist ./dist

# Copy server source files only
COPY server.js ./
COPY server/ ./server/

EXPOSE 8080

ENV PORT=8080
ENV NODE_ENV=production

CMD ["node", "server.js"]
