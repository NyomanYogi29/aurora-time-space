import { env } from "@aurora/env";
import {
  linkWhatsAppAccountSchema,
  whatsappTokenParamSchema,
} from "@aurora/types";
import type { Context } from "hono";
import { ApiError } from "../lib/errors";
import { ok } from "../lib/response";
import type { AuthContext } from "../middleware/authMiddleware";
import { whatsappService } from "../service/whatsapp";

export const handleWhatsAppWebhook = async (c: Context) => {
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

  console.info("[WhatsApp Webhook] Incoming request", {
    provider: env.WHATSAPP_PROVIDER,
    contentType,
    hasBody: Boolean(payload && typeof payload === "object"),
  });

  const result = await whatsappService.handleIncomingWebhook(
    c.req.raw,
    payload,
  );
  console.info("[WhatsApp Webhook] Processed", result);
  return ok(c, result, "WhatsApp webhook processed");
};

export const verifyWhatsAppWebhookChallenge = (c: Context) => {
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

export const getWhatsAppTokenInfo = async (c: Context) => {
  const { token } = whatsappTokenParamSchema.parse(c.req.param());
  const info = await whatsappService.getRegistrationTokenInfo(token);
  return ok(c, info, "Token WhatsApp valid");
};

export const linkWhatsAppAccount = async (c: AuthContext) => {
  const user = c.get("user");
  const { token } = linkWhatsAppAccountSchema.parse(await c.req.json());
  const result = await whatsappService.linkAccount(user.id, token);
  return ok(c, result, "Akun WhatsApp berhasil dihubungkan");
};
