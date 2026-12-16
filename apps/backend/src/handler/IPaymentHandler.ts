import type { Context } from "hono";
import type { AuthContext } from "../middleware/authMiddleware";

/**
 * HTTP handler contract for Midtrans webhook and payment status endpoints.
 */
export interface IPaymentHandler {
  handleMidtransWebhook(c: Context): Promise<Response>;
  getPaymentStatus(c: AuthContext): Promise<Response>;
  syncPaymentStatus(c: AuthContext): Promise<Response>;
}
