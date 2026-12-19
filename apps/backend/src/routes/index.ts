import { Role } from "@aurora/database";
import { Hono, type MiddlewareHandler } from "hono";
import { auth } from "../lib/betterAuth";
import { requireAuth, requireRole } from "../middleware/authMiddleware";
import {
  rateLimit,
  type RateLimitTier,
} from "../middleware/rateLimitMiddleware";
import { adminRoute } from "./admin.route";
import { aiRoute } from "./ai.route";
import { bookingRoute } from "./booking.route";
import { docsRoute } from "./docs.route";
import { healthRoute } from "./health.route";
import { paymentRoute } from "./payment.route";
import { profileRoute } from "./profile.route";
import { reviewRoute } from "./review.route";
import { spaceRoute } from "./space.route";
import { vendorRoute } from "./vendor.route";
import { vendorApplicationRoute } from "./vendorApplication.route";
import { webhookRoute } from "./webhook.route";
import { whatsappRoute } from "./whatsapp.route";

type RouteEntry = {
  path: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  router: Hono<any>;
  middlewares?: MiddlewareHandler[];
};

const featureRoutes: RouteEntry[] = [
  // 1. Public Route
  { path: "/", router: healthRoute },
  { path: "/api/docs", router: docsRoute },
  { path: "/api/spaces", router: spaceRoute, middlewares: [rateLimit("api")] },
  { path: "/api/webhooks", router: webhookRoute },
  { path: "/api/whatsapp", router: whatsappRoute },

  // 2. Protected Route
  {
    path: "/api/bookings",
    router: bookingRoute,
    middlewares: [requireAuth, rateLimit("api")],
  },
  {
    path: "/api/reviews",
    router: reviewRoute,
    middlewares: [requireAuth, rateLimit("api")],
  },
  {
    path: "/api/payments",
    router: paymentRoute,
    middlewares: [requireAuth, rateLimit("api")],
  },
  {
    path: "/api/profile",
    router: profileRoute,
    middlewares: [requireAuth, rateLimit("api")],
  },
  {
    path: "/api/vendor-applications",
    router: vendorApplicationRoute,
    middlewares: [requireAuth, rateLimit("api")],
  },
  {
    path: "/api/ai",
    router: aiRoute,
    middlewares: [requireAuth, rateLimit("ai")],
  },

  // 3. Role-protected Route
  {
    path: "/api/vendor",
    router: vendorRoute,
    middlewares: [
      requireAuth,
      requireRole(Role.VENDOR, Role.ADMIN),
      rateLimit("api"),
    ],
  },
  {
    path: "/api/admin",
    router: adminRoute,
    middlewares: [requireAuth, requireRole(Role.ADMIN), rateLimit("api")],
  },
];

function resolveAuthRateLimitTier(path: string): RateLimitTier {
  if (
    path.startsWith("/api/auth/email-otp/") ||
    path === "/api/auth/sign-in/email-otp"
  ) {
    return "authOtp";
  }
  if (path === "/api/auth/sign-in/email") {
    return "authSignIn";
  }
  return "auth";
}

export function registerRoutes(app: Hono) {
  app.use(
    "/api/auth/*",
    rateLimit((c) => resolveAuthRateLimitTier(c.req.path)),
  );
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
