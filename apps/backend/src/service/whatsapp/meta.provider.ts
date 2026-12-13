import { env } from "@aurora/env";
import type { WhatsAppIncomingMessage } from "@aurora/types";
import {
  asRecord,
  asString,
  verifyWebhookSecret,
  type WhatsAppProvider,
  type WhatsAppSendResult,
} from "./whatsapp.provider";

export class MetaWhatsAppProvider implements WhatsAppProvider {
  readonly name = "meta";

  async sendText(phone: string, message: string): Promise<WhatsAppSendResult> {
    const endpoint = env.WHATSAPP_API_URL;
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.WHATSAPP_API_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        recipient_type: "individual",
        to: phone,
        type: "text",
        text: {
          preview_url: true,
          body: message,
        },
      }),
    });

    const data = (await response.json().catch(() => null)) as Record<
      string,
      unknown
    > | null;

    if (!response.ok) {
      throw new Error(`Meta Cloud API sendText failed: HTTP ${response.status}`);
    }

    const messages =
      data && Array.isArray(data.messages)
        ? (data.messages as Array<Record<string, unknown>>)
        : [];
    const firstId =
      messages[0] && typeof messages[0].id === "string"
        ? messages[0].id
        : undefined;

    return {
      success: true,
      messageId: firstId,
      raw: data,
    };
  }

  verifyWebhook(req: Request): boolean {
    return verifyWebhookSecret(req);
  }

  parseIncoming(payload: unknown): WhatsAppIncomingMessage | null {
    const root = asRecord(payload);
    if (!root || !Array.isArray(root.entry)) {
      return null;
    }

    const firstEntry = asRecord(root.entry[0]);
    if (!firstEntry || !Array.isArray(firstEntry.changes)) {
      return null;
    }

    const firstChange = asRecord(firstEntry.changes[0]);
    const value = asRecord(firstChange?.value);
    if (!value || !Array.isArray(value.messages) || value.messages.length === 0) {
      return null;
    }

    const msg = asRecord(value.messages[0]);
    if (!msg) {
      return null;
    }

    const senderPhone = asString(msg.from);
    const textObj = asRecord(msg.text);
    const message = asString(textObj?.body);

    const metadata = asRecord(value.metadata);
    const displayPhone = asString(metadata?.display_phone_number);
    const fromMe = Boolean(displayPhone && senderPhone === displayPhone);

    return {
      senderPhone,
      message,
      isGroup: false,
      fromMe,
      messageId: asString(msg.id) || undefined,
      timestamp: asString(msg.timestamp) || undefined,
      rawPayload: payload,
    };
  }
}
