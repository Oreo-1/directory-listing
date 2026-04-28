# =============================================================================
# Stage 1 — deps
# Install production dependencies only, using pnpm's isolated store.
# =============================================================================
FROM node:22-alpine AS deps

# Enable corepack so pnpm is available without a separate install step
RUN corepack enable && corepack prepare pnpm@latest --activate

WORKDIR /app

# Copy lockfile + manifest first for better layer caching.
# Dependencies are only re-installed when these two files change.
COPY package.json pnpm-lock.yaml ./

RUN pnpm install --frozen-lockfile --prod

# =============================================================================
# Stage 2 — builder
# Install ALL dependencies (including devDeps) and run the build step.
# Remove this stage entirely if you have no build script.
# =============================================================================
FROM node:22-alpine AS builder

RUN corepack enable && corepack prepare pnpm@latest --activate

WORKDIR /app

COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

# Copy source
COPY server.js ./
COPY public/   ./public/

# Run your build script (e.g. bundling, minification).
# If package.json has no "build" script yet, add one or remove this line.
# RUN pnpm run build --if-present

# =============================================================================
# Stage 3 — runner (final image)
# Copy only what is needed to run the app — no dev tooling, no build cache.
# =============================================================================
FROM node:22-alpine AS runner

RUN corepack enable && corepack prepare pnpm@latest --activate

# Run as a non-root user for better security
RUN addgroup -S appgroup && adduser -S appuser -G appgroup

WORKDIR /app

# Production node_modules from the deps stage
COPY --from=deps    /app/node_modules ./node_modules
# Built public assets from the builder stage
COPY --from=builder /app/public       ./public
# Server entrypoint
COPY --from=builder /app/server.js    ./
COPY --from=builder /app/package.json ./

# The /app/shared directory is the mount point for the bind volume.
# Creating it here ensures the directory exists even without docker compose.
RUN mkdir -p /app/shared && chown -R appuser:appgroup /app

USER appuser

EXPOSE 3000

CMD ["node", "server.js"]
