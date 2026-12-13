import { z } from "zod";

export const whatsappTokenParamSchema = z.object({
  token: z.string().trim().min(1, "Token WhatsApp wajib diisi"),
});

export const linkWhatsAppAccountSchema = z.object({
  token: z.string().trim().min(1, "Token WhatsApp wajib diisi"),
});
