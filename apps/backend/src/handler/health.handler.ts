import { env } from "@aurora/env";
import type { Context } from "hono";
import { ok } from "../lib/response";

export const getRoot = (c: Context) => {
  return ok(c, { service: "@aurora/backend" }, "Service is running");
};

export const getHealth = (c: Context) => {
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
