# Kuro Neko API — Dockerfile for Fly.io
# Build stage compiles native modules (better-sqlite3); runtime is a slim image.
# The build context is this backend/ folder (see fly.toml).

# ---- build stage: compile native deps ----
FROM node:20-slim AS build
WORKDIR /app
RUN apt-get update -y \
    && apt-get install -y --no-install-recommends build-essential python3 \
    && rm -rf /var/lib/apt/lists/*
# Install from lockfile for a reproducible dependency tree.
COPY package.json package-lock.json ./
RUN npm ci
# Copy the source (server.js, kuroneko.db import source, etc.).
COPY . .

# ---- runtime stage: minimal, with the compiled node_modules ----
FROM node:20-slim
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/node_modules ./node_modules
COPY . .
# kuroneko.db is present so the app can seed an empty Turso DB on first boot.
EXPOSE 3000
CMD ["node", "server.js"]
