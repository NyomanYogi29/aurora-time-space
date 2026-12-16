import { Role } from "@aurora/database";
import { ApiError } from "../lib/errors";
import type { AuthContext } from "../middleware/authMiddleware";
import type { AuthActor } from "../types";

/**
 * Extracts a normalized AuthActor from an authenticated Hono request context.
 */
export function toActor(c: AuthContext): AuthActor {
  const user = c.get("user");
  return { id: user.id, role: String(user.role ?? "USER") };
}

/**
 * Ensures the actor either owns the resource or holds the ADMIN role.
 */
export function assertOwnership(ownerId: string, actor: AuthActor): void {
  if (actor.role !== Role.ADMIN && ownerId !== actor.id) {
    throw new ApiError(403, "Forbidden", "FORBIDDEN");
  }
}
