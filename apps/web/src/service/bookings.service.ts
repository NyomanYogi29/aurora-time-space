import type {
  BookingDetailDto,
  BookingDto,
  BookingStatus,
  CreateBookingRequest,
  CreateReviewRequest,
  Pagination,
  ReviewDto,
} from "@aurora/types";
import { api } from "@/lib/axios";

export interface MyBookingsQuery {
  status?: BookingStatus;
  page?: number;
  per_page?: number;
}

export const bookingsService = {
  async createBooking(payload: CreateBookingRequest): Promise<BookingDetailDto> {
    const res = await api.post<BookingDetailDto>("/api/bookings", payload);
    return res.data;
  },

  async getMyBookings(query?: MyBookingsQuery): Promise<{
    items: BookingDto[];
    pagination?: Pagination;
  }> {
    const res = await api.get<BookingDto[]>("/api/bookings/me", {
      params: query,
    });
    return {
      items: res.data,
      pagination: res.meta.pagination,
    };
  },

  async getBookingDetail(id: string): Promise<BookingDetailDto> {
    const res = await api.get<BookingDetailDto>(
      `/api/bookings/${encodeURIComponent(id)}`,
    );
    return res.data;
  },

  async cancelBooking(id: string): Promise<BookingDetailDto> {
    const res = await api.patch<BookingDetailDto>(
      `/api/bookings/${encodeURIComponent(id)}/cancel`,
    );
    return res.data;
  },

  async createReview(payload: CreateReviewRequest): Promise<ReviewDto> {
    const res = await api.post<ReviewDto>("/api/reviews", payload);
    return res.data;
  },
};
