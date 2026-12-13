import type { Role, SpaceStatus } from "@aurora/database";
import type {
  AdminDashboardStatsDto,
  AdminTransactionDto,
  AdminUserDto,
  AiConfigDto,
  AiConversationDto,
  AiGuardrailLogDto,
  AiReasoningEffort,
  ModerateSpaceRequest,
  Pagination,
  UpdateAiConfigRequest,
} from "@aurora/types";
import { ApiError } from "../lib/errors";
import { adminRepository } from "../repository/admin.repository";
import type {
  AdminListSpacesFilter,
  AdminListTransactionsFilter,
  AdminListUsersFilter,
  AdminPaginationFilter,
} from "../types";

function buildPagination(
  total: number,
  page: number,
  perPage: number,
): Pagination {
  return {
    total,
    per_page: perPage,
    current_page: page,
    total_pages: Math.max(1, Math.ceil(total / perPage)),
  };
}

export const adminService = {
  async getDashboardStats(): Promise<AdminDashboardStatsDto> {
    return adminRepository.getDashboardStats();
  },

  async listSpaces(filter: AdminListSpacesFilter) {
    const { items, total, page, perPage } =
      await adminRepository.findSpaces(filter);

    return {
      items,
      pagination: buildPagination(total, page, perPage),
    };
  },

  async moderateSpace(id: string, input: ModerateSpaceRequest) {
    const existing = await adminRepository.findSpaceById(id);
    if (!existing) {
      throw new ApiError(404, "Space not found", "SPACE_NOT_FOUND");
    }

    return adminRepository.moderateSpace(
      id,
      input.status as Extract<SpaceStatus, "APPROVED" | "REJECTED">,
    );
  },

  async listUsers(filter: AdminListUsersFilter): Promise<{
    items: AdminUserDto[];
    pagination: Pagination;
  }> {
    const { items, total, page, perPage } =
      await adminRepository.findUsers(filter);

    return {
      items: items.map((u) => ({
        ...u,
        createdAt: u.createdAt.toISOString(),
      })),
      pagination: buildPagination(total, page, perPage),
    };
  },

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

    const existing = await adminRepository.findUserById(id);
    if (!existing) {
      throw new ApiError(404, "User not found", "USER_NOT_FOUND");
    }

    const updated = await adminRepository.updateUserRole(id, role);
    return {
      ...updated,
      createdAt: updated.createdAt.toISOString(),
    };
  },

  async listTransactions(filter: AdminListTransactionsFilter): Promise<{
    items: AdminTransactionDto[];
    pagination: Pagination;
  }> {
    const { items, total, page, perPage } =
      await adminRepository.findTransactions(filter);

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
  },

  async getAiConfig(): Promise<AiConfigDto> {
    const config = await adminRepository.getActiveAiConfig();
    if (!config) {
      throw new ApiError(404, "AI config not found", "AI_CONFIG_NOT_FOUND");
    }

    return {
      ...config,
      reasoningEffort: (config.reasoningEffort as AiReasoningEffort) ?? "low",
      updatedAt: config.updatedAt.toISOString(),
    };
  },

  async updateAiConfig(input: UpdateAiConfigRequest): Promise<AiConfigDto> {
    const updated = await adminRepository.upsertAiConfig(input);
    return {
      ...updated,
      reasoningEffort: (updated.reasoningEffort as AiReasoningEffort) ?? "low",
      updatedAt: updated.updatedAt.toISOString(),
    };
  },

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
      await adminRepository.findAiConversations(filter);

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
  },

  async listAiGuardrailLogs(filter: AdminPaginationFilter): Promise<{
    items: AiGuardrailLogDto[];
    pagination: Pagination;
  }> {
    const { items, total, page, perPage } =
      await adminRepository.findAiGuardrailLogs(filter);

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
  },
};
