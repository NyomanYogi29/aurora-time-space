import { Hono } from "hono";
import { getHealth, getRoot } from "../handler/health.handler";

export const healthRoute = new Hono()
  .get("/", getRoot)
  .get("/health", getHealth);
