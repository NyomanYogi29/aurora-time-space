import { createMiddleware } from "hono/factory";
import { auth } from "../lib/betterAuth";
import { Role } from "@aurora/database";

type AuthVariables = {
  user: typeof auth.$Infer.Session.user;
  session: typeof auth.$Infer.Session.session;
};

export const requireAuth = createMiddleware<{ Variables: AuthVariables }>(
  async (c, next) => {
    const session = await auth.api.getSession({
      headers: c.req.raw.headers,
    });

    if (!session) {
      return c.json({ success: false, message: "Unauthorize" }, 401);
    }

    c.set("user", session.user);
    c.set("session", session.session);

    await next();
  },
);

export const requireRole = (...allowedRole: Role[]) =>
  createMiddleware<{ Variables: AuthVariables }>(async (c, next) => {
    const user = c.get("user");
    if (!user) {
      return c.json({ success: false, message: "Unauthorized" }, 401);
    }

    if (!allowedRole.includes(user.role as Role)) {
      return c.json({ success: false, message: "Forbidden" }, 403);
    }

    await next();
  });
