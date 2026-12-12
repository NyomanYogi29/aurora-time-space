import type {
  BookingStatus,
  PaymentStatus,
  Role,
  SpaceStatus,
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
