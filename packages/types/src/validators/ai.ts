import { z } from "zod";

export const aiChatSchema = z.object({
  conversationId: z.string().trim().min(1).optional(),
  message: z
    .string()
    .trim()
    .min(1, "Pesan tidak boleh kosong")
    .max(2000, "Pesan maksimal 2000 karakter"),
});
