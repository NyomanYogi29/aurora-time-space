import { prisma } from "@aurora/database";
import { env } from "@aurora/env";
import type { Context } from "hono";
import { logger } from "../lib/logger";
import { getRedisClient } from "../lib/redis";
import { ok } from "../lib/response";
import type { IHealthHandler } from "./IHealthHandler";

const DEFAULT_CHECK_TIMEOUT_MS = 3_000;
const startedAt = Date.now();

export interface DependencyCheckResult {
  status: "up" | "down";
  latency_ms: number;
  error?: string;
}

export interface HealthDependencies {
  checkDatabase: () => Promise<void>;
  checkRedis: () => Promise<void>;
  timeoutMs?: number;
}

async function runWithTimeout(
  fn: () => Promise<void>,
  timeoutMs: number,
  name: string,
): Promise<DependencyCheckResult> {
  const start = performance.now();
  let timer: ReturnType<typeof setTimeout> | undefined;

  try {
    await Promise.race([
      fn(),
      new Promise<never>((_, reject) => {
        timer = setTimeout(
          () => reject(new Error(`${name} check timed out after ${timeoutMs}ms`)),
          timeoutMs,
        );
      }),
    ]);

    return {
      status: "up",
      latency_ms: Number((performance.now() - start).toFixed(2)),
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    logger.warn({ dependency: name, err: message }, "Health check failed");
    return {
      status: "down",
      latency_ms: Number((performance.now() - start).toFixed(2)),
      error: message,
    };
  } finally {
    if (timer) clearTimeout(timer);
  }
}

const defaultDependencies: HealthDependencies = {
  checkDatabase: async () => {
    await prisma.$queryRaw`SELECT 1`;
  },
  checkRedis: async () => {
    await getRedisClient().ping();
  },
  timeoutMs: DEFAULT_CHECK_TIMEOUT_MS,
};

/**
 * HTTP handler for root, liveness, and readiness health check routes.
 */
export class HealthHandler implements IHealthHandler {
  constructor(private readonly deps: HealthDependencies = defaultDependencies) {}

  getRoot = (c: Context): Response => {
    return ok(c, { service: "@aurora/backend" }, "Service is running");
  };

  getLive = (c: Context): Response => {
    return ok(
      c,
      {
        status: "ok",
        env: env.NODE_ENV,
        uptime_ms: Date.now() - startedAt,
      },
      "Service is alive",
    );
  };

  getReady = async (c: Context): Promise<Response> => {
    const timeoutMs = this.deps.timeoutMs ?? DEFAULT_CHECK_TIMEOUT_MS;
    const [database, redis] = await Promise.all([
      runWithTimeout(this.deps.checkDatabase, timeoutMs, "database"),
      runWithTimeout(this.deps.checkRedis, timeoutMs, "redis"),
    ]);

    const isReady = database.status === "up" && redis.status === "up";
    const status = isReady ? 200 : 503;

    return ok(
      c,
      {
        status: isReady ? "ready" : "degraded",
        env: env.NODE_ENV,
        checks: {
          database,
          redis,
        },
      },
      isReady ? "Service is ready" : "Service is degraded",
      status,
    );
  };

  getHealth = async (c: Context): Promise<Response> => {
    return this.getReady(c);
  };
}

export const healthHandler: IHealthHandler = new HealthHandler();

export const { getRoot, getLive, getReady, getHealth } = healthHandler;
