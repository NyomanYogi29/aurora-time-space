import type { Role, SpaceStatus } from "@aurora/database";
import type {
  AdminDashboardStatsDto,
  AdminTransactionDto,
  AdminUserDto,
  AdminVendorApplicationDto,
  AdminVenueDto,
  AiConfigDto,
  AiConversationDto,
  AiGuardrailLogDto,
  AiReasoningEffort,
  ModerateSpaceRequest,
  Pagination,
  ReviewVendorApplicationRequest,
  UpdateAdminVenueRequest,
  UpdateAiConfigRequest,
} from "@aurora/types";
import { ApiError } from "../lib/errors";
import {
  invalidateAllVendorCaches,
  invalidatePublicSpacesCache,
  invalidateVendorCache,
} from "../lib/redis";
import type { IAdminRepository } from "../repository/IAdminRepository";
import { adminRepository } from "../repository/admin.repository";
import type {
  AdminListSpacesFilter,
  AdminListTransactionsFilter,
  AdminListUsersFilter,
  AdminListVendorApplicationsFilter,
  AdminListVenuesFilter,
  AdminPaginationFilter,
} from "../types";
import { buildPagination } from "../utils/pagination";

/**
 * Service handling admin analytics, moderation, user management, venues, and AI configuration.
 */
export class AdminService {
  constructor(
    private readonly adminRepo: IAdminRepository = adminRepository,
    private readonly invalidatePublicSpaces: (
      slug?: string,
    ) => Promise<void> = (slug) => invalidatePublicSpacesCache(slug),
    private readonly invalidateVendor: (
      vendorId: string,
    ) => Promise<void> = (vendorId) => invalidateVendorCache(vendorId),
    private readonly invalidateAllVendors: () => Promise<void> = () =>
      invalidateAllVendorCaches(),
  ) {}
  async getDashboardStats(): Promise<AdminDashboardStatsDto> {
    return this.adminRepo.getDashboardStats();
  }

  async listSpaces(filter: AdminListSpacesFilter) {
    const { items, total, page, perPage } =
      await this.adminRepo.findSpaces(filter);

    return {
      items,
      pagination: buildPagination(total, page, perPage),
    };
  }

  async moderateSpace(id: string, input: ModerateSpaceRequest) {
    const existing = await this.adminRepo.findSpaceById(id);
    if (!existing) {
      throw new ApiError(404, "Space not found", "SPACE_NOT_FOUND");
    }

    const moderated = await this.adminRepo.moderateSpace(
      id,
      input.status as Extract<SpaceStatus, "APPROVED" | "REJECTED">,
    );
    await Promise.all([
      this.invalidatePublicSpaces(moderated.slug),
      this.invalidateAllVendors(),
    ]);
    return moderated;
  }

  async listUsers(filter: AdminListUsersFilter): Promise<{
    items: AdminUserDto[];
    pagination: Pagination;
  }> {
    const { items, total, page, perPage } =
      await this.adminRepo.findUsers(filter);

    return {
      items: items.map((u) => ({
        ...u,
        createdAt: u.createdAt.toISOString(),
      })),
      pagination: buildPagination(total, page, perPage),
    };
  }

  async updateUserRole(
    id: string,
    actorUserId: string,
    role: Role,
  ): Promise<AdminUserDto> {
    if (id === actorUserId && role !== "ADMIN") {
      throw new ApiError(
        400,
        "Admin tidak dapat menurunkan role akun sendiri",
        "CANNOT_DEMOTE_SELF",
      );
    }

    const existing = await this.adminRepo.findUserById(id);
    if (!existing) {
      throw new ApiError(404, "User not found", "USER_NOT_FOUND");
    }

    const updated = await this.adminRepo.updateUserRole(id, role);
    return {
      ...updated,
      createdAt: updated.createdAt.toISOString(),
    };
  }

  async listTransactions(filter: AdminListTransactionsFilter): Promise<{
    items: AdminTransactionDto[];
    pagination: Pagination;
  }> {
    const { items, total, page, perPage } =
      await this.adminRepo.findTransactions(filter);

    return {
      items: items.map((b) => ({
        bookingId: b.id,
        bookingCode: b.bookingCode,
        customerName: b.user.name,
        customerEmail: b.user.email,
        spaceName: b.space.name,
        venueName: b.space.venue.name,
        grandTotal: b.grandTotal,
        bookingStatus: b.status,
        paymentStatus: b.payment?.status ?? null,
        paymentType: b.payment?.paymentType ?? null,
        paidAt: b.payment?.paidAt ? b.payment.paidAt.toISOString() : null,
        createdAt: b.createdAt.toISOString(),
      })),
      pagination: buildPagination(total, page, perPage),
    };
  }

  async getAiConfig(): Promise<AiConfigDto> {
    const config = await this.adminRepo.getActiveAiConfig();
    if (!config) {
      throw new ApiError(404, "AI config not found", "AI_CONFIG_NOT_FOUND");
    }

    return {
      ...config,
      reasoningEffort: (config.reasoningEffort as AiReasoningEffort) ?? "low",
      updatedAt: config.updatedAt.toISOString(),
    };
  }

  async updateAiConfig(input: UpdateAiConfigRequest): Promise<AiConfigDto> {
    const updated = await this.adminRepo.upsertAiConfig(input);
    return {
      ...updated,
      reasoningEffort: (updated.reasoningEffort as AiReasoningEffort) ?? "low",
      updatedAt: updated.updatedAt.toISOString(),
    };
  }

  async listAiConversations(filter: AdminPaginationFilter): Promise<{
    items: Array<
      AiConversationDto & {
        user: { id: string; name: string; email: string };
        messageCount: number;
      }
    >;
    pagination: Pagination;
  }> {
    const { items, total, page, perPage } =
      await this.adminRepo.findAiConversations(filter);

    return {
      items: items.map((c) => ({
        id: c.id,
        userId: c.userId,
        channel: c.channel,
        externalChatId: c.externalChatId,
        title: c.title,
        createdAt: c.createdAt.toISOString(),
        updatedAt: c.updatedAt.toISOString(),
        user: c.user,
        messageCount: c._count.messages,
      })),
      pagination: buildPagination(total, page, perPage),
    };
  }

  async listAiGuardrailLogs(filter: AdminPaginationFilter): Promise<{
    items: AiGuardrailLogDto[];
    pagination: Pagination;
  }> {
    const { items, total, page, perPage } =
      await this.adminRepo.findAiGuardrailLogs(filter);

    return {
      items: items.map((log) => ({
        id: log.id,
        userId: log.userId,
        userEmail: log.user?.email ?? null,
        channel: log.channel,
        userMessage: log.userMessage,
        reason: log.reason,
        category: log.category,
        createdAt: log.createdAt.toISOString(),
      })),
      pagination: buildPagination(total, page, perPage),
    };
  }

  async listVenues(filter: AdminListVenuesFilter): Promise<{
    items: AdminVenueDto[];
    pagination: Pagination;
  }> {
    const { items, total, page, perPage } =
      await this.adminRepo.findVenues(filter);

    return {
      items: items.map((v) => ({
        id: v.id,
        vendorId: v.vendorId,
        vendorName: v.vendor.name,
        vendorEmail: v.vendor.email,
        name: v.name,
        city: v.city,
        address: v.address,
        description: v.description,
        isVerified: v.isVerified,
        spacesCount: v._count.spaces,
        createdAt: v.createdAt.toISOString(),
      })),
      pagination: buildPagination(total, page, perPage),
    };
  }

  async updateVenue(
    id: string,
    input: UpdateAdminVenueRequest,
  ): Promise<AdminVenueDto> {
    const existing = await this.adminRepo.findVenueById(id);
    if (!existing) {
      throw new ApiError(404, "Venue not found", "VENUE_NOT_FOUND");
    }

    const updated = await this.adminRepo.updateVenue(id, input);
    await Promise.all([
      this.invalidateVendor(existing.vendorId),
      this.invalidatePublicSpaces(),
    ]);
    return {
      id: updated.id,
      vendorId: updated.vendorId,
      vendorName: updated.vendor.name,
      vendorEmail: updated.vendor.email,
      name: updated.name,
      city: updated.city,
      address: updated.address,
      description: updated.description,
      isVerified: updated.isVerified,
      spacesCount: updated._count.spaces,
      createdAt: updated.createdAt.toISOString(),
    };
  }

  async deleteVenue(id: string): Promise<{ deleted: boolean }> {
    const existing = await this.adminRepo.findVenueById(id);
    if (!existing) {
      throw new ApiError(404, "Venue not found", "VENUE_NOT_FOUND");
    }

    await this.adminRepo.deleteVenue(id);
    await Promise.all([
      this.invalidateVendor(existing.vendorId),
      this.invalidatePublicSpaces(),
    ]);
    return { deleted: true };
  }

  async listVendorApplications(filter: AdminListVendorApplicationsFilter): Promise<{
    items: AdminVendorApplicationDto[];
    pagination: Pagination;
  }> {
    const { items, total, page, perPage } =
      await this.adminRepo.findVendorApplications(filter);

    return {
      items: items.map((app) => ({
        id: app.id,
        userId: app.userId,
        userName: app.user.name,
        userEmail: app.user.email,
        userRole: app.user.role,
        businessName: app.businessName,
        venueName: app.venueName,
        ownershipType: app.ownershipType,
        city: app.city,
        address: app.address,
        googleMapsUrl: app.googleMapsUrl,
        phoneNumber: app.phoneNumber,
        description: app.description,
        proposalPdfUrl: app.proposalPdfUrl,
        ownershipProofUrl: app.ownershipProofUrl,
        agreedToTerms: app.agreedToTerms,
        status: app.status,
        rejectionReason: app.rejectionReason,
        reviewedAt: app.reviewedAt ? app.reviewedAt.toISOString() : null,
        createdAt: app.createdAt.toISOString(),
      })),
      pagination: buildPagination(total, page, perPage),
    };
  }

  async reviewVendorApplication(
    id: string,
    adminId: string,
    input: ReviewVendorApplicationRequest,
  ): Promise<AdminVendorApplicationDto> {
    const existing = await this.adminRepo.findVendorApplicationById(id);
    if (!existing) {
      throw new ApiError(
        404,
        "Pengajuan vendor tidak ditemukan",
        "VENDOR_APPLICATION_NOT_FOUND",
      );
    }

    if (existing.status !== "PENDING") {
      throw new ApiError(
        400,
        "Pengajuan vendor sudah diproses sebelumnya",
        "VENDOR_APPLICATION_ALREADY_REVIEWED",
      );
    }

    const updated = await this.adminRepo.reviewVendorApplication({
      id,
      adminId,
      status: input.status,
      rejectionReason: input.rejectionReason,
    });

    return {
      id: updated.id,
      userId: updated.userId,
      userName: updated.user.name,
      userEmail: updated.user.email,
      userRole: updated.user.role,
      businessName: updated.businessName,
      venueName: updated.venueName,
      ownershipType: updated.ownershipType,
      city: updated.city,
      address: updated.address,
      googleMapsUrl: updated.googleMapsUrl,
      phoneNumber: updated.phoneNumber,
      description: updated.description,
      proposalPdfUrl: updated.proposalPdfUrl,
      ownershipProofUrl: updated.ownershipProofUrl,
      agreedToTerms: updated.agreedToTerms,
      status: updated.status,
      rejectionReason: updated.rejectionReason,
      reviewedAt: updated.reviewedAt ? updated.reviewedAt.toISOString() : null,
      createdAt: updated.createdAt.toISOString(),
    };
  }
}

export const adminService = new AdminService();
