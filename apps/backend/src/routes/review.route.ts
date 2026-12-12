import { Hono } from "hono";
import { createReview, createReviewSchema } from "../handler/booking.handler";
import type { AuthVariables } from "../middleware/authMiddleware";
import { validate } from "../middleware/validateMiddleware";

export const reviewRoute = new Hono<{ Variables: AuthVariables }>().post(
  "/",
  validate("json", createReviewSchema),
  createReview,
);
