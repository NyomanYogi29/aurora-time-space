import type { Role } from "@aurora/database";
import type {
  ModerateSpaceRequest,
  ReviewVendorApplicationRequest,
  UpdateAdminVenueRequest,
  UpdateAiConfigRequest,
} from "@aurora/types";
import { ok } from "../lib/response";
import type { AuthContext } from "../middleware/authMiddleware";
import { getValidated } from "../middleware/validateMiddleware";
import type { IAdminService } from "../service/IAdminService";
import { adminService } from "../service/admin.service";
import type {
  AdminListSpacesFilter,
  AdminListTransactionsFilter,
  AdminListUsersFilter,
  AdminListVendorApplicationsFilter,
  AdminPaginationFilter,
} from "../types";
import type { IAdminHandler } from "./IAdminHandler";

/**
 * HTTP handler for admin moderation, user/venue management, and AI config routes.
 */
export class AdminHandler implements IAdminHandler {
  constructor(private readonly service: IAdminService = adminService) {}

  getAdminDashboard = async (c: AuthContext): Promise<Response> => {
    const stats = await this.service.getDashboardStats();
    return ok(c, stats, "Admin dashboard stats fetched");
  };

  getAdminSpaces = async (c: AuthContext): Promise<Response> => {
    const query = getValidated<AdminListSpacesFilter>(c, "query");
    const result = await this.service.listSpaces(query);
    return ok(
      c,
      result.items,
      "Admin spaces fetched",
      200,
      result.pagination,
    );
  };

  moderateAdminSpace = async (c: AuthContext): Promise<Response> => {
    const { id } = getValidated<{ id: string }>(c, "param");
    const body = getValidated<ModerateSpaceRequest>(c, "json");
    const updated = await this.service.moderateSpace(id, body);
    return ok(c, updated, "Space moderation updated");
  };

  getAdminUsers = async (c: AuthContext): Promise<Response> => {
    const query = getValidated<AdminListUsersFilter>(c, "query");
    const result = await this.service.listUsers(query);
    return ok(c, result.items, "Admin users fetched", 200, result.pagination);
  };

  updateAdminUserRole = async (c: AuthContext): Promise<Response> => {
    const actor = c.get("user");
    const { id } = getValidated<{ id: string }>(c, "param");
    const { role } = getValidated<{ role: Role }>(c, "json");
    const updated = await this.service.updateUserRole(id, actor.id, role);
    return ok(c, updated, "User role updated");
  };

  getAdminTransactions = async (c: AuthContext): Promise<Response> => {
    const query = getValidated<AdminListTransactionsFilter>(c, "query");
    const result = await this.service.listTransactions(query);
    return ok(
      c,
      result.items,
      "Admin transactions fetched",
      200,
      result.pagination,
    );
  };

  getAdminAiConfig = async (c: AuthContext): Promise<Response> => {
    const config = await this.service.getAiConfig();
    return ok(c, config, "AI config fetched");
  };

  updateAdminAiConfig = async (c: AuthContext): Promise<Response> => {
    const body = getValidated<UpdateAiConfigRequest>(c, "json");
    const updated = await this.service.updateAiConfig(body);
    return ok(c, updated, "AI config updated");
  };

  getAdminAiConversations = async (c: AuthContext): Promise<Response> => {
    const query = getValidated<AdminPaginationFilter>(c, "query");
    const result = await this.service.listAiConversations(query);
    return ok(
      c,
      result.items,
      "AI conversations fetched",
      200,
      result.pagination,
    );
  };

  getAdminAiGuardrailLogs = async (c: AuthContext): Promise<Response> => {
    const query = getValidated<AdminPaginationFilter>(c, "query");
    const result = await this.service.listAiGuardrailLogs(query);
    return ok(
      c,
      result.items,
      "AI guardrail logs fetched",
      200,
      result.pagination,
    );
  };

  getAdminVenues = async (c: AuthContext): Promise<Response> => {
    const query = getValidated<
      AdminPaginationFilter & { search?: string; isVerified?: string }
    >(c, "query");
    const result = await this.service.listVenues({
      page: query.page,
      per_page: query.per_page,
      search: query.search,
      ...(query.isVerified !== undefined
        ? { isVerified: query.isVerified === "true" }
        : {}),
    });
    return ok(c, result.items, "Admin venues fetched", 200, result.pagination);
  };

  updateAdminVenue = async (c: AuthContext): Promise<Response> => {
    const { id } = getValidated<{ id: string }>(c, "param");
    const body = getValidated<UpdateAdminVenueRequest>(c, "json");
    const updated = await this.service.updateVenue(id, body);
    return ok(c, updated, "Venue updated");
  };

  deleteAdminVenue = async (c: AuthContext): Promise<Response> => {
    const { id } = getValidated<{ id: string }>(c, "param");
    const deleted = await this.service.deleteVenue(id);
    return ok(c, deleted, "Venue deleted");
  };

  getAdminVendorApplications = async (c: AuthContext): Promise<Response> => {
    const query = getValidated<AdminListVendorApplicationsFilter>(c, "query");
    const result = await this.service.listVendorApplications(query);
    return ok(
      c,
      result.items,
      "Vendor applications fetched",
      200,
      result.pagination,
    );
  };

  reviewAdminVendorApplication = async (c: AuthContext): Promise<Response> => {
    const actor = c.get("user");
    const { id } = getValidated<{ id: string }>(c, "param");
    const body = getValidated<ReviewVendorApplicationRequest>(c, "json");
    const updated = await this.service.reviewVendorApplication(
      id,
      actor.id,
      body,
    );
    return ok(c, updated, "Vendor application reviewed");
  };
}

export const adminHandler: IAdminHandler = new AdminHandler();

export const {
  getAdminDashboard,
  getAdminSpaces,
  moderateAdminSpace,
  getAdminUsers,
  updateAdminUserRole,
  getAdminTransactions,
  getAdminAiConfig,
  updateAdminAiConfig,
  getAdminAiConversations,
  getAdminAiGuardrailLogs,
  getAdminVenues,
  updateAdminVenue,
  deleteAdminVenue,
  getAdminVendorApplications,
  reviewAdminVendorApplication,
} = adminHandler;
