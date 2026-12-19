import type {
  AdminDashboardStatsDto,
  AdminTransactionDto,
  AdminUserDto,
  AdminVendorApplicationDto,
  AdminVenueDto,
  AiConfigDto,
  AiConversationDto,
  AiGuardrailLogDto,
  BookingStatus,
  ModerateSpaceRequest,
  Pagination,
  PaymentStatus,
  ReviewVendorApplicationRequest,
  SpaceStatus,
  SpaceSummaryDto,
  UpdateAdminVenueRequest,
  UpdateAiConfigRequest,
  UpdateUserRoleRequest,
  UserRole,
  VendorApplicationStatus,
} from "@aurora/types";
import { api } from "@/lib/axios";

export const adminService = {
  async getDashboard(): Promise<AdminDashboardStatsDto> {
    const res = await api.get<AdminDashboardStatsDto>("/api/admin/dashboard");
    return res.data;
  },

  async getSpaces(params?: {
    status?: SpaceStatus;
    search?: string;
    page?: number;
    per_page?: number;
  }): Promise<{ items: SpaceSummaryDto[]; pagination?: Pagination }> {
    const res = await api.get<SpaceSummaryDto[]>("/api/admin/spaces", {
      params,
    });
    return {
      items: res.data,
      pagination: res.meta.pagination,
    };
  },

  async moderateSpace(
    id: string,
    payload: ModerateSpaceRequest,
  ): Promise<SpaceSummaryDto> {
    const res = await api.patch<SpaceSummaryDto>(
      `/api/admin/spaces/${encodeURIComponent(id)}/moderate`,
      payload,
    );
    return res.data;
  },

  async getUsers(params?: {
    role?: UserRole;
    search?: string;
    page?: number;
    per_page?: number;
  }): Promise<{ items: AdminUserDto[]; pagination?: Pagination }> {
    const res = await api.get<AdminUserDto[]>("/api/admin/users", { params });
    return {
      items: res.data,
      pagination: res.meta.pagination,
    };
  },

  async updateUserRole(
    id: string,
    payload: UpdateUserRoleRequest,
  ): Promise<AdminUserDto> {
    const res = await api.patch<AdminUserDto>(
      `/api/admin/users/${encodeURIComponent(id)}/role`,
      payload,
    );
    return res.data;
  },

  async getTransactions(params?: {
    bookingStatus?: BookingStatus;
    paymentStatus?: PaymentStatus;
    search?: string;
    page?: number;
    per_page?: number;
  }): Promise<{ items: AdminTransactionDto[]; pagination?: Pagination }> {
    const res = await api.get<AdminTransactionDto[]>(
      "/api/admin/transactions",
      { params },
    );
    return {
      items: res.data,
      pagination: res.meta.pagination,
    };
  },

  async getAiConfig(): Promise<AiConfigDto> {
    const res = await api.get<AiConfigDto>("/api/admin/ai/config");
    return res.data;
  },

  async updateAiConfig(payload: UpdateAiConfigRequest): Promise<AiConfigDto> {
    const res = await api.put<AiConfigDto>("/api/admin/ai/config", payload);
    return res.data;
  },

  async getAiConversations(params?: {
    page?: number;
    per_page?: number;
  }): Promise<{ items: AiConversationDto[]; pagination?: Pagination }> {
    const res = await api.get<AiConversationDto[]>(
      "/api/admin/ai/conversations",
      { params },
    );
    return {
      items: res.data,
      pagination: res.meta.pagination,
    };
  },

  async getAiGuardrailLogs(params?: {
    page?: number;
    per_page?: number;
  }): Promise<{ items: AiGuardrailLogDto[]; pagination?: Pagination }> {
    const res = await api.get<AiGuardrailLogDto[]>(
      "/api/admin/ai/guardrail-logs",
      { params },
    );
    return {
      items: res.data,
      pagination: res.meta.pagination,
    };
  },

  async getVenues(params?: {
    isVerified?: "true" | "false";
    search?: string;
    page?: number;
    per_page?: number;
  }): Promise<{ items: AdminVenueDto[]; pagination?: Pagination }> {
    const res = await api.get<AdminVenueDto[]>("/api/admin/venues", { params });
    return {
      items: res.data,
      pagination: res.meta.pagination,
    };
  },

  async updateVenue(
    id: string,
    payload: UpdateAdminVenueRequest,
  ): Promise<AdminVenueDto> {
    const res = await api.patch<AdminVenueDto>(
      `/api/admin/venues/${encodeURIComponent(id)}`,
      payload,
    );
    return res.data;
  },

  async deleteVenue(id: string): Promise<{ deleted: boolean }> {
    const res = await api.delete<{ deleted: boolean }>(
      `/api/admin/venues/${encodeURIComponent(id)}`,
    );
    return res.data;
  },

  async getVendorApplications(params?: {
    status?: VendorApplicationStatus;
    search?: string;
    page?: number;
    per_page?: number;
  }): Promise<{ items: AdminVendorApplicationDto[]; pagination?: Pagination }> {
    const res = await api.get<AdminVendorApplicationDto[]>(
      "/api/admin/vendor-applications",
      { params },
    );
    return {
      items: res.data,
      pagination: res.meta.pagination,
    };
  },

  async reviewVendorApplication(
    id: string,
    payload: ReviewVendorApplicationRequest,
  ): Promise<AdminVendorApplicationDto> {
    const res = await api.patch<AdminVendorApplicationDto>(
      `/api/admin/vendor-applications/${encodeURIComponent(id)}/review`,
      payload,
    );
    return res.data;
  },
};
