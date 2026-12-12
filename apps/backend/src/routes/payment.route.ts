import { bookingCodeParamSchema } from "@aurora/types";
import { Hono } from "hono";
import {
  getPaymentStatus,
  syncPaymentStatus,
} from "../handler/payment.handler";
import type { AuthVariables } from "../middleware/authMiddleware";
import { validate } from "../middleware/validateMiddleware";

export const paymentRoute = new Hono<{ Variables: AuthVariables }>()
  .get(
    "/:bookingCode/status",
    validate("param", bookingCodeParamSchema),
    getPaymentStatus,
  )
  .post(
    "/:bookingCode/sync",
    validate("param", bookingCodeParamSchema),
    syncPaymentStatus,
  );
