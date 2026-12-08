# AGENTS.md — Aurora Time Space

Monorepo managed with **Bun workspaces** (`apps/*`, `packages/*`). Use `bun` for all dependency management and workspace scripts.

## Workspace Map

| Workspace | Package | Role |
| :--- | :--- | :--- |
| `apps/web` | `@aurora/frontend` | Next.js 16 (App Router, Turbopack) + React 19 + Tailwind CSS v4 |
| `apps/backend` | `@aurora/backend` | Hono API server + Better Auth (`/api/auth/*`) |
| `apps/ui-prototype` | `@aurora/ui-prototype` | Standalone UI prototype |
| `packages/ui` | `@aurora/ui` | Shared UI components (`@base-ui/react`, Tailwind v4, `data-state`) |
| `packages/database` | `@aurora/database` | Prisma 7 + NeonDB (`@prisma/adapter-neon`) |
| `packages/types` | `@aurora/types` | Shared HTTP DTO contracts (`ApiSuccessResponse`, `ApiErrorResponse`, `Pagination`) |
| `packages/env` | `@aurora/env` | Root `.env` loader & typed environment variables |

## Conventions & Guardrails

### 1. Environment Variables (`@aurora/env`)
- `packages/env/src/index.ts` loads the root `.env` using `node:fs` for server and CLI packages (`apps/backend`, `packages/database`, `next.config.ts`).
- In browser / Client Components inside `apps/web`, import `clientEnv` from `@aurora/env/client` (browser-safe, no `node:fs`) and forward `NEXT_PUBLIC_*` variables via `env` in `apps/web/next.config.ts`.

### 2. API Contracts & HTTP Client (`@aurora/types`, `axios`)
- Define shared request/response DTOs in `packages/types/src/` so `apps/backend` and `apps/web` share a single source of truth.
- `apps/web/src/lib/axios.ts` exports `apiClient` (Axios) and the `api` wrapper (`get`, `post`, `put`, `patch`, `delete`) returning `ApiSuccessResponse<T>`.

### 3. Database (`@aurora/database`)
- Prisma 7 is configured in `packages/database/prisma.config.ts` with generated output in `packages/database/src/generated/prisma`.
- After editing `packages/database/prisma/schema.prisma`, regenerate the client and sync NeonDB:
  ```bash
  bun --filter @aurora/database db:generate
  bun --filter @aurora/database db:push
  ```

### 4. Authentication (`better-auth`)
- Server instance lives in `apps/backend/src/lib/auth.ts` (mounted at `/api/auth/*` in `apps/backend/src/index.ts`), configured with `prismaAdapter`, `emailOTP` (`requireEmailVerification: true`), and optional Google OAuth (`GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`).
- Client instance lives in `apps/web/src/lib/auth-client.ts` (`signIn`, `signUp`, `signOut`, `useSession`, `emailOtp`).
- Better Auth stores credential password hashes in `Account.password`, leaving `User` free of password columns.

### 5. UI, Styling & 5-State Data Lifecycle (`@aurora/ui`)
- Aurora design tokens (`#FAFAFA` canvas, `#F28B66` primary terracotta, etc.) live in `packages/ui/src/index.css`.
- Keep `@import "@aurora/ui/globals.css";` and `@source "../../../../packages/ui/src";` in `apps/web/src/app/globals.css` so Tailwind semantic utilities (`bg-primary`, `bg-muted`, `bg-card`, `border-border`) remain active.
- Use `@aurora/ui/components/data-state` (`DataState`, `ErrorState`, `EmptyState`, `OverflowText`, `OverflowBadgeList`, `PaginationControls`) for standard 5-state API data rendering.

### 6. React & Next.js 16
- Import React hooks directly (`import { useState } from "react"`), without the `React.` namespace prefix.
- Avoid synchronous `setState` inside `useEffect` (`react-hooks/set-state-in-effect`); derive initial state or adjust state during render when syncing with props/searchParams.
- Read `apps/web/AGENTS.md` for Next.js 16 breaking-change guidance before modifying App Router or caching configuration.

## Verification

Run these checks before completing a task:
```bash
bun run typecheck
bun --filter @aurora/frontend lint
```
