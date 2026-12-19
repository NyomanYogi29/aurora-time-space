import type { MidtransWebhookPayload } from "@aurora/types";
import type { Context } from "hono";
import { ok } from "../lib/response";
import type { AuthContext } from "../middleware/authMiddleware";
import { getValidated } from "../middleware/validateMiddleware";
import type { IPaymentService } from "../service/IPaymentService";
import { paymentService } from "../service/payment.service";
import { toActor } from "../utils/auth";
import type { IPaymentHandler } from "./IPaymentHandler";

/**
 * HTTP handler for Midtrans webhook and payment status routes.
 */
export class PaymentHandler implements IPaymentHandler {
  constructor(private readonly service: IPaymentService = paymentService) {}

  handleMidtransWebhook = async (c: Context): Promise<Response> => {
    const payload = getValidated<MidtransWebhookPayload>(c, "json");
    const result = await this.service.handleMidtransWebhook(payload);
    return ok(c, result, "Webhook processed");
  };

  getPaymentStatus = async (c: AuthContext): Promise<Response> => {
    const { bookingCode } = getValidated<{ bookingCode: string }>(c, "param");
    const status = await this.service.getPaymentStatus(bookingCode, toActor(c));
    return ok(c, status, "Payment status fetched");
  };

  syncPaymentStatus = async (c: AuthContext): Promise<Response> => {
    const { bookingCode } = getValidated<{ bookingCode: string }>(c, "param");
    const status = await this.service.syncPaymentStatus(
      bookingCode,
      toActor(c),
    );
    return ok(c, status, "Payment status synced");
  };
}

export const paymentHandler: IPaymentHandler = new PaymentHandler();

export const {
  handleMidtransWebhook,
  getPaymentStatus,
  syncPaymentStatus,
} = paymentHandler;
