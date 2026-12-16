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
import { container } from "../container";
import type { IAdminHandler } from "../handler/IAdminHandler";
import type { AuthVariables } from "../middleware/authMiddleware";
import { validate } from "../middleware/validateMiddleware";

export function createAdminRoute(
  handler: IAdminHandler = container.handlers.admin,
) {
  return new Hono<{ Variables: AuthVariables }>()
    .get("/dashboard", handler.getAdminDashboard)
    .get(
      "/spaces",
      validate("query", adminSpacesQuerySchema),
      handler.getAdminSpaces,
    )
    .patch(
      "/spaces/:id/moderate",
      validate("param", idParamSchema),
      validate("json", moderateSpaceSchema),
      handler.moderateAdminSpace,
    )
    .get(
      "/users",
      validate("query", adminUsersQuerySchema),
      handler.getAdminUsers,
    )
    .patch(
      "/users/:id/role",
      validate("param", idParamSchema),
      validate("json", updateUserRoleSchema),
      handler.updateAdminUserRole,
    )
    .get(
      "/transactions",
      validate("query", adminTransactionsQuerySchema),
      handler.getAdminTransactions,
    )
    .get("/ai/config", handler.getAdminAiConfig)
    .put(
      "/ai/config",
      validate("json", updateAiConfigSchema),
      handler.updateAdminAiConfig,
    )
    .get(
      "/ai/conversations",
      validate("query", adminPaginationQuerySchema),
      handler.getAdminAiConversations,
    )
    .get(
      "/ai/guardrail-logs",
      validate("query", adminPaginationQuerySchema),
      handler.getAdminAiGuardrailLogs,
    )
    .get(
      "/venues",
      validate("query", adminVenuesQuerySchema),
      handler.getAdminVenues,
    )
    .patch(
      "/venues/:id",
      validate("param", idParamSchema),
      validate("json", updateAdminVenueSchema),
      handler.updateAdminVenue,
    )
    .delete(
      "/venues/:id",
      validate("param", idParamSchema),
      handler.deleteAdminVenue,
    )
    .get(
      "/vendor-applications",
      validate("query", adminVendorApplicationsQuerySchema),
      handler.getAdminVendorApplications,
    )
    .patch(
      "/vendor-applications/:id/review",
      validate("param", idParamSchema),
      validate("json", reviewVendorApplicationSchema),
      handler.reviewAdminVendorApplication,
    );
}

export const adminRoute = createAdminRoute();
