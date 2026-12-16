import { Hono } from "hono";
import { container } from "../container";
import type { IHealthHandler } from "../handler/IHealthHandler";

export function createHealthRoute(
  handler: IHealthHandler = container.handlers.health,
) {
  return new Hono()
    .get("/", handler.getRoot)
    .get("/health", handler.getHealth);
}

export const healthRoute = createHealthRoute();
