import { z } from "zod";

export const bookingCodeParamSchema = z.object({
  bookingCode: z.string().trim().min(1, "bookingCode wajib diisi"),
});

export const midtransWebhookSchema = z
  .object({
    transaction_time: z.string().optional(),
    transaction_status: z.string().min(1),
    transaction_id: z.string().optional(),
    status_message: z.string().optional(),
    status_code: z.string().min(1),
    signature_key: z.string().min(1),
    payment_type: z.string().optional(),
    order_id: z.string().min(1),
    gross_amount: z.string().min(1),
    fraud_status: z.string().optional(),
  })
  .passthrough();
