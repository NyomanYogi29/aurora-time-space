import type {
  BookingDetailDto,
  BookingDto,
  BookingStatus,
  CreateAddOnRequest,
  CreateMaintenanceSlotRequest,
  CreateSpaceRequest,
  CreateVenueRequest,
  MaintenanceSlotDto,
  Pagination,
  PresignSpaceImageRequest,
  PresignSpaceImageResponse,
  SpaceAdditionalItemDto,
  SpaceDetailDto,
  SpaceSummaryDto,
  UpdateAddOnRequest,
  UpdateSpaceRequest,
  UpdateVenueRequest,
  VendorDashboardStatsDto,
  VenueDto,
  VerifyTicketRequest,
} from "@aurora/types";
import { api } from "@/lib/axios";

export const vendorService = {
  async getDashboard(): Promise<VendorDashboardStatsDto> {
    const res = await api.get<VendorDashboardStatsDto>("/api/vendor/dashboard");
    return res.data;
  },

  async getVenues(): Promise<VenueDto[]> {
    const res = await api.get<VenueDto[]>("/api/vendor/venues");
    return res.data;
  },

  async createVenue(payload: CreateVenueRequest): Promise<VenueDto> {
    const res = await api.post<VenueDto>("/api/vendor/venues", payload);
    return res.data;
  },

  async updateVenue(id: string, payload: UpdateVenueRequest): Promise<VenueDto> {
    const res = await api.patch<VenueDto>(
      `/api/vendor/venues/${encodeURIComponent(id)}`,
      payload,
    );
    return res.data;
  },

  async deleteVenue(id: string): Promise<{ deleted: boolean }> {
    const res = await api.delete<{ deleted: boolean }>(
      `/api/vendor/venues/${encodeURIComponent(id)}`,
    );
    return res.data;
  },

  async getSpaces(): Promise<SpaceSummaryDto[]> {
    const res = await api.get<SpaceSummaryDto[]>("/api/vendor/spaces");
    return res.data;
  },

  async createSpace(payload: CreateSpaceRequest): Promise<SpaceDetailDto> {
    const res = await api.post<SpaceDetailDto>("/api/vendor/spaces", payload);
    return res.data;
  },

  async updateSpace(
    id: string,
    payload: UpdateSpaceRequest,
  ): Promise<SpaceDetailDto> {
    const res = await api.patch<SpaceDetailDto>(
      `/api/vendor/spaces/${encodeURIComponent(id)}`,
      payload,
    );
    return res.data;
  },

  async deleteSpace(id: string): Promise<{ deleted: boolean }> {
    const res = await api.delete<{ deleted: boolean }>(
      `/api/vendor/spaces/${encodeURIComponent(id)}`,
    );
    return res.data;
  },

  async createAddOn(
    spaceId: string,
    payload: CreateAddOnRequest,
  ): Promise<SpaceAdditionalItemDto> {
    const res = await api.post<SpaceAdditionalItemDto>(
      `/api/vendor/spaces/${encodeURIComponent(spaceId)}/add-ons`,
      payload,
    );
    return res.data;
  },

  async updateAddOn(
    id: string,
    payload: UpdateAddOnRequest,
  ): Promise<SpaceAdditionalItemDto> {
    const res = await api.patch<SpaceAdditionalItemDto>(
      `/api/vendor/add-ons/${encodeURIComponent(id)}`,
      payload,
    );
    return res.data;
  },

  async deleteAddOn(id: string): Promise<{ deleted: boolean }> {
    const res = await api.delete<{ deleted: boolean }>(
      `/api/vendor/add-ons/${encodeURIComponent(id)}`,
    );
    return res.data;
  },

  async getMaintenance(params?: {
    spaceId?: string;
    date?: string;
  }): Promise<MaintenanceSlotDto[]> {
    const res = await api.get<MaintenanceSlotDto[]>("/api/vendor/maintenance", {
      params,
    });
    return res.data;
  },

  async createMaintenance(
    payload: CreateMaintenanceSlotRequest,
  ): Promise<MaintenanceSlotDto> {
    const res = await api.post<MaintenanceSlotDto>(
      "/api/vendor/maintenance",
      payload,
    );
    return res.data;
  },

  async deleteMaintenance(id: string): Promise<{ deleted: boolean }> {
    const res = await api.delete<{ deleted: boolean }>(
      `/api/vendor/maintenance/${encodeURIComponent(id)}`,
    );
    return res.data;
  },

  async getBookings(params?: {
    status?: BookingStatus;
    spaceId?: string;
    page?: number;
    per_page?: number;
  }): Promise<{ items: BookingDto[]; pagination?: Pagination }> {
    const res = await api.get<BookingDto[]>("/api/vendor/bookings", { params });
    return {
      items: res.data,
      pagination: res.meta.pagination,
    };
  },

  async verifyTicket(payload: VerifyTicketRequest): Promise<BookingDetailDto> {
    const res = await api.post<BookingDetailDto>(
      "/api/vendor/bookings/verify-ticket",
      payload,
    );
    return res.data;
  },

  async presignSpaceImage(
    payload: PresignSpaceImageRequest,
  ): Promise<PresignSpaceImageResponse> {
    const res = await api.post<PresignSpaceImageResponse>(
      "/api/vendor/uploads/presign",
      payload,
    );
    return res.data;
  },
};
