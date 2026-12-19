import type { Context } from "hono";

/**
 * HTTP handler contract for root and health endpoints.
 */
export interface IHealthHandler {
  getRoot(c: Context): Response;
  getLive(c: Context): Response;
  getReady(c: Context): Promise<Response>;
  getHealth(c: Context): Promise<Response>;
}
