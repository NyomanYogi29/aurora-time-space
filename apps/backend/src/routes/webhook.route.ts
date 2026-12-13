import { midtransWebhookSchema } from "@aurora/types";
import { Hono } from "hono";
import { handleMidtransWebhook } from "../handler/payment.handler";
import {
  handleWhatsAppWebhook,
  verifyWhatsAppWebhookChallenge,
} from "../handler/whatsapp.handler";
import { validate } from "../middleware/validateMiddleware";

export const webhookRoute = new Hono()
  .post(
    "/midtrans",
    validate("json", midtransWebhookSchema),
    handleMidtransWebhook,
  )
  .get("/whatsapp", verifyWhatsAppWebhookChallenge)
  .post("/whatsapp", handleWhatsAppWebhook);
