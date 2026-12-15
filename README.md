# Aurora Time Space

[![CI](https://github.com/NyomanYogi29/aurora-time-space/actions/workflows/ci.yml/badge.svg)](https://github.com/NyomanYogi29/aurora-time-space/actions/workflows/ci.yml)

**Multi-Vendor Hourly Space Booking Marketplace with Real-Time Slot Locking, Automated Payments, and Omnichannel AI Concierge.**

Aurora Time Space is a production-oriented full-stack booking marketplace built for hourly rentals of meeting rooms, coworking spaces, and music studios. Designed with a modular monorepo architecture, it combines race-condition-safe slot reservations, Midtrans payment automation, role-based vendor/admin portals, and **Aura AI**—an integrated booking assistant available on both Web and WhatsApp.

> **Adaptable Marketplace Engine:** While configured for meeting rooms, coworking spaces, and music studios, the underlying booking, add-on, slot-locking, and multi-vendor architecture can be adapted for sports courts (padel, futsal, badminton), photo studios, event venues, clinics, or equipment rentals.

---

## Live Demo & Preview

| Surface | URL | Notes |
| :--- | :--- | :--- |
| **Web Application** | `https://your-web-demo.vercel.app` | Replace with your deployed Vercel URL |
| **API & Swagger Docs** | `https://your-api-demo.example.com/api/docs` | Replace with your deployed backend URL |
| **Video Walkthrough** | `https://loom.com/share/your-walkthrough` | Optional 60–90s product walkthrough |

> **Preview Screenshots:** Add screenshots or GIFs of the Space Catalog, 15-Minute Slot Booking Widget, Aura AI Chat Drawer, and Vendor/Admin Dashboards in `docs/assets/` and embed them here before sharing on Upwork, Fiverr, or Sribulancer.

---

## Key Features

### Customer Experience
- **Real-Time Catalog & Filtering:** Browse approved spaces by category, city, capacity, price, and rating with SEO-friendly pages (`/spaces/[slug]`).
- **15-Minute Atomic Slot Locking:** Prevents double-booking during checkout by temporarily locking selected hourly slots (`LOCKED` → `PENDING_PAYMENT` → `CONFIRMED`) with automatic expiration of stale locks.
- **Flexible Add-Ons:** Support for optional add-on items billed either `PER_HOUR` or `PER_BOOKING` with quantity limits.
- **Automated Checkout & Webhooks:** Midtrans Snap payment integration with server-side webhook reconciliation and transaction status syncing.
- **Verified Reviews & Dashboard:** Customers can track booking status, complete pending payments, and leave ratings/reviews after completed sessions.

### Omnichannel AI Concierge (`Aura AI`)
- **Web Chat Drawer & WhatsApp Bot:** Customers can discover spaces, check real-time slot availability, and get booking guidance via natural conversation across Web and provider-agnostic WhatsApp gateways (`fonnte`, `waha`, or Cloud API).
- **Guardrails & Observability:** Built-in prompt guardrails with database logging (`AiGuardrailLog`) to monitor and block off-topic or abusive prompts.
- **Admin-Configurable Persona:** Admins can live-update the AI's persona, system prompt, welcome message, model, and reasoning effort directly from the Admin dashboard without redeploying.

### Vendor Portal (`/vendor`)
- **Vendor Onboarding Workflow:** Users can apply to become verified venue partners (`/become-vendor`) with business details, ownership proof, and proposals reviewed by Admins.
- **Venue & Space Management:** Manage venues, spaces (up to 3 images via S3-compatible object storage), facilities, operational hours, and add-on items.
- **Schedule & Maintenance Blocking:** View incoming bookings and block operational slots for maintenance or private events.

### Admin Dashboard (`/admin`)
- **Marketplace Moderation:** Review and approve/reject vendor applications, venues, and space listings.
- **Operations & Oversight:** Manage users, monitor all platform transactions, and configure the AI Concierge and guardrail logs.

### Authentication & Security
- **Better Auth:** Email/password authentication with Email OTP verification, optional Google OAuth, and role-based access control (`USER`, `VENDOR`, `ADMIN`).
- **End-to-End Type Safety:** Shared TypeScript DTOs and Zod validation schemas across frontend and backend (`@aurora/types`).

---

## System Architecture

```mermaid
flowchart LR
    Client["Next.js 16 Web App\n(apps/web)"] -->|"REST API + Better Auth\n(Axios & TanStack Query)"| API["Hono API Server\n(apps/backend)"]
    WA["WhatsApp Gateway\n(Webhook)"] --> API
    API --> DB["NeonDB Postgres\n(Prisma 7)"]
    API --> S3["S3-Compatible Storage\n(Space & Vendor Files)"]
    API --> Midtrans["Midtrans Snap\n(+ Webhook Callback)"]
    API --> AI["OpenRouter LLM\n(Vercel AI SDK)"]
    API --> Email["Resend\n(Transactional & OTP)"]
```

### Backend 4-Layer Design (`apps/backend`)
The API follows a strict layered separation:
`routes/` → `handler/` (HTTP-only) → `service/` (business logic) → `repository/` (Prisma data access), with centralized Zod request validation (`@aurora/types`) and unified error/response envelopes.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Runtime & Monorepo** | Bun Workspaces, TypeScript |
| **Frontend (`apps/web`)** | Next.js 16 (App Router, Turbopack), React 19, Tailwind CSS v4, TanStack Query, Zustand, Axios |
| **UI System (`packages/ui`)** | Shared design tokens & components built with `@base-ui/react` and Tailwind CSS v4 |
| **Backend (`apps/backend`)** | Hono, Better Auth (Email OTP + Google OAuth), Swagger/OpenAPI UI (`/api/docs`), Zod |
| **Database (`packages/database`)** | PostgreSQL (NeonDB Serverless) + Prisma 7 (`@prisma/adapter-neon`) |
| **AI & Messaging** | Vercel AI SDK, OpenRouter, Provider-agnostic WhatsApp Webhook, Resend |
| **Payments & Storage** | Midtrans Snap + Webhook, S3-compatible Object Storage (`@aws-sdk/client-s3`) |
| **Deployment** | Vercel (`apps/web`), Docker (`apps/backend`) |

---

## Monorepo Structure

```text
.
├── apps/
│   ├── web/              # @aurora/frontend — Next.js 16 web app (Customer, Vendor, Admin portals)
│   └── backend/          # @aurora/backend  — Hono REST API, Better Auth, AI & webhooks
├── packages/
│   ├── database/         # @aurora/database — Prisma 7 schema, Neon adapter, idempotent seeder
│   ├── types/            # @aurora/types    — Shared HTTP DTO contracts & Zod schemas
│   ├── ui/               # @aurora/ui       — Shared UI library & Aurora design tokens
│   └── env/              # @aurora/env      — Typed server & browser-safe environment loader
├── Dockerfile            # Production container image for @aurora/backend
├── vercel.json           # Vercel deployment configuration for @aurora/frontend
└── package.json          # Root workspace scripts
```

---

## Getting Started

### Prerequisites
- [Bun](https://bun.sh/) `>= 1.3`
- A PostgreSQL database (recommended: [Neon](https://neon.tech/))
- API keys for optional integrations (OpenRouter, Midtrans Sandbox, Resend, S3-compatible storage)

### 1. Install Dependencies
```bash
bun install
```

### 2. Configure Environment Variables
Copy the example environment file and fill in your credentials:
```bash
cp .env.example .env
```

Key variable groups in `.env.example`:
- **Database:** `DATABASE_URL`, `DIRECT_URL`
- **Auth & URLs:** `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `CORS_ORIGIN`, `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_SITE_URL`, optional `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`
- **Payments:** `MIDTRANS_SERVER_KEY`, `MIDTRANS_CLIENT_KEY`, `MIDTRANS_IS_PRODUCTION`, `NEXT_PUBLIC_MIDTRANS_CLIENT_KEY`
- **AI Concierge:** `OPENROUTER_API_KEY`, `OPENROUTER_MODEL`
- **Email, WhatsApp & Storage:** `RESEND_*`, `WHATSAPP_*`, `AWS_*` / `STORAGE_*`

### 3. Setup Database & Seed Demo Data
```bash
bun --filter @aurora/database db:generate
bun --filter @aurora/database db:push
bun --filter @aurora/database db:seed
```

### 4. Run in Development
Start both the frontend (`http://localhost:3000`) and backend (`http://localhost:3001`):
```bash
bun run dev
```

Or run them individually:
```bash
bun run dev:backend
bun run dev:web
```

---

## Demo Accounts (1-Click Quick Demo Login)

When `NEXT_PUBLIC_DEMO_MODE="true"` (enabled by default in `.env.example`), the `/login` page displays a **Quick Demo Login** panel so reviewers and prospective clients can explore every portal in one click without registering or waiting for Email OTP:

| Role | Email | Password | Default Landing |
| :--- | :--- | :--- | :--- |
| **Customer** | `user@auroratimespace.com` | `Password123!` | `/spaces` |
| **Vendor** | `vendor@auroratimespace.com` | `Password123!` | `/vendor` |
| **Admin** | `admin@auroratimespace.com` | `Password123!` | `/admin` |

> Run `bun --filter @aurora/database db:seed` first to ensure these verified demo accounts exist in your database. Set `NEXT_PUBLIC_DEMO_MODE="false"` to hide the Quick Demo panel in production.

---

## API Documentation

Interactive Swagger / OpenAPI documentation is served directly by the backend:
- **Local:** `http://localhost:3001/api/docs`

### Core Route Groups
- **Public:** `/api/spaces`, `/api/docs`, `/api/webhooks`, `/api/whatsapp`, `/api/auth/*`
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

---

## Deployment

- **Frontend (`apps/web`):** Configured for Vercel via `vercel.json`.
- **Backend (`apps/backend`):** Containerized via the root `Dockerfile` (Bun slim image with Prisma Client generation at build time), ready for Railway, Fly.io, Render, or any Docker-compatible host.
