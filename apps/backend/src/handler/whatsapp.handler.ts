import { env } from "@aurora/env";
import type { Context } from "hono";
import { ApiError } from "../lib/errors";
import { logger } from "../lib/logger";
import { ok } from "../lib/response";
import type { AuthContext } from "../middleware/authMiddleware";
import { getValidated } from "../middleware/validateMiddleware";
import type { IWhatsAppService } from "../service/whatsapp/IWhatsAppService";
import { whatsappService } from "../service/whatsapp";
import type { IWhatsAppHandler } from "./IWhatsAppHandler";

/**
 * HTTP handler for WhatsApp webhook and account linking routes.
 */
export class WhatsAppHandler implements IWhatsAppHandler {
  constructor(private readonly service: IWhatsAppService = whatsappService) {}

  handleWhatsAppWebhook = async (c: Context): Promise<Response> => {
    const contentType = c.req.header("content-type")?.toLowerCase() ?? "";
    let payload: unknown;

    if (
      contentType.includes("application/x-www-form-urlencoded") ||
      contentType.includes("multipart/form-data")
    ) {
      payload = await c.req.parseBody().catch(() => {
        throw new ApiError(400, "Invalid form payload", "INVALID_PAYLOAD");
      });
    } else {
      payload = await c.req.json().catch(async () => {
        const body = await c.req.parseBody().catch(() => null);
        if (body && Object.keys(body).length > 0) {
          return body;
        }
        throw new ApiError(400, "Invalid JSON payload", "INVALID_JSON");
      });
    }

    logger.info(
      {
        provider: env.WHATSAPP_PROVIDER,
        contentType,
        hasBody: Boolean(payload && typeof payload === "object"),
      },
      "WhatsApp webhook incoming request",
    );

    const result = await this.service.handleIncomingWebhook(
      c.req.raw,
      payload,
    );
    logger.info({ result }, "WhatsApp webhook processed");
    return ok(c, result, "WhatsApp webhook processed");
  };

  verifyWhatsAppWebhookChallenge = (c: Context): Response => {
    const mode = c.req.query("hub.mode");
    const token = c.req.query("hub.verify_token");
    const challenge = c.req.query("hub.challenge");

    if (
      mode === "subscribe" &&
      challenge &&
      (!env.WHATSAPP_WEBHOOK_SECRET || token === env.WHATSAPP_WEBHOOK_SECRET)
    ) {
      return c.text(challenge, 200);
    }

    // Providers like Fonnte require the webhook URL to respond 200 to plain GET checks
    if (!mode && env.WHATSAPP_PROVIDER.toLowerCase() !== "meta") {
      return ok(c, { status: "ready" }, "WhatsApp webhook active");
    }

    throw new ApiError(403, "Webhook verification failed", "FORBIDDEN");
  };

  getWhatsAppTokenInfo = async (c: Context): Promise<Response> => {
    const { token } = getValidated<{ token: string }>(c, "param");
    const info = await this.service.getRegistrationTokenInfo(token);
    return ok(c, info, "Token WhatsApp valid");
  };

  linkWhatsAppAccount = async (c: AuthContext): Promise<Response> => {
    const user = c.get("user");
    const { token } = getValidated<{ token: string }>(c, "json");
    const result = await this.service.linkAccount(user.id, token);
    return ok(c, result, "Akun WhatsApp berhasil dihubungkan");
  };
}

export const whatsappHandler: IWhatsAppHandler = new WhatsAppHandler();

export const {
  handleWhatsAppWebhook,
  verifyWhatsAppWebhookChallenge,
  getWhatsAppTokenInfo,
  linkWhatsAppAccount,
} = whatsappHandler;
