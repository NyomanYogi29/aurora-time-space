import type {
  BookingStatus,
  PaymentStatus,
  Role,
  SpaceStatus,
  VendorApplicationStatus,
} from "@aurora/database";

export interface AdminPaginationFilter {
  page?: number;
  per_page?: number;
}

export interface AdminListSpacesFilter extends AdminPaginationFilter {
  status?: SpaceStatus;
  search?: string;
}

export interface AdminListUsersFilter extends AdminPaginationFilter {
  role?: Role;
  search?: string;
}

export interface AdminListTransactionsFilter extends AdminPaginationFilter {
  bookingStatus?: BookingStatus;
  paymentStatus?: PaymentStatus;
  search?: string;
}

export interface AdminListVenuesFilter extends AdminPaginationFilter {
  isVerified?: boolean;
  search?: string;
}

export interface AdminListVendorApplicationsFilter
  extends AdminPaginationFilter {
  status?: VendorApplicationStatus;
  search?: string;
}
