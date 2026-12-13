import { env } from "@aurora/env";
import type { WhatsAppIncomingMessage } from "@aurora/types";
import {
  asBoolean,
  asRecord,
  asString,
  verifyWebhookSecret,
  type WhatsAppProvider,
  type WhatsAppSendResult,
} from "./whatsapp.provider";

export class WahaWhatsAppProvider implements WhatsAppProvider {
  readonly name = "waha";

  async sendText(phone: string, message: string): Promise<WhatsAppSendResult> {
    const endpoint = env.WHATSAPP_API_URL;
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (env.WHATSAPP_API_TOKEN) {
      headers["X-Api-Key"] = env.WHATSAPP_API_TOKEN;
    }

    const chatId = phone.includes("@") ? phone : `${phone}@c.us`;
    const response = await fetch(endpoint, {
      method: "POST",
      headers,
      body: JSON.stringify({
        session: "default",
        chatId,
        text: message,
      }),
    });

    const data = (await response.json().catch(() => null)) as Record<
      string,
      unknown
    > | null;

    if (!response.ok) {
      throw new Error(`WAHA sendText failed: HTTP ${response.status}`);
    }

    return {
      success: true,
      messageId: data && typeof data.id === "string" ? data.id : undefined,
      raw: data,
    };
  }

  verifyWebhook(req: Request): boolean {
    return verifyWebhookSecret(req);
  }

  parseIncoming(payload: unknown): WhatsAppIncomingMessage | null {
    const root = asRecord(payload);
    if (!root) {
      return null;
    }

    // WAHA webhook envelope: { event: "message", payload: { id, from, fromMe, body, ... } }
    if (root.event && root.event !== "message" && root.event !== "message.any") {
      return null;
    }

    const inner = asRecord(root.payload) ?? root;
    const from = asString(inner.from) || asString(inner.chatId);
    const body = asString(inner.body) || asString(inner.text);

    if (!from && !body) {
      return null;
    }

    const isGroup =
      from.endsWith("@g.us") ||
      asBoolean(inner.isGroup) ||
      Boolean(asString(inner.participant));

    return {
      senderPhone: asString(inner.participant) || from,
      message: body,
      isGroup,
      fromMe: asBoolean(inner.fromMe),
      messageId: asString(inner.id) || undefined,
      timestamp:
        inner.timestamp !== undefined ? String(inner.timestamp) : undefined,
      rawPayload: payload,
    };
  }
}
