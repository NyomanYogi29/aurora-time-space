import { env } from "@aurora/env";
import type { WhatsAppIncomingMessage } from "@aurora/types";
import {
  asBoolean,
  asRecord,
  asString,
  extractWebhookSecretCandidates,
  verifyWebhookSecret,
  type WhatsAppProvider,
  type WhatsAppSendResult,
} from "./whatsapp.provider";

export class FonnteWhatsAppProvider implements WhatsAppProvider {
  readonly name = "fonnte";

  async sendText(phone: string, message: string): Promise<WhatsAppSendResult> {
    const endpoint = env.WHATSAPP_API_URL || "https://api.fonnte.com/send";
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: env.WHATSAPP_API_TOKEN,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        target: phone,
        message,
        countryCode: "62",
      }),
    });

    const data = (await response.json().catch(() => null)) as Record<
      string,
      unknown
    > | null;

    if (!response.ok || (data && data.status === false)) {
      const reason =
        (data && typeof data.reason === "string" && data.reason) ||
        `HTTP ${response.status}`;
      throw new Error(`Fonnte sendText failed: ${reason}`);
    }

    const messageId =
      data && Array.isArray(data.id) && typeof data.id[0] === "string"
        ? data.id[0]
        : data && typeof data.id === "string"
          ? data.id
          : undefined;

    return {
      success: true,
      messageId,
      raw: data,
    };
  }

  verifyWebhook(req: Request): boolean {
    const candidates = extractWebhookSecretCandidates(req);
    // Fonnte's standard webhook dashboard only accepts a plain URL without custom headers.
    // Validate the secret whenever one is supplied (header or ?secret=/token= query param),
    // and allow unsigned Fonnte webhook requests through when no secret is attached.
    if (candidates.length === 0) {
      return true;
    }
    return verifyWebhookSecret(req);
  }

  parseIncoming(payload: unknown): WhatsAppIncomingMessage | null {
    const record = asRecord(payload);
    if (!record) {
      return null;
    }

    const senderPhone =
      asString(record.sender) ||
      asString(record.pengirim) ||
      asString(record.senderPhone) ||
      asString(record.phone);

    const message =
      asString(record.message) ||
      asString(record.pesan) ||
      asString(record.text);

    if (!senderPhone && !message) {
      return null;
    }

    // Fonnte sends `isgroup` or `member` when a message comes from a group,
    // or `sender` ending with `@g.us`
    const isGroup =
      asBoolean(record.isgroup) ||
      asBoolean(record.isGroup) ||
      Boolean(asString(record.member)) ||
      senderPhone.endsWith("@g.us");

    const devicePhone = asString(record.device);
    const fromMe =
      asBoolean(record.fromMe) ||
      asBoolean(record.self) ||
      Boolean(devicePhone && senderPhone === devicePhone);

    return {
      senderPhone,
      message,
      isGroup,
      fromMe,
      messageId: asString(record.id) || asString(record.messageId) || undefined,
      timestamp: asString(record.timestamp) || undefined,
      rawPayload: payload,
    };
  }
}
