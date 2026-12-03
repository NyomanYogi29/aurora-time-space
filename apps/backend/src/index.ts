import { env, getEnvOrDefault } from "@aurora/env";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import { auth } from "./lib/auth";

const port = Number(getEnvOrDefault("PORT", "3001"));
const corsOrigin = getEnvOrDefault("CORS_ORIGIN", "http://localhost:3000");

const baseApp = new Hono();

baseApp.use("*", logger());
baseApp.use(
  "*",
  cors({
    origin: corsOrigin,
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["POST", "GET", "OPTIONS"],
    credentials: true,
  }),
);

baseApp.on(["POST", "GET"], "/api/auth/*", (c) => auth.handler(c.req.raw));

const app = baseApp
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
