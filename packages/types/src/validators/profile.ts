import { z } from "zod";

export const updateProfilePhoneSchema = z.object({
  phoneNumber: z
    .string()
    .trim()
    .min(9, "Nomor HP minimal 9 digit")
    .max(20, "Nomor HP maksimal 20 karakter"),
});

export const changeEmailWithOtpSchema = z.object({
  otp: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Kode OTP harus 6 digit angka"),
  newEmail: z.string().trim().email("Format email baru tidak valid"),
});

export const setInitialPasswordSchema = z.object({
  newPassword: z
    .string()
    .min(8, "Password minimal 8 karakter")
    .max(128, "Password maksimal 128 karakter"),
});

export const presignAvatarSchema = z.object({
  fileName: z.string().trim().min(1, "Nama file wajib diisi").max(255),
  contentType: z.enum(["image/jpeg", "image/png", "image/webp"]),
  fileSize: z.number().int().positive(),
});
