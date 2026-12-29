import { midtransWebhookSchema } from "@aurora/types";
import { Hono } from "hono";
import { container } from "../container";
import type { IPaymentHandler } from "../handler/IPaymentHandler";
import { validate } from "../middleware/validateMiddleware";

export function createWebhookRoute(
  paymentHandler: IPaymentHandler = container.handlers.payment,
) {
  return new Hono().post(
    "/midtrans",
    validate("json", midtransWebhookSchema),
    paymentHandler.handleMidtransWebhook,
  );
}

export const webhookRoute = createWebhookRoute();
