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
| `packages/types` | `@aurora/types` | Shared HTTP DTO contracts & Zod validators (`ApiSuccessResponse`, `ApiErrorResponse`, `Pagination`) |
| `packages/env` | `@aurora/env` | Root `.env` loader & typed environment variables |

## Conventions & Guardrails

### 1. Environment Variables (`@aurora/env`)
- `packages/env/src/index.ts` loads the root `.env` using `node:fs` for server and CLI packages (`apps/backend`, `packages/database`, `next.config.ts`).
- In browser / Client Components inside `apps/web`, import `clientEnv` from `@aurora/env/client` (browser-safe, no `node:fs`) and forward `NEXT_PUBLIC_*` variables via `env` in `apps/web/next.config.ts`.

### 2. API Contracts, Validators & HTTP Client (`@aurora/types`, `axios`)
- Define shared request/response DTOs per domain in `packages/types/src/` (`common.ts`, `spaces.ts`, `bookings.ts`, `payments.ts`, `vendor.ts`, `admin.ts`, `ai.ts`, `whatsapp.ts`).
- Define shared **Zod validation schemas** in `packages/types/src/validators/` and re-export them from `packages/types/src/index.ts` so `apps/backend` and `apps/web` share a single source of truth.
- `apps/web/src/lib/axios.ts` exports `apiClient` (Axios) and the `api` wrapper (`get`, `post`, `put`, `patch`, `delete`) returning `ApiSuccessResponse<T>`.

### 3. Backend Architecture (`apps/backend`)
- **4-Layer Architecture**: `routes/` → `handler/` → `service/` → `repository/`, registered centrally in `apps/backend/src/routes/index.ts`.
- **HTTP-Only Handlers (`apps/backend/src/handler/`)**: Handlers must only handle HTTP concerns (reading request params/query/body, calling services, returning `ok()` / `fail()` from `src/lib/response.ts`). **Never** define Zod schemas inside `handler/`; import them from `@aurora/types`.
- **Validation & Errors**: Use `validate(target, schema)` from `apps/backend/src/middleware/validateMiddleware.ts` (formats `ZodError` to `ApiError(400, "Validation error", "VALIDATION_ERROR", fieldErrors)`). Throw `ApiError` (`src/lib/errors.ts`) for domain errors.
- **Auth & Context**: Use `requireAuth`, `requireRole(...roles)`, and the exported `AuthContext` / `AuthVariables` types from `apps/backend/src/middleware/authMiddleware.ts`.
- **Backend Internal Types (`apps/backend/src/types/`)**: Derive repository/service input interfaces from `@aurora/types` DTOs (adding server-owned fields like `vendorId`, `slug`, `date: Date`, or `@aurora/database` enums) instead of writing inline object types in repository signatures.
- **Shared Utilities (`apps/backend/src/utils/`)**: Reuse existing helpers instead of duplicating logic across services:
  - `utils/date.ts`: `parseDateOnlyUtc(dateStr)`
  - `utils/timeSlots.ts`: `generateOperationalSlots`, `validateRequestedSlots`, `parseTimeToMinutes`, `generateBookingCode`
  - `utils/bookingExpiry.ts`: `expireStaleLockedBookings(spaceId?, db?)`
- **Space Images**: Enforce a maximum of **3 images per space** (`primaryImage` + `SpaceImage[]`).

### 4. Database (`@aurora/database`)
- Prisma 7 is configured in `packages/database/prisma.config.ts` with generated output in `packages/database/src/generated/prisma`.
- Modular idempotent database seeder lives in `packages/database/prisma/seed/` with `index.ts` as the main runtime:
  ```bash
  bun --filter @aurora/database db:generate
  bun --filter @aurora/database db:push
  bun --filter @aurora/database db:seed
  ```

### 5. Authentication (`better-auth`)
- Server instance lives in `apps/backend/src/lib/betterAuth.ts` (mounted at `/api/auth/*` in `apps/backend/src/routes/index.ts`), configured with `prismaAdapter`, `emailOTP` (`requireEmailVerification: true`), `additionalFields` (`role`, `phoneNumber`, `whatsappVerified`), and optional Google OAuth (`GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`).
- Client instance lives in `apps/web/src/lib/auth-client.ts` (`signIn`, `signUp`, `signOut`, `useSession`, `emailOtp`).
- Better Auth stores credential password hashes in `Account.password`, leaving `User` free of password columns.

### 6. UI, Styling & 5-State Data Lifecycle (`@aurora/ui`)
- Aurora design tokens (`#FAFAFA` canvas, `#F28B66` primary terracotta, etc.) live in `packages/ui/src/index.css`.
- Keep `@import "@aurora/ui/globals.css";` and `@source "../../../../packages/ui/src";` in `apps/web/src/app/globals.css` so Tailwind semantic utilities (`bg-primary`, `bg-muted`, `bg-card`, `border-border`) remain active.
- Use `@aurora/ui/components/data-state` (`DataState`, `ErrorState`, `EmptyState`, `OverflowText`, `OverflowBadgeList`, `PaginationControls`) for standard 5-state API data rendering.

### 7. Frontend Architecture, React & Next.js 16 (`apps/web`)
- **API Service Layer (`apps/web/src/service/`)**: Centralize all backend HTTP calls in domain service modules (`spaces.service.ts`, `bookings.service.ts`, `payments.service.ts`, `ai.service.ts`, `whatsapp.service.ts`, `vendor.service.ts`, `admin.service.ts`) wrapping `api` from `apps/web/src/lib/axios.ts` with `@aurora/types` contracts. Never scatter raw `api.get`/`api.post` URLs inside UI components or hooks.
- **Server State vs Client State**:
  - Use **TanStack Query** (`@tanstack/react-query`: `useQuery`, `useMutation`, `refetchInterval`, `invalidateQueries`) wrapped in domain hooks under `apps/web/src/hooks/` for all async server state, caching, and polling instead of manual `useEffect` data fetching.
  - Use **Zustand** (`apps/web/src/stores/`) for client/UI state (`useBookingStore`, `useFilterStore`, `useChatStore`).
- Import React hooks directly (`import { useState } from "react"`), without the `React.` namespace prefix.
- Avoid synchronous `setState` inside `useEffect` (`react-hooks/set-state-in-effect`); derive initial state or adjust state during render when syncing with props/searchParams.
- Read `apps/web/AGENTS.md` for Next.js 16 breaking-change guidance before modifying App Router or caching configuration.

## Verification

Run these checks before completing a task:
```bash
bun run typecheck
bun --filter @aurora/frontend lint
```
