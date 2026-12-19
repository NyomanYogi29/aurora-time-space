import type { Context } from "hono";
import { createMiddleware } from "hono/factory";
import { auth } from "../lib/betterAuth";
import { Role } from "@aurora/database";
import { ApiError } from "../lib/errors";
import { updateLogContext } from "../lib/logger";

export type AuthVariables = {
  user: typeof auth.$Infer.Session.user;
  session: typeof auth.$Infer.Session.session;
};

export type AuthContext = Context<{ Variables: AuthVariables }>;

export const requireAuth = createMiddleware<{ Variables: AuthVariables }>(
  async (c, next) => {
    const session = await auth.api.getSession({
      headers: c.req.raw.headers,
    });

    if (!session) {
      throw new ApiError(401, "Unauthorized", "UNAUTHORIZED");
    }

    c.set("user", session.user);
    c.set("session", session.session);
    updateLogContext({ user_id: session.user.id });

    await next();
  },
);

export const requireRole = (...allowedRole: Role[]) =>
  createMiddleware<{ Variables: AuthVariables }>(async (c, next) => {
    const user = c.get("user");
    if (!user) {
      throw new ApiError(401, "Unauthorized", "UNAUTHORIZED");
    }

    if (!allowedRole.includes(user.role as Role)) {
      throw new ApiError(403, "Forbidden", "FORBIDDEN");
    }

    await next();
  });
