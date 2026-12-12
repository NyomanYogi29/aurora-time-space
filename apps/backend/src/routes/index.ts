import { Hono, type MiddlewareHandler } from "hono";
import { auth } from "../lib/betterAuth";
import { healthRoute } from "./health.route";
import { spaceRoute } from "./space.route";
// import { Role } from "@aurora/database";
// import { requireAuth, requireRole } from "../middleware/authMiddleware";

type RouteEntry = {
  path: string;
  router: Hono;
  middlewares?: MiddlewareHandler[];
};

const featureRoutes: RouteEntry[] = [
  // 1. Public Route
  { path: "/", router: healthRoute },
  { path: "/api/spaces", router: spaceRoute },

  // 2. Protected Route
  // { path: "/api/bookings", router: bookingsRoute, middlewares: [requireAuth] },

  // 3. Role-protected Route
  // { path: "/api/vendor", router: vendorRoute, middlewares: [requireAuth, requireRole(Role.VENDOR, Role.ADMIN)] },
  // { path: "/api/admin", router: adminRoute, middlewares: [requireAuth, requireRole(Role.ADMIN)] },
];

export function registerRoutes(app: Hono) {
  app.on(["POST", "GET"], "/api/auth/*", (c) => auth.handler(c.req.raw));

  for (const { path, router, middlewares } of featureRoutes) {
    if (middlewares?.length) {
      const scoped = new Hono();
      scoped.use("*", ...middlewares);
      scoped.route("/", router);
      app.route(path, scoped);
    } else {
      app.route(path, router);
    }
  }
}
