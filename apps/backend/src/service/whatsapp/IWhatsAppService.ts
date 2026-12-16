import type { WhatsAppService } from "./whatsapp.service";

/**
 * Contract for WhatsApp webhook and account linking operations.
 */
export type IWhatsAppService = {
  [K in keyof WhatsAppService]: WhatsAppService[K];
};
