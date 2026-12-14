import type {
  BookingStatus,
  PaymentStatus,
  SpaceStatus,
  UserRole,
  VendorApplicationStatus,
  VendorOwnershipType,
} from "./common";

export interface AdminDashboardStatsDto {
  totalUsers: number;
  totalVendors: number;
  pendingVendorApplications: number;
  pendingSpaces: number;
  approvedSpaces: number;
  totalBookings: number;
  gmv: number;
  totalAiConversations: number;
  totalGuardrailBlocks: number;
}

export interface ModerateSpaceRequest {
  status: Extract<SpaceStatus, "APPROVED" | "REJECTED">;
  reason?: string;
}

export interface UpdateUserRoleRequest {
  role: UserRole;
}

export interface AdminUserDto {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  emailVerified: boolean;
  phoneNumber: string | null;
  whatsappVerified: boolean;
  createdAt: string;
}

export interface AdminTransactionDto {
  bookingId: string;
  bookingCode: string;
  customerName: string;
  customerEmail: string;
  spaceName: string;
  venueName: string;
  grandTotal: number;
  bookingStatus: BookingStatus;
  paymentStatus: PaymentStatus | null;
  paymentType: string | null;
  paidAt: string | null;
  createdAt: string;
}

export interface AdminVenueDto {
  id: string;
  vendorId: string;
  vendorName: string;
  vendorEmail: string;
  name: string;
  city: string;
  address: string;
  description: string | null;
  isVerified: boolean;
  spacesCount: number;
  createdAt: string;
}

export interface UpdateAdminVenueRequest {
  name?: string;
  city?: string;
  address?: string;
  description?: string | null;
  isVerified?: boolean;
}

export interface AdminVendorApplicationDto {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  userRole: UserRole;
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
}

export interface ReviewVendorApplicationRequest {
  status: Extract<VendorApplicationStatus, "APPROVED" | "REJECTED">;
  rejectionReason?: string;
}
