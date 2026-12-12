import {
  adminPaginationQuerySchema,
  adminSpacesQuerySchema,
  adminTransactionsQuerySchema,
  adminUsersQuerySchema,
  idParamSchema,
  moderateSpaceSchema,
  updateAiConfigSchema,
  updateUserRoleSchema,
} from "@aurora/types";
import { Hono } from "hono";
import {
  getAdminAiConfig,
  getAdminAiConversations,
  getAdminAiGuardrailLogs,
  getAdminDashboard,
  getAdminSpaces,
  getAdminTransactions,
  getAdminUsers,
  moderateAdminSpace,
  updateAdminAiConfig,
  updateAdminUserRole,
} from "../handler/admin.handler";
import type { AuthVariables } from "../middleware/authMiddleware";
import { validate } from "../middleware/validateMiddleware";

export const adminRoute = new Hono<{ Variables: AuthVariables }>()
  .get("/dashboard", getAdminDashboard)
  .get("/spaces", validate("query", adminSpacesQuerySchema), getAdminSpaces)
  .patch(
    "/spaces/:id/moderate",
    validate("param", idParamSchema),
    validate("json", moderateSpaceSchema),
    moderateAdminSpace,
  )
  .get("/users", validate("query", adminUsersQuerySchema), getAdminUsers)
  .patch(
    "/users/:id/role",
    validate("param", idParamSchema),
    validate("json", updateUserRoleSchema),
    updateAdminUserRole,
  )
  .get(
    "/transactions",
    validate("query", adminTransactionsQuerySchema),
    getAdminTransactions,
  )
  .get("/ai/config", getAdminAiConfig)
  .put(
    "/ai/config",
    validate("json", updateAiConfigSchema),
    updateAdminAiConfig,
  )
  .get(
    "/ai/conversations",
    validate("query", adminPaginationQuerySchema),
    getAdminAiConversations,
  )
  .get(
    "/ai/guardrail-logs",
    validate("query", adminPaginationQuerySchema),
    getAdminAiGuardrailLogs,
  );
