FROM oven/bun:1-slim AS base
WORKDIR /app

# Copy workspace manifests for dependency resolution
COPY package.json bun.lock ./
COPY apps/backend/package.json apps/backend/package.json
COPY apps/web/package.json apps/web/package.json
COPY apps/ui-prototype/package.json apps/ui-prototype/package.json
COPY packages/database/package.json packages/database/package.json
COPY packages/env/package.json packages/env/package.json
COPY packages/types/package.json packages/types/package.json
COPY packages/ui/package.json packages/ui/package.json

RUN bun install --frozen-lockfile

# Copy workspace packages & backend source
COPY tsconfig.base.json ./
COPY packages/ ./packages/
COPY apps/backend/ ./apps/backend/

# Generate Prisma Client at build time
RUN DATABASE_URL="postgresql://placeholder:placeholder@localhost:5432/placeholder" \
  bun --filter @aurora/database db:generate

ENV NODE_ENV=production
EXPOSE 3001

CMD ["bun", "run", "start:backend"]
