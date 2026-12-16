import {
  bookingIdParamSchema,
  createBookingSchema,
  myBookingsQuerySchema,
} from "@aurora/types";
import { Hono } from "hono";
import { container } from "../container";
import type { IBookingHandler } from "../handler/IBookingHandler";
import type { AuthVariables } from "../middleware/authMiddleware";
import { validate } from "../middleware/validateMiddleware";

export function createBookingRoute(
  handler: IBookingHandler = container.handlers.booking,
) {
  return new Hono<{ Variables: AuthVariables }>()
    .post("/", validate("json", createBookingSchema), handler.createBooking)
    .get("/me", validate("query", myBookingsQuerySchema), handler.getMyBookings)
    .get(
      "/:id",
      validate("param", bookingIdParamSchema),
      handler.getBookingDetail,
    )
    .patch(
      "/:id/cancel",
      validate("param", bookingIdParamSchema),
      handler.cancelBooking,
    );
}

export const bookingRoute = createBookingRoute();
