import { afterEach, beforeEach, describe, expect, it, spyOn } from "bun:test";
import { Hono } from "../../apps/backend/node_modules/hono";
import type { AuthVariables } from "../../apps/backend/src/middleware/authMiddleware";
import { errorHandler } from "../../apps/backend/src/middleware/errorMiddleware";
import {
  rateLimit,
  rateLimitExecutor,
} from "../../apps/backend/src/middleware/rateLimitMiddleware";

describe("rateLimitMiddleware", () => {
  const prevUrl = process.env.UPSTASH_REDIS_REST_URL;
  const prevToken = process.env.UPSTASH_REDIS_REST_TOKEN;

  beforeEach(() => {
    process.env.UPSTASH_REDIS_REST_URL = "https://mock.upstash.io";
    process.env.UPSTASH_REDIS_REST_TOKEN = "mock-token";
  });

  afterEach(() => {
    if (prevUrl === undefined) delete process.env.UPSTASH_REDIS_REST_URL;
    else process.env.UPSTASH_REDIS_REST_URL = prevUrl;

    if (prevToken === undefined) delete process.env.UPSTASH_REDIS_REST_TOKEN;
    else process.env.UPSTASH_REDIS_REST_TOKEN = prevToken;
  });

  function createTestApp(userId?: string) {
    const app = new Hono<{ Variables: Partial<AuthVariables> }>();
    app.onError(errorHandler);

    if (userId) {
      app.use("*", async (c, next) => {
        c.set("user", { id: userId } as AuthVariables["user"]);
        await next();
      });
    }

    app.get("/ai", rateLimit("ai"), (c) => c.json({ ok: true }));
    app.get("/auth", rateLimit("auth"), (c) => c.json({ ok: true }));
    app.get("/auth/otp", rateLimit("authOtp"), (c) => c.json({ ok: true }));
    app.get("/auth/signin", rateLimit("authSignIn"), (c) =>
      c.json({ ok: true }),
    );
    app.get(
      "/auth/dynamic/*",
      rateLimit((c) => {
        if (c.req.path.includes("email-otp")) return "authOtp";
        if (c.req.path.endsWith("/sign-in/email")) return "authSignIn";
        return "auth";
      }),
      (c) => c.json({ ok: true }),
    );
    app.get("/api", rateLimit("api"), (c) => c.json({ ok: true }));
    return app;
  }

  it("allows requests under limit and sets X-RateLimit headers", async () => {
    const resetMs = Date.now() + 30_000;
    const limitSpy = spyOn(rateLimitExecutor, "limit").mockResolvedValue({
      success: true,
      limit: 15,
      remaining: 14,
      reset: resetMs,
      pending: Promise.resolve(),
    });

    const app = createTestApp("user_1");
    const res = await app.request("/ai", {
      headers: { "x-forwarded-for": "1.2.3.4" },
    });

    expect(res.status).toBe(200);
    expect(res.headers.get("X-RateLimit-Limit")).toBe("15");
    expect(res.headers.get("X-RateLimit-Remaining")).toBe("14");
    expect(res.headers.get("X-RateLimit-Reset")).toBe(String(resetMs));

    // Authenticated tier checks both userId and IP
    expect(limitSpy).toHaveBeenCalledTimes(2);
    expect(limitSpy).toHaveBeenCalledWith("ai", "user:user_1");
    expect(limitSpy).toHaveBeenCalledWith("ai", "ip:1.2.3.4");

    limitSpy.mockRestore();
  });

  it("returns 429 RATE_LIMIT_EXCEEDED with Retry-After when blocked", async () => {
    const resetMs = Date.now() + 25_000;
    const limitSpy = spyOn(rateLimitExecutor, "limit")
      .mockResolvedValueOnce({
        success: true,
        limit: 60,
        remaining: 10,
        reset: resetMs,
        pending: Promise.resolve(),
      })
      .mockResolvedValueOnce({
        success: false,
        limit: 60,
        remaining: 0,
        reset: resetMs,
        pending: Promise.resolve(),
      });

    const app = createTestApp("user_1");
    const res = await app.request("/api", {
      headers: { "x-real-ip": "9.9.9.9" },
    });

    expect(res.status).toBe(429);
    expect(Number(res.headers.get("Retry-After"))).toBeGreaterThanOrEqual(1);
    const body = (await res.json()) as { code: string };
    expect(body.code).toBe("RATE_LIMIT_EXCEEDED");

    limitSpy.mockRestore();
  });

  it("checks only IP for auth tier", async () => {
    const limitSpy = spyOn(rateLimitExecutor, "limit").mockResolvedValue({
      success: true,
      limit: 20,
      remaining: 19,
      reset: Date.now() + 60_000,
      pending: Promise.resolve(),
    });

    const app = createTestApp("user_1");
    const res = await app.request("/auth", {
      headers: { "x-forwarded-for": "5.5.5.5, 6.6.6.6" },
    });

    expect(res.status).toBe(200);
    expect(limitSpy).toHaveBeenCalledTimes(1);
    expect(limitSpy).toHaveBeenCalledWith("auth", "ip:5.5.5.5");

    limitSpy.mockRestore();
  });

  it("checks only IP for authOtp and authSignIn tiers", async () => {
    const limitSpy = spyOn(rateLimitExecutor, "limit").mockResolvedValue({
      success: true,
      limit: 5,
      remaining: 4,
      reset: Date.now() + 180_000,
      pending: Promise.resolve(),
    });

    const app = createTestApp("user_1");

    const otpRes = await app.request("/auth/otp", {
      headers: { "x-forwarded-for": "7.7.7.7" },
    });
    expect(otpRes.status).toBe(200);
    expect(limitSpy).toHaveBeenCalledWith("authOtp", "ip:7.7.7.7");

    const signInRes = await app.request("/auth/signin", {
      headers: { "x-forwarded-for": "8.8.8.8" },
    });
    expect(signInRes.status).toBe(200);
    expect(limitSpy).toHaveBeenCalledWith("authSignIn", "ip:8.8.8.8");

    expect(limitSpy).toHaveBeenCalledTimes(2);
    limitSpy.mockRestore();
  });

  it("supports dynamic tier resolver callback", async () => {
    const limitSpy = spyOn(rateLimitExecutor, "limit").mockResolvedValue({
      success: true,
      limit: 7,
      remaining: 3,
      reset: Date.now() + 60_000,
      pending: Promise.resolve(),
    });

    const app = createTestApp("user_1");

    const otpRes = await app.request(
      "/auth/dynamic/email-otp/send-verification-otp",
      { headers: { "x-real-ip": "1.1.1.1" } },
    );
    expect(otpRes.status).toBe(200);
    expect(limitSpy).toHaveBeenCalledWith("authOtp", "ip:1.1.1.1");

    const signInRes = await app.request("/auth/dynamic/sign-in/email", {
      headers: { "x-real-ip": "2.2.2.2" },
    });
    expect(signInRes.status).toBe(200);
    expect(signInRes.headers.get("X-RateLimit-Remaining")).toBe("3");
    expect(limitSpy).toHaveBeenCalledWith("authSignIn", "ip:2.2.2.2");

    limitSpy.mockRestore();
  });

  it("fails closed when limiter throws", async () => {
    const limitSpy = spyOn(rateLimitExecutor, "limit").mockRejectedValue(
      new Error("Upstash unreachable"),
    );

    const app = createTestApp();
    const res = await app.request("/api");
    expect(res.status).toBe(500);

    limitSpy.mockRestore();
  });
});
