import type { Context } from "hono";

/**
 * HTTP handler contract for root and health endpoints.
 */
export interface IHealthHandler {
  getRoot(c: Context): Response;
  getHealth(c: Context): Response;
}
