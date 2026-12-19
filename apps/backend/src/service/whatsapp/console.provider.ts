import type { WhatsAppIncomingMessage } from "@aurora/types";
import { logger } from "../../lib/logger";
import {
  asBoolean,
  asRecord,
  asString,
  verifyWebhookSecret,
  type WhatsAppProvider,
  type WhatsAppSendResult,
} from "./whatsapp.provider";

export class ConsoleWhatsAppProvider implements WhatsAppProvider {
  readonly name = "console";

  async sendText(phone: string, message: string): Promise<WhatsAppSendResult> {
    const messageId = `console-${Date.now()}`;
    logger.info(
      { provider: this.name, messageId, phone, message },
      "WhatsApp console outbound message",
    );
    return {
      success: true,
      messageId,
    };
  }

  verifyWebhook(req: Request): boolean {
    return verifyWebhookSecret(req);
  }

  parseIncoming(payload: unknown): WhatsAppIncomingMessage | null {
    const record = asRecord(payload);
    if (!record) {
      return null;
    }

    const senderPhone =
      asString(record.senderPhone) ||
      asString(record.sender) ||
      asString(record.phone) ||
      asString(record.from);

    const message =
      asString(record.message) ||
      asString(record.text) ||
      asString(record.body) ||
      asString(record.pesan);

    if (!senderPhone && !message) {
      return null;
    }

    const isGroup =
      asBoolean(record.isGroup) ||
      asBoolean(record.isgroup) ||
      senderPhone.endsWith("@g.us");

    return {
      senderPhone,
      message,
      isGroup,
      fromMe: asBoolean(record.fromMe),
      messageId: asString(record.messageId) || asString(record.id) || undefined,
      timestamp: asString(record.timestamp) || undefined,
      rawPayload: payload,
    };
  }
}
