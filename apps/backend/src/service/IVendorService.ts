import type { AdditionalItem, BookingStatus } from "@aurora/database";
import type {
  CreateAddOnRequest,
  CreateMaintenanceSlotRequest,
  CreateSpaceRequest,
  CreateVenueRequest,
  ETicketDto,
  MaintenanceSlotDto,
  UpdateAddOnRequest,
  UpdateSpaceRequest,
  UpdateVenueRequest,
  VendorDashboardStatsDto,
  VenueDto,
} from "@aurora/types";
import type {
  AuthActor,
  CreatedVendorSpace,
  UpdatedVendorSpace,
  VendorBookingItemDto,
  VendorSpaceRecord,
} from "../types";

/**
 * Contract for vendor business logic (venues, spaces, add-ons, maintenance, bookings, check-in).
 */
export interface IVendorService {
  getDashboard(vendorId: string): Promise<VendorDashboardStatsDto>;
  listVenues(vendorId: string): Promise<VenueDto[]>;
  createVenue(vendorId: string, input: CreateVenueRequest): Promise<VenueDto>;
  updateVenue(
    id: string,
    actor: AuthActor,
    input: UpdateVenueRequest,
  ): Promise<VenueDto>;
  deleteVenue(id: string, actor: AuthActor): Promise<{ deleted: boolean }>;
  listSpaces(vendorId: string): Promise<VendorSpaceRecord[]>;
  createSpace(
    actor: AuthActor,
    input: CreateSpaceRequest,
  ): Promise<CreatedVendorSpace>;
  updateSpace(
    id: string,
    actor: AuthActor,
    input: UpdateSpaceRequest,
  ): Promise<UpdatedVendorSpace>;
  deleteSpace(id: string, actor: AuthActor): Promise<{ id: string }>;
  createAddOn(
    spaceId: string,
    actor: AuthActor,
    input: CreateAddOnRequest,
  ): Promise<AdditionalItem>;
  updateAddOn(
    id: string,
    actor: AuthActor,
    input: UpdateAddOnRequest,
  ): Promise<AdditionalItem>;
  deleteAddOn(id: string, actor: AuthActor): Promise<{ id: string }>;
  listMaintenanceSlots(
    vendorId: string,
    spaceId?: string,
  ): Promise<MaintenanceSlotDto[]>;
  createMaintenanceSlot(
    actor: AuthActor,
    input: CreateMaintenanceSlotRequest,
  ): Promise<MaintenanceSlotDto>;
  deleteMaintenanceSlot(
    id: string,
    actor: AuthActor,
  ): Promise<{ id: string }>;
  listBookings(
    vendorId: string,
    status?: BookingStatus,
  ): Promise<VendorBookingItemDto[]>;
  verifyTicket(bookingCode: string, actor: AuthActor): Promise<ETicketDto>;
}
