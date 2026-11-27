import { env, getEnvOrDefault } from "@aurora/env";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";

const port = Number(getEnvOrDefault("PORT", "3001"));
const corsOrigin = getEnvOrDefault("CORS_ORIGIN", "http://localhost:3000");

const app = new Hono()
  .use("*", logger())
  .use(
    "*",
    cors({
      origin: corsOrigin,
      credentials: true,
    }),
  )
  .get("/", (c) => {
    return c.json({
      status: "ok",
      service: "@aurora/backend",
    });
  })
  .get("/health", (c) => {
    return c.json({
      status: "ok",
      env: env.NODE_ENV,
      timestamp: new Date().toISOString(),
    });
  });

export { app };
export type AppType = typeof app;

export default {
  port,
  fetch: app.fetch,
};
