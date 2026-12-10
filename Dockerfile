# The site as a Docker image for Dokploy. Since M5 there is no database: content and pictures are files in the repo,
# and the only secret at runtime is RESEND_API_KEY (lib/env.ts), used by the contact form.

# ============================================
# Stage 1: Base image
# ============================================
FROM node:20-alpine AS base
RUN apk add --no-cache libc6-compat

# ============================================
# Stage 2: Install dependencies
# ============================================
FROM base AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

# ============================================
# Stage 3: Build the application
# ============================================
FROM base AS builder
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# ============================================
# Stage 4: Production runner
# ============================================
FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Public files (models, pictures, CV) and the standalone server
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

CMD ["node", "server.js"]
