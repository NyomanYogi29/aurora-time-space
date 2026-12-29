import { getEnvOrDefault } from "@aurora/env";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { errorHandler, notFoundHandler } from "./middleware/errorMiddleware";
import {
  REQUEST_ID_HEADER,
  requestLoggerMiddleware,
} from "./middleware/requestLoggerMiddleware";
import { registerRoutes } from "./routes";

const port = Number(getEnvOrDefault("PORT", "3001"));
const corsOrigins = getEnvOrDefault("CORS_ORIGIN", "http://localhost:3000")
  .split(",")
  .map((origin) => origin.trim().replace(/\/+$/, ""))
  .filter(Boolean);

const app = new Hono();

app.use("*", requestLoggerMiddleware);
app.use(
  "*",
  cors({
    origin: corsOrigins,
    allowHeaders: ["Content-Type", "Authorization", REQUEST_ID_HEADER],
    exposeHeaders: [
      REQUEST_ID_HEADER,
      "X-RateLimit-Limit",
      "X-RateLimit-Remaining",
      "X-RateLimit-Reset",
      "Retry-After",
    ],
    allowMethods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    credentials: true,
  }),
);

registerRoutes(app);

app.onError(errorHandler);
app.notFound(notFoundHandler);

export { app };

export default {
  port,
  fetch: app.fetch,
};
