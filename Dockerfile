# syntax=docker/dockerfile:1

# imagen base común. alpine es pequeña; libc6-compat evita problemas con
# binarios nativos (como sharp, que usa next/image)
FROM node:22-alpine AS base
RUN apk add --no-cache libc6-compat

# 1) dependencias: se instalan primero para que Docker reutilice esta capa
#    mientras package.json y package-lock.json no cambien
FROM base AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

# 2) build: compila la app (genera .next/standalone por la config de next.config.ts)
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

# 3) imagen final: solo lo necesario para ejecutar, sin código fuente ni devDependencies
FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    HOSTNAME=0.0.0.0 \
    PORT=3000

# usuario sin privilegios: si alguien vulnera la app no es root dentro del contenedor
RUN addgroup --system --gid 1001 nodejs && adduser --system --uid 1001 nextjs

COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs
EXPOSE 3000
CMD ["node", "server.js"]
