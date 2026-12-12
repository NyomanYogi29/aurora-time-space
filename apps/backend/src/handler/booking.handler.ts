import type { Context } from "hono";
import { z } from "zod";
import { ok } from "../lib/response";
import type { AuthVariables } from "../middleware/authMiddleware";
import { bookingService } from "../service/booking.service";

type AuthContext = Context<{ Variables: AuthVariables }>;

export const createBookingSchema = z.object({
  spaceId: z.string().trim().min(1, "spaceId wajib diisi"),
  bookingDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal harus YYYY-MM-DD"),
  slots: z
    .array(
      z.object({
        startTime: z.string().regex(/^\d{2}:\d{2}$/, "Format jam HH:MM"),
        endTime: z.string().regex(/^\d{2}:\d{2}$/, "Format jam HH:MM"),
      }),
    )
    .min(1, "Minimal pilih 1 slot waktu"),
  additionalItems: z
    .array(
      z.object({
        additionalItemId: z.string().trim().min(1),
        quantity: z.number().int().min(1),
      }),
    )
    .optional(),
  notes: z.string().trim().max(500).optional(),
});

export const myBookingsQuerySchema = z.object({
  status: z
    .enum([
      "LOCKED",
      "PENDING_PAYMENT",
      "CONFIRMED",
      "COMPLETED",
      "CANCELLED",
      "EXPIRED",
    ])
    .optional(),
});

export const bookingIdParamSchema = z.object({
  id: z.string().trim().min(1, "Booking ID wajib diisi"),
});

export const createReviewSchema = z.object({
  bookingId: z.string().trim().min(1, "bookingId wajib diisi"),
  rating: z.number().int().min(1, "Rating minimal 1").max(5, "Rating maksimal 5"),
  comment: z.string().trim().max(1000).optional(),
});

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
