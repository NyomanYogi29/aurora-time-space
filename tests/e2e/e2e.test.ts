import { BookingStatus, PaymentStatus, prisma } from "../../packages/database/src";
import { afterEach, beforeEach, describe, expect, it, spyOn } from "bun:test";
import { app } from "../../apps/backend/src/index";
import { auth } from "../../apps/backend/src/lib/betterAuth";
import { rateLimitExecutor } from "../../apps/backend/src/middleware/rateLimitMiddleware";
import { bookingService } from "../../apps/backend/src/service/booking.service";
import { paymentService } from "../../apps/backend/src/service/payment.service";
import { spaceService } from "../../apps/backend/src/service/space.service";

describe("API End-to-End Flow (Hono app.request)", () => {
  const spies: Array<{ mockRestore: () => void }> = [];
  const prevUrl = process.env.UPSTASH_REDIS_REST_URL;
  const prevToken = process.env.UPSTASH_REDIS_REST_TOKEN;

  beforeEach(() => {
    process.env.UPSTASH_REDIS_REST_URL = "https://mock.upstash.io";
    process.env.UPSTASH_REDIS_REST_TOKEN = "mock-token";
  });

  afterEach(() => {
    while (spies.length > 0) {
      spies.pop()?.mockRestore();
    }
    if (prevUrl === undefined) delete process.env.UPSTASH_REDIS_REST_URL;
    else process.env.UPSTASH_REDIS_REST_URL = prevUrl;

    if (prevToken === undefined) delete process.env.UPSTASH_REDIS_REST_TOKEN;
    else process.env.UPSTASH_REDIS_REST_TOKEN = prevToken;
  });

  function mockAllowedRateLimit() {
    const spy = spyOn(rateLimitExecutor, "limit").mockResolvedValue({
      success: true,
      limit: 60,
      remaining: 59,
      reset: Date.now() + 60_000,
      pending: Promise.resolve(),
    });
    spies.push(spy);
    return spy;
  }

  it("serves health check on GET /", async () => {
    spies.push(
      spyOn(prisma, "$queryRaw").mockResolvedValue([{ "?column?": 1 }] as never),
    );
    spies.push(
      spyOn(prisma.healthCheck, "count").mockResolvedValue(1 as never),
    );

    const res = await app.request("/");
    expect(res.status).toBe(200);
    const body = (await res.json()) as { success: boolean };
    expect(body.success).toBe(true);
  });

  it("returns public spaces catalog with rate-limit headers", async () => {
    mockAllowedRateLimit();
    spies.push(
      spyOn(spaceService, "listSpaces").mockResolvedValue({
        items: [
          {
            id: "space_1",
            slug: "studio-a",
            name: "Studio A",
            description: "Soundproof music studio",
            category: "MUSIC_STUDIO",
            pricePerHour: 150_000,
            capacity: 6,
            primaryImage: "https://example.com/studio-a.jpg",
            openTime: "09:00",
            closeTime: "21:00",
            status: "APPROVED",
            avgRating: 4.9,
            reviewCount: 12,
            venue: {
              id: "venue_1",
              name: "Aurora Hub",
              city: "Denpasar",
              address: "Jl. Sunset Road",
              isVerified: true,
            },
          },
        ],
        pagination: {
          total: 1,
          per_page: 12,
          current_page: 1,
          total_pages: 1,
        },
      }),
    );

    const res = await app.request("/api/spaces");
    expect(res.status).toBe(200);
    expect(res.headers.get("X-RateLimit-Limit")).toBe("60");
    const json = (await res.json()) as {
      success: boolean;
      data: Array<{ slug: string }>;
    };
    expect(json.success).toBe(true);
    expect(json.data[0]?.slug).toBe("studio-a");
  });

  it("blocks unauthenticated POST /api/bookings with 401", async () => {
    spies.push(
      spyOn(auth.api, "getSession").mockResolvedValue(null as never),
    );

    const res = await app.request("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        spaceId: "space_1",
        bookingDate: "2026-12-20",
        slots: [{ id: "slot_1", startTime: "09:00", endTime: "10:00" }],
      }),
    });

    expect(res.status).toBe(401);
    const json = (await res.json()) as { code: string };
    expect(json.code).toBe("UNAUTHORIZED");
  });

  it("completes authenticated booking creation -> Midtrans webhook -> 429 rate limit", async () => {
    const rlSpy = mockAllowedRateLimit();

    spies.push(
      spyOn(auth.api, "getSession").mockResolvedValue({
        user: {
          id: "user_1",
          name: "Budi",
          email: "budi@example.com",
          role: "USER",
          phoneNumber: "08123456789",
        },
        session: { id: "sess_1" },
      } as never),
    );

    spies.push(
      spyOn(bookingService, "createBooking").mockResolvedValue({
        id: "booking_1",
        bookingCode: "ATS-E2E-001",
        spaceId: "space_1",
        spaceName: "Studio A",
        spaceSlug: "studio-a",
        venueName: "Aurora Hub",
        city: "Denpasar",
        address: "Jl. Sunset",
        primaryImage: "https://example.com/studio-a.jpg",
        bookingDate: "2026-12-20",
        baseTotal: 150_000,
        addOnTotal: 0,
        grandTotal: 150_000,
        status: BookingStatus.PENDING_PAYMENT,
        lockedUntil: new Date(Date.now() + 15 * 60_000).toISOString(),
        notes: null,
        createdAt: new Date().toISOString(),
        slots: [{ id: "slot_1", startTime: "09:00", endTime: "10:00" }],
        additionalItems: [],
        paymentStatus: PaymentStatus.PENDING,
        paymentUrl: "https://snap.test/e2e",
        snapToken: "snap_e2e",
        eTicket: null,
        hasReview: false,
      }),
    );

    // 1. Create booking
    const createRes = await app.request("/api/bookings", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-forwarded-for": "10.0.0.1",
      },
      body: JSON.stringify({
        spaceId: "space_1",
        bookingDate: "2026-12-20",
        slots: [{ id: "slot_1", startTime: "09:00", endTime: "10:00" }],
      }),
    });
    expect(createRes.status).toBe(201);
    const createdJson = (await createRes.json()) as {
      success: boolean;
      data: { bookingCode: string; status: string };
    };
    expect(createdJson.success).toBe(true);
    expect(createdJson.data.bookingCode).toBe("ATS-E2E-001");

    // 2. Midtrans webhook callback (unauthenticated, signature-verified)
    spies.push(
      spyOn(paymentService, "handleMidtransWebhook").mockResolvedValue({
        bookingId: "booking_1",
        bookingCode: "ATS-E2E-001",
        bookingStatus: BookingStatus.CONFIRMED,
        paymentStatus: PaymentStatus.PAID,
        newlyConfirmed: true,
      } as never),
    );

    const webhookRes = await app.request("/api/webhooks/midtrans", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        order_id: "ATS-E2E-001",
        status_code: "200",
        gross_amount: "150000.00",
        transaction_status: "settlement",
        signature_key: "mock_sig",
      }),
    });
    expect(webhookRes.status).toBe(200);
    const webhookJson = (await webhookRes.json()) as {
      data: { bookingStatus: string; paymentStatus: string };
    };
    expect(webhookJson.data.bookingStatus).toBe(BookingStatus.CONFIRMED);
    expect(webhookJson.data.paymentStatus).toBe(PaymentStatus.PAID);

    // 3. Rate limit exceeded on AI endpoint
    rlSpy.mockResolvedValueOnce({
      success: false,
      limit: 15,
      remaining: 0,
      reset: Date.now() + 45_000,
      pending: Promise.resolve(),
    });

    const aiRes = await app.request("/api/ai/conversations", {
      headers: { "x-forwarded-for": "10.0.0.1" },
    });
    expect(aiRes.status).toBe(429);
    const aiJson = (await aiRes.json()) as { code: string };
    expect(aiJson.code).toBe("RATE_LIMIT_EXCEEDED");
  });
});
