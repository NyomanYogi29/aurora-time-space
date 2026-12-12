import { bookingCodeParamSchema, midtransWebhookSchema } from "@aurora/types";
import type { Context } from "hono";
import { ok } from "../lib/response";
import type { AuthContext } from "../middleware/authMiddleware";
import { paymentService } from "../service/payment.service";

export const handleMidtransWebhook = async (c: Context) => {
  const payload = midtransWebhookSchema.parse(await c.req.json());
  const result = await paymentService.handleMidtransWebhook(payload);
  return ok(c, result, "Webhook processed");
};

export const getPaymentStatus = async (c: AuthContext) => {
  const user = c.get("user");
  const { bookingCode } = bookingCodeParamSchema.parse(c.req.param());
  const status = await paymentService.getPaymentStatus(bookingCode, {
    id: user.id,
    role: String(user.role ?? "USER"),
  });
  return ok(c, status, "Payment status fetched");
};

export const syncPaymentStatus = async (c: AuthContext) => {
  const user = c.get("user");
  const { bookingCode } = bookingCodeParamSchema.parse(c.req.param());
  const status = await paymentService.syncPaymentStatus(bookingCode, {
    id: user.id,
    role: String(user.role ?? "USER"),
  });
  return ok(c, status, "Payment status synced");
};
