import { midtransWebhookSchema } from "@aurora/types";
import { Hono } from "hono";
import { handleMidtransWebhook } from "../handler/payment.handler";
import { validate } from "../middleware/validateMiddleware";

export const webhookRoute = new Hono().post(
  "/midtrans",
  validate("json", midtransWebhookSchema),
  handleMidtransWebhook,
);
