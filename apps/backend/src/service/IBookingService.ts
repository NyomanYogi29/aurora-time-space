import type { BookingStatus } from "@aurora/database";
import type {
  BookingDetailDto,
  BookingDto,
  CreateBookingRequest,
  CreateReviewRequest,
  ReviewDto,
} from "@aurora/types";
import type { BookingCustomer } from "../types";

/**
 * Contract for booking creation, listing, cancellation, and review submission.
 */
export interface IBookingService {
  createBooking(
    user: BookingCustomer,
    input: CreateBookingRequest,
  ): Promise<BookingDetailDto>;
  listMyBookings(
    userId: string,
    status?: BookingStatus,
  ): Promise<BookingDto[]>;
  getMyBookingDetail(
    bookingId: string,
    userId: string,
  ): Promise<BookingDetailDto>;
  cancelMyBooking(
    bookingId: string,
    userId: string,
  ): Promise<BookingDetailDto>;
  createReview(
    userId: string,
    input: CreateReviewRequest,
  ): Promise<ReviewDto>;
}
