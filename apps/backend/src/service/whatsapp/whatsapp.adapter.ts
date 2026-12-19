import { env } from "@aurora/env";
import type { WhatsAppIncomingMessage } from "@aurora/types";
import { normalizeIndonesianPhone } from "../../utils/phone";
import { logger } from "../../lib/logger";
import { ConsoleWhatsAppProvider } from "./console.provider";
import { FonnteWhatsAppProvider } from "./fonnte.provider";
import { MetaWhatsAppProvider } from "./meta.provider";
import { WahaWhatsAppProvider } from "./waha.provider";
import type {
  WhatsAppProvider,
  WhatsAppSendResult,
} from "./whatsapp.provider";

let warnedFallback = false;

function resolveProvider(): WhatsAppProvider {
  const configured = env.WHATSAPP_PROVIDER.toLowerCase();

  if (configured === "console") {
    return new ConsoleWhatsAppProvider();
  }

  if (!env.WHATSAPP_API_TOKEN) {
    if (!warnedFallback) {
      warnedFallback = true;
      logger.warn(
        { configuredProvider: configured },
        "WHATSAPP_API_TOKEN is empty; falling back to console mode",
      );
    }
    return new ConsoleWhatsAppProvider();
  }

  switch (configured) {
    case "fonnte":
      return new FonnteWhatsAppProvider();
    case "waha":
      return new WahaWhatsAppProvider();
    case "meta":
      return new MetaWhatsAppProvider();
    default:
      logger.warn(
        { configuredProvider: configured },
        "Unknown WHATSAPP_PROVIDER; falling back to console mode",
      );
      return new ConsoleWhatsAppProvider();
  }
}

export const whatsappAdapter = {
  getProvider(): WhatsAppProvider {
    return resolveProvider();
  },

  async sendText(phone: string, message: string): Promise<WhatsAppSendResult> {
    const normalized = normalizeIndonesianPhone(phone) || phone;
    return resolveProvider().sendText(normalized, message);
  },

  verifyWebhook(req: Request): Promise<boolean> | boolean {
    return resolveProvider().verifyWebhook(req);
  },

  parseIncoming(payload: unknown): WhatsAppIncomingMessage | null {
    return resolveProvider().parseIncoming(payload);
  },
};
