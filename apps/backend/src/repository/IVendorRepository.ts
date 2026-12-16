import type {
  AdditionalItem,
  BookingStatus,
  MaintenanceSlot,
  Space,
  Venue,
} from "@aurora/database";
import type { VendorDashboardStatsDto } from "@aurora/types";
import type {
  ConfirmedBookingSlotTime,
  CreateAddOnData,
  CreateMaintenanceSlotData,
  CreateSpaceData,
  CreatedVendorSpace,
  CreateVenueData,
  UpdateAddOnData,
  UpdatedVendorSpace,
  UpdateSpaceData,
  UpdateVenueData,
  VendorAddOnWithVendor,
  VendorBookingRecord,
  VendorBookingWithCodeRecord,
  VendorMaintenanceSlotRecord,
  VendorMaintenanceSlotWithVendor,
  VendorSpaceRecord,
  VendorSpaceWithVendor,
} from "../types";

/**
 * Contract for accessing and mutating vendor-owned resources in the database.
 */
export interface IVendorRepository {
  getDashboardAggregates(vendorId: string): Promise<VendorDashboardStatsDto>;
  findVenuesByVendor(vendorId: string): Promise<Venue[]>;
  findVenueById(id: string): Promise<Venue | null>;
  createVenue(data: CreateVenueData): Promise<Venue>;
  updateVenue(id: string, data: UpdateVenueData): Promise<Venue>;
  deleteVenue(id: string): Promise<Venue>;
  findSpacesByVendor(vendorId: string): Promise<VendorSpaceRecord[]>;
  findSpaceByIdWithVendor(id: string): Promise<VendorSpaceWithVendor | null>;
  findSpaceBySlug(slug: string): Promise<{ id: string } | null>;
  createSpace(data: CreateSpaceData): Promise<CreatedVendorSpace>;
  updateSpace(id: string, data: UpdateSpaceData): Promise<UpdatedVendorSpace>;
  deleteSpace(id: string): Promise<Space>;
  createAddOn(spaceId: string, data: CreateAddOnData): Promise<AdditionalItem>;
  findAddOnByIdWithVendor(id: string): Promise<VendorAddOnWithVendor | null>;
  updateAddOn(id: string, data: UpdateAddOnData): Promise<AdditionalItem>;
  deleteAddOn(id: string): Promise<AdditionalItem>;
  findMaintenanceSlotsByVendor(
    vendorId: string,
    spaceId?: string,
  ): Promise<VendorMaintenanceSlotRecord[]>;
  findConfirmedBookingSlotsForDate(
    spaceId: string,
    date: Date,
  ): Promise<ConfirmedBookingSlotTime[]>;
  createMaintenanceSlot(
    data: CreateMaintenanceSlotData,
  ): Promise<VendorMaintenanceSlotRecord>;
  findMaintenanceSlotByIdWithVendor(
    id: string,
  ): Promise<VendorMaintenanceSlotWithVendor | null>;
  deleteMaintenanceSlot(id: string): Promise<MaintenanceSlot>;
  findVendorBookings(
    vendorId: string,
    status?: BookingStatus,
  ): Promise<VendorBookingRecord[]>;
  findBookingByCodeWithVendor(
    bookingCode: string,
  ): Promise<VendorBookingWithCodeRecord | null>;
  markBookingCompleted(id: string): Promise<{ status: BookingStatus }>;
}
