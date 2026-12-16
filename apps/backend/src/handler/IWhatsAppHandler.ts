import type { Context } from "hono";
import type { AuthContext } from "../middleware/authMiddleware";

/**
 * HTTP handler contract for WhatsApp webhook and account linking endpoints.
 */
export interface IWhatsAppHandler {
  handleWhatsAppWebhook(c: Context): Promise<Response>;
  verifyWhatsAppWebhookChallenge(c: Context): Response;
  getWhatsAppTokenInfo(c: Context): Promise<Response>;
  linkWhatsAppAccount(c: AuthContext): Promise<Response>;
}
