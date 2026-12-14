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
import { ok } from "../lib/response";
import type { AuthContext } from "../middleware/authMiddleware";
import { adminService } from "../service/admin.service";

export const getAdminDashboard = async (c: AuthContext) => {
  const stats = await adminService.getDashboardStats();
  return ok(c, stats, "Admin dashboard stats fetched");
};

export const getAdminSpaces = async (c: AuthContext) => {
  const query = adminSpacesQuerySchema.parse(c.req.query());
  const result = await adminService.listSpaces(query);
  return ok(
    c,
    result.items,
    "Admin spaces fetched",
    200,
    result.pagination,
  );
};

export const moderateAdminSpace = async (c: AuthContext) => {
  const { id } = idParamSchema.parse(c.req.param());
  const body = moderateSpaceSchema.parse(await c.req.json());
  const updated = await adminService.moderateSpace(id, body);
  return ok(c, updated, "Space moderation updated");
};

export const getAdminUsers = async (c: AuthContext) => {
  const query = adminUsersQuerySchema.parse(c.req.query());
  const result = await adminService.listUsers(query);
  return ok(c, result.items, "Admin users fetched", 200, result.pagination);
};

export const updateAdminUserRole = async (c: AuthContext) => {
  const actor = c.get("user");
  const { id } = idParamSchema.parse(c.req.param());
  const { role } = updateUserRoleSchema.parse(await c.req.json());
  const updated = await adminService.updateUserRole(id, actor.id, role);
  return ok(c, updated, "User role updated");
};

export const getAdminTransactions = async (c: AuthContext) => {
  const query = adminTransactionsQuerySchema.parse(c.req.query());
  const result = await adminService.listTransactions(query);
  return ok(
    c,
    result.items,
    "Admin transactions fetched",
    200,
    result.pagination,
  );
};

export const getAdminAiConfig = async (c: AuthContext) => {
  const config = await adminService.getAiConfig();
  return ok(c, config, "AI config fetched");
};

export const updateAdminAiConfig = async (c: AuthContext) => {
  const body = updateAiConfigSchema.parse(await c.req.json());
  const updated = await adminService.updateAiConfig(body);
  return ok(c, updated, "AI config updated");
};

export const getAdminAiConversations = async (c: AuthContext) => {
  const query = adminPaginationQuerySchema.parse(c.req.query());
  const result = await adminService.listAiConversations(query);
  return ok(
    c,
    result.items,
    "AI conversations fetched",
    200,
    result.pagination,
  );
};

export const getAdminAiGuardrailLogs = async (c: AuthContext) => {
  const query = adminPaginationQuerySchema.parse(c.req.query());
  const result = await adminService.listAiGuardrailLogs(query);
  return ok(
    c,
    result.items,
    "AI guardrail logs fetched",
    200,
    result.pagination,
  );
};

export const getAdminVenues = async (c: AuthContext) => {
  const query = adminVenuesQuerySchema.parse(c.req.query());
  const result = await adminService.listVenues({
    page: query.page,
    per_page: query.per_page,
    search: query.search,
    ...(query.isVerified !== undefined
      ? { isVerified: query.isVerified === "true" }
      : {}),
  });
  return ok(c, result.items, "Admin venues fetched", 200, result.pagination);
};

export const updateAdminVenue = async (c: AuthContext) => {
  const { id } = idParamSchema.parse(c.req.param());
  const body = updateAdminVenueSchema.parse(await c.req.json());
  const updated = await adminService.updateVenue(id, body);
  return ok(c, updated, "Venue updated");
};

export const deleteAdminVenue = async (c: AuthContext) => {
  const { id } = idParamSchema.parse(c.req.param());
  const deleted = await adminService.deleteVenue(id);
  return ok(c, deleted, "Venue deleted");
};

export const getAdminVendorApplications = async (c: AuthContext) => {
  const query = adminVendorApplicationsQuerySchema.parse(c.req.query());
  const result = await adminService.listVendorApplications(query);
  return ok(
    c,
    result.items,
    "Vendor applications fetched",
    200,
    result.pagination,
  );
};

export const reviewAdminVendorApplication = async (c: AuthContext) => {
  const actor = c.get("user");
  const { id } = idParamSchema.parse(c.req.param());
  const body = reviewVendorApplicationSchema.parse(await c.req.json());
  const updated = await adminService.reviewVendorApplication(
    id,
    actor.id,
    body,
  );
  return ok(c, updated, "Vendor application reviewed");
};
