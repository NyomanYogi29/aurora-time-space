import { env } from "@aurora/env";
import type { Context } from "hono";
import { ok } from "../lib/response";
import type { IHealthHandler } from "./IHealthHandler";

/**
 * HTTP handler for root and health check routes.
 */
export class HealthHandler implements IHealthHandler {
  getRoot = (c: Context): Response => {
    return ok(c, { service: "@aurora/backend" }, "Service is running");
  };

  getHealth = (c: Context): Response => {
    return ok(
      c,
      {
        status: "ok",
        env: env.NODE_ENV,
        timestamp: new Date().toISOString(),
      },
      "Service is healthy",
    );
  };
}

export const healthHandler: IHealthHandler = new HealthHandler();

export const { getRoot, getHealth } = healthHandler;
