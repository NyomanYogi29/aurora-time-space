import {
  bookingIdParamSchema,
  createBookingSchema,
  createReviewSchema,
  myBookingsQuerySchema,
} from "@aurora/types";
import { ok } from "../lib/response";
import type { AuthContext } from "../middleware/authMiddleware";
import { bookingService } from "../service/booking.service";

export const createBooking = async (c: AuthContext) => {
  const user = c.get("user");
  const body = createBookingSchema.parse(await c.req.json());
  const booking = await bookingService.createBooking(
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

export const getMyBookings = async (c: AuthContext) => {
  const user = c.get("user");
  const { status } = myBookingsQuerySchema.parse(c.req.query());
  const bookings = await bookingService.listMyBookings(user.id, status);
  return ok(c, bookings, "Bookings fetched");
};

export const getBookingDetail = async (c: AuthContext) => {
  const user = c.get("user");
  const { id } = bookingIdParamSchema.parse(c.req.param());
  const booking = await bookingService.getMyBookingDetail(id, user.id);
  return ok(c, booking, "Booking detail fetched");
};

export const cancelBooking = async (c: AuthContext) => {
  const user = c.get("user");
  const { id } = bookingIdParamSchema.parse(c.req.param());
  const booking = await bookingService.cancelMyBooking(id, user.id);
  return ok(c, booking, "Booking cancelled");
};

export const createReview = async (c: AuthContext) => {
  const user = c.get("user");
  const body = createReviewSchema.parse(await c.req.json());
  const review = await bookingService.createReview(user.id, body);
  return ok(c, review, "Review submitted", 201);
};
