import {
  bookingIdParamSchema,
  createBookingSchema,
  myBookingsQuerySchema,
} from "@aurora/types";
import { Hono } from "hono";
import {
  cancelBooking,
  createBooking,
  getBookingDetail,
  getMyBookings,
} from "../handler/booking.handler";
import type { AuthVariables } from "../middleware/authMiddleware";
import { validate } from "../middleware/validateMiddleware";

export const bookingRoute = new Hono<{ Variables: AuthVariables }>()
  .post("/", validate("json", createBookingSchema), createBooking)
  .get("/me", validate("query", myBookingsQuerySchema), getMyBookings)
  .get("/:id", validate("param", bookingIdParamSchema), getBookingDetail)
  .patch(
    "/:id/cancel",
    validate("param", bookingIdParamSchema),
    cancelBooking,
  );
