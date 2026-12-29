# Aurora Time Space

[![CI](https://github.com/NyomanYogi29/aurora-time-space/actions/workflows/ci.yml/badge.svg)](https://github.com/NyomanYogi29/aurora-time-space/actions/workflows/ci.yml)

**A production-oriented, multi-vendor hourly space booking marketplace featuring atomic slot locking, automated Midtrans payments, role-switching dashboards, and a streaming AI concierge.**

Aurora Time Space enables teams and individuals to discover, compare, lock, and book meeting rooms, coworking spaces, and music studios by the hour. Built as a strictly typed Bun monorepo, it demonstrates end-to-end full-stack architecture: race-condition-safe reservations, distributed rate limiting, webhook-driven payment reconciliation, real-time AI streaming with guardrails, and isolated portals for **Customers**, **Vendors**, and **Admins**.

> **Adaptable Booking Engine:** While seeded for meeting rooms, coworking spaces, and music studios, the core slot-locking, add-on pricing, scheduling, and multi-vendor approval workflows translate directly to sports courts (padel, futsal, badminton), photo studios, event venues, clinics, or equipment rentals.

---

## Live Demo & Walkthrough

| Surface | URL | Notes |
| :--- | :--- | :--- |
| **Web Application** | `https://your-web-demo.vercel.app` | Replace with your deployed Vercel URL |
| **API & Swagger Docs** | `https://your-api-demo.example.com/api/docs` | Interactive OpenAPI explorer |
| **Video Walkthrough** | `https://loom.com/share/your-walkthrough` | Optional 60–90s product walkthrough |

> Add screenshots or GIFs of the Space Catalog, 15-Minute Slot Booking Widget, Aura AI Chat Drawer, and Customer / Vendor / Admin Dashboards in `docs/assets/` before sharing in a portfolio or proposal.

---

## Engineering Highlights

| Challenge | Solution |
| :--- | :--- |
| **Double-booking during checkout** | Atomic 15-minute slot locking (`LOCKED` → `PENDING_PAYMENT` → `CONFIRMED`) with automatic expiration of stale holds. |
| **Auth & API abuse** | Tiered distributed rate limiting powered by **Upstash Redis** (`api`, `ai`, `auth`, `authOtp`, `authSignIn`) with live UI warning feedback. |
| **Multi-role UX without layout flicker** | Next.js App Router **Route Groups** (`(public)`, `(auth)`, `(user)`) paired with a shared persistent `DashboardShell` and instant role-switcher icons across Customer, Vendor, and Admin views. |
| **Uncontrolled LLM behavior** | Streaming **Aura AI** assistant (Vercel AI SDK + OpenRouter) with database-backed prompt guardrails (`AiGuardrailLog`) and live admin-configurable persona/model settings. |
| **Production observability** | Dedicated `@aurora/logger` package with structured logs, response metadata, and health probe endpoints. |
| **Contract drift between client & server** | Single source of truth for DTOs and Zod validation schemas in `@aurora/types`, enforced across a 4-layer Hono backend and Axios/TanStack Query frontend. |

---

## Key Features

### Customer Experience (`/spaces`, `/dashboard`, `/profile`)
- **Real-Time Catalog & Filtering:** Browse approved spaces by category, city, capacity, price, and rating with SEO-friendly dynamic pages (`/spaces/[slug]`).
- **15-Minute Atomic Slot Locking:** Select hourly slots with live availability checks, countdown visibility, and safe reservation holds during checkout.
- **Flexible Add-Ons:** Attach optional add-ons billed either `PER_HOUR` or `PER_BOOKING` with quantity controls.
- **Automated Midtrans Checkout:** Midtrans Snap payment flow backed by server-side webhook verification and real-time payment status polling (`usePaymentWatcher`).
- **Interactive Dashboard:** Compact summary cards with offset-hover states that filter bookings (`Menunggu Bayar`, `Tiket Aktif`, `Riwayat`), E-Ticket modal, and post-session reviews.

### AI Concierge — Aura AI
- **Streaming Web Chat Drawer:** Discover spaces, check real-time slot availability, and get booking guidance via streamed responses inside the app.
- **Guardrails & Logging:** Database-backed prompt guardrails (`AiGuardrailLog`) to monitor and block off-topic or abusive inputs.
- **Zero-Redeploy Configuration:** Admins can update the AI persona, system prompt, welcome message, model, and reasoning effort directly from `/admin/ai`.

### Vendor Portal (`/vendor`)
- **Onboarding & Approval Workflow:** Customers can apply to become verified partners via `/become-vendor` with business details and ownership documentation.
- **Venue & Space Management:** Manage venues, spaces (up to 3 images via S3-compatible object storage), amenities, operational hours, and add-ons.
- **Schedule & Maintenance Blocking:** Track incoming bookings, handle check-ins, monitor revenue, and block slots for maintenance or private events.

### Admin Dashboard (`/admin`)
- **Marketplace Moderation:** Review and approve/reject vendor applications, venues, and space listings.
- **Platform Oversight:** Audit space catalogs, monitor Midtrans transactions, manage users and partners, and tune Aura AI guardrails.

### Role-Based Dashboard Architecture
- **Unified `DashboardShell`:** Shared responsive shell across Customer (`/dashboard`, `/spaces`, `/profile`), Vendor (`/vendor/*`), and Admin (`/admin/*`) with a persistent desktop sidebar, mobile slide-over drawer, and shared `ProfileView`.
- **Dynamic Role Switcher:** Header quick-switch icons automatically surface the *other* portals available to the signed-in user (e.g., an Admin on `/admin` sees quick links to Customer and Vendor; on `/vendor`, sees Customer and Admin).
- **Authentication & Security:** Better Auth with email/password, Email OTP verification, optional Google OAuth, and strict RBAC (`USER`, `VENDOR`, `ADMIN`).

---

## System Architecture

```mermaid
flowchart LR
    Client["Next.js 16 Web App\n(apps/web)"] -->|"REST API + Better Auth\n(Axios & TanStack Query)"| API["Hono API Server\n(apps/backend)"]
    API --> Redis["Upstash Redis\n(Tiered Rate Limiting)"]
    API --> DB["NeonDB Postgres\n(Prisma 7)"]
    API --> S3["S3-Compatible Storage\n(Space & Vendor Files)"]
    API --> Midtrans["Midtrans Snap\n(+ Webhook Callback)"]
    API --> AI["OpenRouter LLM\n(Vercel AI SDK Streaming)"]
    API --> Email["Resend\n(Transactional & OTP)"]
```

### Backend 4-Layer Architecture (`apps/backend`)
`routes/` → `handler/` (HTTP-only) → `service/` (business logic) → `repository/` (Prisma data access)

All requests pass through centralized Zod validation (`@aurora/types`), RBAC middleware (`requireAuth`, `requireRole`), tiered Upstash rate limiters, and unified response/error envelopes with `@aurora/logger` observability.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Runtime & Monorepo** | Bun Workspaces, TypeScript |
| **Frontend (`apps/web`)** | Next.js 16 (App Router, Turbopack), React 19, Tailwind CSS v4, TanStack Query, Zustand, Axios |
| **UI System (`packages/ui`)** | Shared Aurora design tokens & shadcn-style primitives built on `@base-ui/react` and Tailwind CSS v4 |
| **Backend (`apps/backend`)** | Hono, Better Auth (Email OTP + Google OAuth), Swagger/OpenAPI UI (`/api/docs`), Zod |
| **Database (`packages/database`)** | PostgreSQL (NeonDB Serverless) + Prisma 7 (`@prisma/adapter-neon`) |
| **Rate Limiting & Observability** | Upstash Redis (`@upstash/ratelimit`, `@upstash/redis`), `@aurora/logger`, health probes |
| **AI & Messaging** | Vercel AI SDK (streaming), OpenRouter, Resend |
| **Payments & Storage** | Midtrans Snap + Webhook, S3-compatible Object Storage (`@aws-sdk/client-s3`) |
| **Testing & CI** | Bun Test (`tests/unit`, `tests/backend`, `tests/e2e`), ESLint, GitHub Actions CI |
| **Deployment** | Vercel (`apps/web`), Docker (`apps/backend`) |

---

## Monorepo Structure

```text
.
├── apps/
│   ├── web/              # @aurora/frontend — Next.js 16 app with (public), (auth), (user), /vendor, /admin
│   └── backend/          # @aurora/backend  — Hono REST API, Better Auth, AI streaming, webhooks
├── packages/
│   ├── database/         # @aurora/database — Prisma 7 schema, Neon adapter, idempotent seeder
│   ├── types/            # @aurora/types    — Shared HTTP DTO contracts & Zod validators
│   ├── ui/               # @aurora/ui       — Shared UI primitives & Aurora design tokens
│   ├── logger/           # @aurora/logger   — Structured logging utility
│   └── env/              # @aurora/env      — Typed server & browser-safe environment loader
├── tests/                # Unit, backend, and end-to-end test suites (bun test)
├── Dockerfile            # Production container image for @aurora/backend
├── vercel.json           # Vercel deployment configuration for @aurora/frontend
└── package.json          # Root workspace scripts
```

---

## Getting Started

### Prerequisites
- [Bun](https://bun.sh/) `>= 1.3`
- A PostgreSQL database (recommended: [Neon](https://neon.tech/))
- API keys for optional integrations (OpenRouter, Midtrans Sandbox, Upstash Redis, Resend, S3-compatible storage)

### 1. Install Dependencies
```bash
bun install
```

### 2. Configure Environment Variables
```bash
cp .env.example .env
```

Key variable groups in `.env.example`:
- **Database:** `DATABASE_URL`, `DIRECT_URL`
- **Auth & URLs:** `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `CORS_ORIGIN`, `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_SITE_URL`, optional `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`
- **Rate Limiting:** `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`
- **Payments:** `MIDTRANS_SERVER_KEY`, `MIDTRANS_CLIENT_KEY`, `MIDTRANS_IS_PRODUCTION`, `NEXT_PUBLIC_MIDTRANS_CLIENT_KEY`
- **AI Concierge:** `OPENROUTER_API_KEY`, `OPENROUTER_MODEL`
- **Email & Storage:** `RESEND_*`, `AWS_*` / `STORAGE_*`

### 3. Setup Database & Seed Demo Data
```bash
bun --filter @aurora/database db:generate
bun --filter @aurora/database db:push
bun --filter @aurora/database db:seed
```

### 4. Run in Development
Start both frontend (`http://localhost:3000`) and backend (`http://localhost:3001`):
```bash
bun run dev
```

Or run them individually:
```bash
bun run dev:backend
bun run dev:web
```

---

## Demo Accounts (1-Click Quick Login)

When `NEXT_PUBLIC_DEMO_MODE="true"`, `/login` displays a **Quick Demo Login** panel so reviewers can explore every role in one click without registering or waiting for Email OTP:

| Role | Email | Password | Default Landing |
| :--- | :--- | :--- | :--- |
| **Customer** | `user@auroratimespace.com` | `Password123!` | `/spaces` |
| **Vendor** | `vendor@auroratimespace.com` | `Password123!` | `/vendor` |
| **Admin** | `admin@auroratimespace.com` | `Password123!` | `/admin` |

> Run `bun --filter @aurora/database db:seed` first to create these verified accounts. Set `NEXT_PUBLIC_DEMO_MODE="false"` in production to hide the Quick Demo panel.

---

## API Documentation

Interactive Swagger / OpenAPI documentation is served directly by the backend:
- **Local:** `http://localhost:3001/api/docs`

### Core Route Groups
- **Public:** `/` (health probes), `/api/docs`, `/api/spaces`, `/api/webhooks`, `/api/auth/*`
- **Authenticated (`USER`):** `/api/bookings`, `/api/payments`, `/api/reviews`, `/api/profile`, `/api/vendor-applications`, `/api/ai`
- **Vendor (`VENDOR`, `ADMIN`):** `/api/vendor`
- **Admin (`ADMIN`):** `/api/admin`

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `bun run dev` | Run frontend and backend concurrently in watch mode |
| `bun run dev:web` | Run Next.js frontend only |
| `bun run dev:backend` | Run Hono API server only |
| `bun run build` | Build the Next.js production bundle |
| `bun run typecheck` | Run TypeScript type checks across all workspaces |
| `bun run lint` | Run ESLint on `@aurora/frontend` |
| `bun run test` | Run unit, backend, and E2E tests via `bun test` |

---

## Deployment

- **Frontend (`apps/web`):** Configured for Vercel via `vercel.json`.
- **Backend (`apps/backend`):** Containerized via the root `Dockerfile` (Bun slim image with Prisma Client generation at build time), ready for Railway, Fly.io, Render, or any Docker-compatible host.
