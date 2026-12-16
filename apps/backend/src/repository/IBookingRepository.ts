import type { BookingStatus, Review } from "@aurora/database";
import type {
  ApprovedSpaceForBookingRecord,
  BookingDetailRecord,
  ConflictingSlotsResult,
  CreateBookingData,
  CreateReviewData,
  DbClient,
} from "../types";

/**
 * Contract for booking and review database operations.
 */
export interface IBookingRepository {
  findApprovedSpaceForBooking(
    spaceId: string,
    db?: DbClient,
  ): Promise<ApprovedSpaceForBookingRecord | null>;
  findConflictingSlots(
    spaceId: string,
    bookingDate: Date,
    db?: DbClient,
  ): Promise<ConflictingSlotsResult>;
  createBooking(
    data: CreateBookingData,
    db?: DbClient,
  ): Promise<BookingDetailRecord>;
  findUserBookings(
    userId: string,
    status?: BookingStatus,
  ): Promise<BookingDetailRecord[]>;
  findBookingById(
    bookingId: string,
    db?: DbClient,
  ): Promise<BookingDetailRecord | null>;
  cancelBooking(bookingId: string): Promise<BookingDetailRecord>;
  createReviewAndRecalculateSpace(data: CreateReviewData): Promise<Review>;
}
