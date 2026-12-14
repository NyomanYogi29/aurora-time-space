import type {
  AddOnPricingUnit,
  SpaceCategory,
  VendorApplicationStatus,
  VendorOwnershipType,
} from "./common";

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

export type AllowedSpaceImageMime = "image/jpeg" | "image/png" | "image/webp";

export interface PresignSpaceImageRequest {
  fileName: string;
  contentType: AllowedSpaceImageMime;
  fileSize: number;
  spaceId?: string;
}

export interface PresignSpaceImageResponse {
  uploadUrl: string;
  publicUrl: string;
  key: string;
  method: string;
  headers: Record<string, string>;
  expiresIn: number;
  maxFileSizeBytes: number;
}

export interface VendorApplicationDto {
  id: string;
  userId: string;
  businessName: string;
  venueName: string;
  ownershipType: VendorOwnershipType;
  city: string;
  address: string;
  googleMapsUrl: string | null;
  phoneNumber: string;
  description: string | null;
  proposalPdfUrl: string | null;
  ownershipProofUrl: string | null;
  agreedToTerms: boolean;
  status: VendorApplicationStatus;
  rejectionReason: string | null;
  reviewedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SubmitVendorApplicationRequest {
  businessName: string;
  venueName: string;
  ownershipType: VendorOwnershipType;
  city: string;
  address: string;
  googleMapsUrl: string;
  phoneNumber: string;
  description?: string;
  proposalPdfUrl: string;
  ownershipProofUrl: string;
  agreedToTerms: boolean;
}

export type AllowedVendorDocumentMime =
  | "application/pdf"
  | "image/jpeg"
  | "image/png"
  | "image/webp";

export type VendorDocumentType = "PROPOSAL_PDF" | "OWNERSHIP_PROOF";

export interface PresignVendorDocumentRequest {
  documentType: VendorDocumentType;
  fileName: string;
  contentType: AllowedVendorDocumentMime;
  fileSize: number;
}
