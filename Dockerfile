FROM node:22-bookworm-slim AS builder

WORKDIR /app

ENV NEXT_TELEMETRY_DISABLED=1

COPY package.json package-lock.json ./

COPY apps/web/package.json ./apps/web/
COPY apps/worker/package.json ./apps/worker/
COPY packages/ui-kit/package.json ./packages/ui-kit/

RUN npm ci

COPY . .

RUN npm run build


FROM node:22-bookworm-slim AS web

WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV HOSTNAME=0.0.0.0
ENV PORT=3000

COPY --from=builder --chown=node:node /app/apps/web/.next/standalone ./

COPY --from=builder --chown=node:node /app/apps/web/.next/static ./apps/web/.next/static

COPY --from=builder --chown=node:node /app/apps/web/public ./apps/web/public

USER node

EXPOSE 3000

CMD ["node", "apps/web/server.js"]


FROM node:22-bookworm-slim AS worker

WORKDIR /app

ENV NODE_ENV=production

COPY --from=builder /app/package.json /app/package-lock.json ./

COPY --from=builder /app/apps/worker/package.json ./apps/worker/

COPY --from=builder /app/apps/web/package.json ./apps/web/

COPY --from=builder /app/packages/ui-kit/package.json ./packages/ui-kit/

RUN npm ci --omit=dev --workspace=apps/worker

COPY --from=builder --chown=node:node /app/apps/worker/dist ./apps/worker/dist

USER node

CMD ["node", "apps/worker/dist/index.js"]