import { describe, expect, it } from "bun:test";
import type { ApiSuccessResponse } from "../../packages/types/src";
import { HealthHandler } from "../../apps/backend/src/handler/health.handler";

type HealthHandlerContext = Parameters<HealthHandler["getLive"]>[0];

function createMockContext(requestId = "req-health-1"): HealthHandlerContext {
  return {
    get: (key: string) => (key === "requestId" ? requestId : undefined),
    req: {
      header: () => undefined,
    },
    json: (body: unknown, status = 200) =>
      new Response(JSON.stringify(body), {
        status,
        headers: { "Content-Type": "application/json" },
      }),
  } as unknown as HealthHandlerContext;
}

describe("HealthHandler", () => {
  it("returns 200 and meta on getLive", async () => {
    const handler = new HealthHandler({
      checkDatabase: async () => {},
      checkRedis: async () => {},
    });

    const res = handler.getLive(createMockContext("req-live"));
    const body = (await res.json()) as ApiSuccessResponse<{ status: string }>;

    expect(res.status).toBe(200);
    expect(body.success).toBe(true);
    expect(body.data.status).toBe("ok");
    expect(body.meta.request_id).toBe("req-live");
    expect(typeof body.meta.timestamp).toBe("string");
  });

  it("returns 200 when database and redis are up", async () => {
    const handler = new HealthHandler({
      checkDatabase: async () => {},
      checkRedis: async () => {},
    });

    const res = await handler.getReady(createMockContext("req-ready-ok"));
    const body = (await res.json()) as ApiSuccessResponse<{
      status: string;
      checks: { database: { status: string }; redis: { status: string } };
    }>;

    expect(res.status).toBe(200);
    expect(body.data.status).toBe("ready");
    expect(body.data.checks.database.status).toBe("up");
    expect(body.data.checks.redis.status).toBe("up");
    expect(body.meta.request_id).toBe("req-ready-ok");
  });

  it("returns 503 when redis check fails", async () => {
    const handler = new HealthHandler({
      checkDatabase: async () => {},
      checkRedis: async () => {
        throw new Error("Redis connection refused");
      },
    });

    const res = await handler.getReady(createMockContext("req-ready-fail"));
    const body = (await res.json()) as ApiSuccessResponse<{
      status: string;
      checks: {
        database: { status: string };
        redis: { status: string; error?: string };
      };
    }>;

    expect(res.status).toBe(503);
    expect(body.data.status).toBe("degraded");
    expect(body.data.checks.database.status).toBe("up");
    expect(body.data.checks.redis.status).toBe("down");
    expect(body.data.checks.redis.error).toContain("Redis connection refused");
  });
});
