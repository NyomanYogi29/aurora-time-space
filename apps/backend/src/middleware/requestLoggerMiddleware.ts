import type { Context } from "hono";
import { createMiddleware } from "hono/factory";
import { logger, runWithLogContext } from "../lib/logger";

export const REQUEST_ID_HEADER = "X-Request-Id";

export type RequestIdVariables = {
  requestId: string;
};

export function resolveRequestId(c: Context): string {
  const existing = c.get("requestId") as string | undefined;
  if (existing) return existing;

  const incoming = c.req.header("x-request-id")?.trim();
  if (incoming) return incoming;

  return crypto.randomUUID();
}

export const requestLoggerMiddleware = createMiddleware<{
  Variables: RequestIdVariables;
}>(async (c, next) => {
  const requestId = resolveRequestId(c);
  const startedAt = performance.now();
  const method = c.req.method;
  const path = c.req.path;

  c.set("requestId", requestId);
  c.header(REQUEST_ID_HEADER, requestId);

  await runWithLogContext(
    {
      request_id: requestId,
      method,
      path,
    },
    async () => {
      try {
        await next();
      } finally {
        const durationMs = Number((performance.now() - startedAt).toFixed(2));
        const status = c.res.status;
        const level = status >= 500 ? "error" : status >= 400 ? "warn" : "info";

        logger[level](
          {
            method,
            path,
            status,
            duration_ms: durationMs,
          },
          "HTTP request completed",
        );
      }
    },
  );
});
