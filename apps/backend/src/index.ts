import { env, getEnvOrDefault } from "@aurora/env";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";

const port = Number(getEnvOrDefault("PORT", "3001"));
const corsOrigin = getEnvOrDefault("CORS_ORIGIN", "http://localhost:3000");

const app = new Hono()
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

app.use("*", logger());

app.use(
  "*",
  cors({
    origin: corsOrigin,
    credentials: true,
  }),
);

export { app };
export type AppType = typeof app;

export default {
  port,
  fetch: app.fetch,
};
