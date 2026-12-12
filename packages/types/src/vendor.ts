import type { AddOnPricingUnit, SpaceCategory } from "./common";

export interface CreateVenueRequest {
  name: string;
  city: string;
  address: string;
  description?: string;
}

export type UpdateVenueRequest = Partial<CreateVenueRequest>;

export interface VenueDto {
  id: string;
  vendorId: string;
  name: string;
  city: string;
  address: string;
  description: string | null;
  isVerified: boolean;
  createdAt: string;
}

export interface VendorFacilityInput {
  name: string;
  icon?: string;
  notes?: string;
}

export interface CreateSpaceRequest {
  venueId: string;
  name: string;
  description: string;
  category: SpaceCategory;
  pricePerHour: number;
  capacity: number;
  primaryImage: string;
  images?: string[];
  openTime?: string;
  closeTime?: string;
  facilities?: VendorFacilityInput[];
}

export type UpdateSpaceRequest = Partial<Omit<CreateSpaceRequest, "venueId">>;

export interface CreateAddOnRequest {
  name: string;
  description?: string;
  price: number;
  pricingUnit: AddOnPricingUnit;
  maxQty?: number;
  isActive?: boolean;
}

export type UpdateAddOnRequest = Partial<CreateAddOnRequest>;

export interface CreateMaintenanceSlotRequest {
  spaceId: string;
  date: string;
  startTime: string;
  endTime: string;
  reason?: string;
}

export interface MaintenanceSlotDto {
  id: string;
  spaceId: string;
  spaceName?: string;
  date: string;
  startTime: string;
  endTime: string;
  reason: string | null;
  createdAt: string;
}

export interface VerifyTicketRequest {
  bookingCode: string;
}

export interface VendorDashboardStatsDto {
  totalVenues: number;
  totalSpaces: number;
  approvedSpaces: number;
  pendingSpaces: number;
  activeBookings: number;
  confirmedRevenue: number;
  avgRating: number;
}
