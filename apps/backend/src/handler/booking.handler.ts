import {
  bookingIdParamSchema,
  createBookingSchema,
  createReviewSchema,
  myBookingsQuerySchema,
} from "@aurora/types";
import { ok } from "../lib/response";
import type { AuthContext } from "../middleware/authMiddleware";
import type { IBookingService } from "../service/IBookingService";
import { bookingService } from "../service/booking.service";
import type { IBookingHandler } from "./IBookingHandler";

/**
 * HTTP handler for customer booking and review routes.
 */
export class BookingHandler implements IBookingHandler {
  constructor(private readonly service: IBookingService = bookingService) {}

  createBooking = async (c: AuthContext): Promise<Response> => {
    const user = c.get("user");
    const body = createBookingSchema.parse(await c.req.json());
    const booking = await this.service.createBooking(
      {
        id: user.id,
        name: user.name,
        email: user.email,
        phoneNumber: user.phoneNumber,
      },
      body,
    );

    return ok(c, booking, "Booking created", 201);
  };

  getMyBookings = async (c: AuthContext): Promise<Response> => {
    const user = c.get("user");
    const { status } = myBookingsQuerySchema.parse(c.req.query());
    const bookings = await this.service.listMyBookings(user.id, status);
    return ok(c, bookings, "Bookings fetched");
  };

  getBookingDetail = async (c: AuthContext): Promise<Response> => {
    const user = c.get("user");
    const { id } = bookingIdParamSchema.parse(c.req.param());
    const booking = await this.service.getMyBookingDetail(id, user.id);
    return ok(c, booking, "Booking detail fetched");
  };

  cancelBooking = async (c: AuthContext): Promise<Response> => {
    const user = c.get("user");
    const { id } = bookingIdParamSchema.parse(c.req.param());
    const booking = await this.service.cancelMyBooking(id, user.id);
    return ok(c, booking, "Booking cancelled");
  };

  createReview = async (c: AuthContext): Promise<Response> => {
    const user = c.get("user");
    const body = createReviewSchema.parse(await c.req.json());
    const review = await this.service.createReview(user.id, body);
    return ok(c, review, "Review submitted", 201);
  };
}

export const bookingHandler: IBookingHandler = new BookingHandler();

export const {
  createBooking,
  getMyBookings,
  getBookingDetail,
  cancelBooking,
  createReview,
} = bookingHandler;
