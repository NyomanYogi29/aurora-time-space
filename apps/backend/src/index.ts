import { env, getEnvOrDefault } from "@aurora/env";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import { auth } from "./lib/betterAuth";
import { ApiError } from "./lib/errors";
import { fail } from "./lib/response";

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

baseApp.onError((err, c) => {
  if (err instanceof ApiError) {
    return fail(c, err.message, err.status, {
      code: err.code,
      errors: err.errors,
    });
  }
  console.error(err);
  return fail(c, "Internal server error", 500, { code: "INTERNAL_ERROR" });
});

baseApp.notFound((c) => fail(c, "Route not found", 404, { code: "NOT_FOUND" }));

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
