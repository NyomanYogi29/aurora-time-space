import type {
  BookingStatus,
  PaymentStatus,
  SpaceStatus,
  UserRole,
} from "./common";

export interface AdminDashboardStatsDto {
  totalUsers: number;
  totalVendors: number;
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
