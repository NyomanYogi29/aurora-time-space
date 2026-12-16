import { midtransWebhookSchema } from "@aurora/types";
import { Hono } from "hono";
import { container } from "../container";
import type { IPaymentHandler } from "../handler/IPaymentHandler";
import type { IWhatsAppHandler } from "../handler/IWhatsAppHandler";
import { validate } from "../middleware/validateMiddleware";

export function createWebhookRoute(
  paymentHandler: IPaymentHandler = container.handlers.payment,
  whatsappHandler: IWhatsAppHandler = container.handlers.whatsapp,
) {
  return new Hono()
    .post(
      "/midtrans",
      validate("json", midtransWebhookSchema),
      paymentHandler.handleMidtransWebhook,
    )
    .get("/whatsapp", whatsappHandler.verifyWhatsAppWebhookChallenge)
    .post("/whatsapp", whatsappHandler.handleWhatsAppWebhook);
}

export const webhookRoute = createWebhookRoute();
