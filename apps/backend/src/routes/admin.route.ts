import {
  adminPaginationQuerySchema,
  adminSpacesQuerySchema,
  adminTransactionsQuerySchema,
  adminUsersQuerySchema,
  adminVendorApplicationsQuerySchema,
  adminVenuesQuerySchema,
  idParamSchema,
  moderateSpaceSchema,
  reviewVendorApplicationSchema,
  updateAdminVenueSchema,
  updateAiConfigSchema,
  updateUserRoleSchema,
} from "@aurora/types";
import { Hono } from "hono";
import {
  deleteAdminVenue,
  getAdminAiConfig,
  getAdminAiConversations,
  getAdminAiGuardrailLogs,
  getAdminDashboard,
  getAdminSpaces,
  getAdminTransactions,
  getAdminUsers,
  getAdminVendorApplications,
  getAdminVenues,
  moderateAdminSpace,
  reviewAdminVendorApplication,
  updateAdminAiConfig,
  updateAdminUserRole,
  updateAdminVenue,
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
  )
  .get("/venues", validate("query", adminVenuesQuerySchema), getAdminVenues)
  .patch(
    "/venues/:id",
    validate("param", idParamSchema),
    validate("json", updateAdminVenueSchema),
    updateAdminVenue,
  )
  .delete("/venues/:id", validate("param", idParamSchema), deleteAdminVenue)
  .get(
    "/vendor-applications",
    validate("query", adminVendorApplicationsQuerySchema),
    getAdminVendorApplications,
  )
  .patch(
    "/vendor-applications/:id/review",
    validate("param", idParamSchema),
    validate("json", reviewVendorApplicationSchema),
    reviewAdminVendorApplication,
  );
