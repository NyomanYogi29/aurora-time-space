import { swaggerUI } from "@hono/swagger-ui";
import { Hono } from "hono";
import { getOpenApiDocument } from "../lib/openapi";

export const docsRoute = new Hono()
  .get("/openapi.json", (c) => c.json(getOpenApiDocument()))
  .get("/", swaggerUI({ url: "/api/docs/openapi.json" }));
