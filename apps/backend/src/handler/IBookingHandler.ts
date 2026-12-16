import type { AuthContext } from "../middleware/authMiddleware";

/**
 * HTTP handler contract for customer booking and review endpoints.
 */
export interface IBookingHandler {
  createBooking(c: AuthContext): Promise<Response>;
  getMyBookings(c: AuthContext): Promise<Response>;
  getBookingDetail(c: AuthContext): Promise<Response>;
  cancelBooking(c: AuthContext): Promise<Response>;
  createReview(c: AuthContext): Promise<Response>;
}
