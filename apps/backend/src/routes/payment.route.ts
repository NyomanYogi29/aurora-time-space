import { bookingCodeParamSchema } from "@aurora/types";
import { Hono } from "hono";
import { container } from "../container";
import type { IPaymentHandler } from "../handler/IPaymentHandler";
import type { AuthVariables } from "../middleware/authMiddleware";
import { validate } from "../middleware/validateMiddleware";

export function createPaymentRoute(
  handler: IPaymentHandler = container.handlers.payment,
) {
  return new Hono<{ Variables: AuthVariables }>()
    .get(
      "/:bookingCode/status",
      validate("param", bookingCodeParamSchema),
      handler.getPaymentStatus,
    )
    .post(
      "/:bookingCode/sync",
      validate("param", bookingCodeParamSchema),
      handler.syncPaymentStatus,
    );
}

export const paymentRoute = createPaymentRoute();
