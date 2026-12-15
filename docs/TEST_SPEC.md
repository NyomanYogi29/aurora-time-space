# Aurora Time Space — Test Specification (`bun:test`)

This document outlines the automated unit and API end-to-end test suite built with `bun:test`. All tests run offline and deterministically using `bun:test` mocks (`spyOn` / `mock.module`) for database repositories, Upstash Redis/Ratelimit, and Midtrans HTTP calls.

## Running Tests

```bash
# Run full test suite (unit + API E2E)
bun run test

# Run unit tests only
bun test tests/unit

# Run API E2E tests only
bun test tests/e2e
```

---

## Test Suite Inventory

### Unit Tests (`tests/unit/`)

| File | Target Module(s) | Core Scenarios Covered |
| :--- | :--- | :--- |
| `tests/unit/time-slots.test.ts` | `utils/timeSlots.ts`, `utils/date.ts` | `parseTimeToMinutes`, `formatMinutesToTime`, `generateOperationalSlots`, `areSlotsContiguous`, `validateRequestedSlots` (empty, duplicate, out-of-hours, contiguous), `parseDateOnlyUtc` (valid & invalid calendar dates) |
| `tests/unit/validators.test.ts` | `@aurora/types` Zod validators | `createBookingSchema`, `createReviewSchema`, `listSpacesQuerySchema`, `midtransWebhookSchema` |
| `tests/unit/redis-cache.test.ts` | `apps/backend/src/lib/redis.ts` | Fail-closed credential check, `cache.key`, `get`/`set`/`del`, `remember` hit/miss, `delByPrefix` cursor scan, `invalidatePublicSpacesCache`, `invalidateVendorCache` |
| `tests/unit/rate-limit.test.ts` | `middleware/rateLimitMiddleware.ts` | `X-RateLimit-*` headers, `429 RATE_LIMIT_EXCEEDED` + `Retry-After`, dual `user:<id>` + `ip:<ip>` checks on authenticated tiers, IP-only on `auth` tier, fail-closed error propagation |
| `tests/unit/payment-webhook.test.ts` | `service/payment.service.ts` | SHA-512 `timingSafeEqual` signature verification, invalid signature rejection (`401`), Midtrans status mapping (`settlement`, `capture+accept`, `pending`, `expire`, `cancel`/`deny`) |
| `tests/unit/booking-service.test.ts` | `service/booking.service.ts` | Server-side pricing (`baseTotal`, `PER_HOUR` vs `PER_BOOKING` add-ons, `grandTotal`), slot conflict (`409`), invalid add-on/qty (`400`), review ownership/eligibility/duplicate guards & cache invalidation |
| `tests/unit/ai-guardrails.test.ts` | `service/ai/ai.guardrails.ts` | Prompt injection detection (EN/ID), off-topic filtering + guardrail logging, domain-relevant query allowance |

### API End-to-End Tests (`tests/e2e/`)

| File | Target | Core Flow Covered |
| :--- | :--- | :--- |
| `tests/e2e/e2e.test.ts` | Hono `app.request(...)` | Health check (`/`), public space catalog (`GET /api/spaces`) with cache hit, auth guard (`401`), booking creation (`201`), Midtrans webhook callback (`200` + `CONFIRMED`/`PAID`), and rate limit `429` enforcement |
