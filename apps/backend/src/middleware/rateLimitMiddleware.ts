import { Ratelimit } from "@upstash/ratelimit";
import type { Context } from "hono";
import { createMiddleware } from "hono/factory";
import { ApiError } from "../lib/errors";
import { getRedisClient } from "../lib/redis";
import type { AuthVariables } from "./authMiddleware";

export type RateLimitTier = "ai" | "auth" | "authOtp" | "authSignIn" | "api";

const RATE_LIMIT_CONFIG: Record<
  RateLimitTier,
  { requests: number; window: `${number} ${"s" | "m" | "h" | "d"}`; prefix: string }
> = {
  ai: { requests: 15, window: "1 m", prefix: "aurora:rl:ai" },
  auth: { requests: 20, window: "1 m", prefix: "aurora:rl:auth" },
  authOtp: { requests: 5, window: "3 m", prefix: "aurora:rl:auth:otp" },
  authSignIn: { requests: 7, window: "1 m", prefix: "aurora:rl:auth:signin" },
  api: { requests: 60, window: "1 m", prefix: "aurora:rl:api" },
};

const limiters = new Map<RateLimitTier, Ratelimit>();

function getLimiter(tier: RateLimitTier): Ratelimit {
  const existing = limiters.get(tier);
  if (existing) return existing;

  const config = RATE_LIMIT_CONFIG[tier];
  const limiter = new Ratelimit({
    redis: getRedisClient(),
    limiter: Ratelimit.slidingWindow(config.requests, config.window),
    analytics: true,
    prefix: config.prefix,
  });

  limiters.set(tier, limiter);
  return limiter;
}

export const rateLimitExecutor = {
  limit(tier: RateLimitTier, identifier: string) {
    return getLimiter(tier).limit(identifier);
  },
};

function getClientIp(c: Context): string {
  const forwarded = c.req.header("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }

  return (
    c.req.header("x-real-ip")?.trim() ||
    c.req.header("cf-connecting-ip")?.trim() ||
    "unknown"
  );
}

const AUTH_TIERS = new Set<RateLimitTier>(["auth", "authOtp", "authSignIn"]);

/**
 * Tiered Upstash sliding-window rate limiter middleware (fail-closed).
 * Checks both authenticated userId (when available) and client IP.
 */
export const rateLimit = (
  tierOrResolver: RateLimitTier | ((c: Context) => RateLimitTier) = "api",
) =>
  createMiddleware<{ Variables: Partial<AuthVariables> }>(async (c, next) => {
    const tier =
      typeof tierOrResolver === "function" ? tierOrResolver(c) : tierOrResolver;
    const ip = getClientIp(c);
    const user = c.get("user");

    const identifiers =
      !AUTH_TIERS.has(tier) && user?.id
        ? [`user:${user.id}`, `ip:${ip}`]
        : [`ip:${ip}`];

    const results = await Promise.all(
      identifiers.map((id) => rateLimitExecutor.limit(tier, id)),
    );

    const blocked = results.find((res) => !res.success);
    const strictest = results.reduce((min, curr) =>
      curr.remaining < min.remaining ? curr : min,
    );

    c.header("X-RateLimit-Limit", String(strictest.limit));
    c.header("X-RateLimit-Remaining", String(Math.max(0, strictest.remaining)));
    c.header("X-RateLimit-Reset", String(strictest.reset));

    if (blocked) {
      const retryAfterSeconds = Math.max(
        1,
        Math.ceil((blocked.reset - Date.now()) / 1000),
      );
      c.header("Retry-After", String(retryAfterSeconds));
      throw new ApiError(
        429,
        "Too many requests. Please try again later.",
        "RATE_LIMIT_EXCEEDED",
      );
    }

    await next();
  });
