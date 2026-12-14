import { z } from "zod";

export const adminPaginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional(),
  per_page: z.coerce.number().int().min(1).max(100).optional(),
});

export const adminSpacesQuerySchema = adminPaginationQuerySchema.extend({
  status: z.enum(["PENDING_REVIEW", "APPROVED", "REJECTED"]).optional(),
  search: z.string().trim().optional(),
});

export const moderateSpaceSchema = z.object({
  status: z.enum(["APPROVED", "REJECTED"]),
  reason: z.string().trim().max(500).optional(),
});

export const adminUsersQuerySchema = adminPaginationQuerySchema.extend({
  role: z.enum(["USER", "VENDOR", "ADMIN"]).optional(),
  search: z.string().trim().optional(),
});

export const updateUserRoleSchema = z.object({
  role: z.enum(["USER", "VENDOR", "ADMIN"]),
});

export const adminTransactionsQuerySchema = adminPaginationQuerySchema.extend({
  bookingStatus: z
    .enum([
      "LOCKED",
      "PENDING_PAYMENT",
      "CONFIRMED",
      "COMPLETED",
      "CANCELLED",
      "EXPIRED",
    ])
    .optional(),
  paymentStatus: z.enum(["PENDING", "PAID", "FAILED", "EXPIRED"]).optional(),
  search: z.string().trim().optional(),
});

export const updateAiConfigSchema = z.object({
  name: z.string().trim().min(1).max(60).optional(),
  avatarUrl: z.string().trim().nullable().optional(),
  persona: z.string().trim().min(5).optional(),
  systemPrompt: z.string().trim().min(10).optional(),
  welcomeMessage: z.string().trim().min(5).optional(),
  modelName: z.string().trim().min(3).optional(),
  reasoningEffort: z
    .enum(["none", "minimal", "low", "medium", "high", "xhigh"])
    .optional(),
  isActive: z.boolean().optional(),
});

export const adminVenuesQuerySchema = adminPaginationQuerySchema.extend({
  isVerified: z.enum(["true", "false"]).optional(),
  search: z.string().trim().optional(),
});

export const updateAdminVenueSchema = z.object({
  name: z.string().trim().min(2, "Nama venue minimal 2 karakter").optional(),
  city: z.string().trim().min(2, "Kota minimal 2 karakter").optional(),
  address: z.string().trim().min(5, "Alamat minimal 5 karakter").optional(),
  description: z.string().trim().nullable().optional(),
  isVerified: z.boolean().optional(),
});

export const adminVendorApplicationsQuerySchema = adminPaginationQuerySchema.extend({
  status: z.enum(["PENDING", "APPROVED", "REJECTED"]).optional(),
  search: z.string().trim().optional(),
});

export const reviewVendorApplicationSchema = z.object({
  status: z.enum(["APPROVED", "REJECTED"]),
  rejectionReason: z.string().trim().max(500).optional(),
});
