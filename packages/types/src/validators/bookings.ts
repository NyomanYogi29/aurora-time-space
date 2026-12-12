import { z } from "zod";

export const createBookingSchema = z.object({
  spaceId: z.string().trim().min(1, "spaceId wajib diisi"),
  bookingDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal harus YYYY-MM-DD"),
  slots: z
    .array(
      z.object({
        startTime: z.string().regex(/^\d{2}:\d{2}$/, "Format jam HH:MM"),
        endTime: z.string().regex(/^\d{2}:\d{2}$/, "Format jam HH:MM"),
      }),
    )
    .min(1, "Minimal pilih 1 slot waktu"),
  additionalItems: z
    .array(
      z.object({
        additionalItemId: z.string().trim().min(1),
        quantity: z.number().int().min(1),
      }),
    )
    .optional(),
  notes: z.string().trim().max(500).optional(),
});

export const myBookingsQuerySchema = z.object({
  status: z
    .enum([
      "LOCKED",
      "PENDING_PAYMENT",
      "CONFIRMED",
      "COMPLETED",
      "CANCELLED",
      "EXPIRED",
    ])
    .optional(),
});

export const bookingIdParamSchema = z.object({
  id: z.string().trim().min(1, "Booking ID wajib diisi"),
});

export const createReviewSchema = z.object({
  bookingId: z.string().trim().min(1, "bookingId wajib diisi"),
  rating: z.number().int().min(1, "Rating minimal 1").max(5, "Rating maksimal 5"),
  comment: z.string().trim().max(1000).optional(),
});
