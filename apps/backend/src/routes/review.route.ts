import { createReviewSchema } from "@aurora/types";
import { Hono } from "hono";
import { container } from "../container";
import type { IBookingHandler } from "../handler/IBookingHandler";
import type { AuthVariables } from "../middleware/authMiddleware";
import { validate } from "../middleware/validateMiddleware";

export function createReviewRoute(
  handler: IBookingHandler = container.handlers.booking,
) {
  return new Hono<{ Variables: AuthVariables }>().post(
    "/",
    validate("json", createReviewSchema),
    handler.createReview,
  );
}

export const reviewRoute = createReviewRoute();
