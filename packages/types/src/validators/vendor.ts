import { z } from "zod";

export const idParamSchema = z.object({
  id: z.string().trim().min(1, "ID wajib diisi"),
});

export const spaceIdParamSchema = z.object({
  spaceId: z.string().trim().min(1, "spaceId wajib diisi"),
});

export const createVenueSchema = z.object({
  name: z.string().trim().min(2, "Nama venue minimal 2 karakter"),
  city: z.string().trim().min(2, "Kota minimal 2 karakter"),
  address: z.string().trim().min(5, "Alamat minimal 5 karakter"),
  description: z.string().trim().optional(),
});

export const updateVenueSchema = createVenueSchema.partial();

const facilityInputSchema = z.object({
  name: z.string().trim().min(1),
  icon: z.string().trim().optional(),
  notes: z.string().trim().optional(),
});

export const createSpaceSchema = z.object({
  venueId: z.string().trim().min(1, "venueId wajib diisi"),
  name: z.string().trim().min(2, "Nama ruangan minimal 2 karakter"),
  description: z.string().trim().min(10, "Deskripsi minimal 10 karakter"),
  category: z.enum(["MEETING_ROOM", "COWORKING_SPACE", "MUSIC_STUDIO"]),
  pricePerHour: z.number().int().min(1000, "Harga per jam minimal Rp 1.000"),
  capacity: z.number().int().min(1, "Kapasitas minimal 1 orang"),
  primaryImage: z.string().trim().url("URL gambar utama tidak valid"),
  images: z
    .array(z.string().trim().url("URL gambar tidak valid"))
    .max(3, "Maksimal 3 gambar per ruangan")
    .optional(),
  openTime: z
    .string()
    .regex(/^\d{2}:\d{2}$/, "Format jam HH:MM")
    .optional(),
  closeTime: z
    .string()
    .regex(/^\d{2}:\d{2}$/, "Format jam HH:MM")
    .optional(),
  facilities: z.array(facilityInputSchema).optional(),
});

export const updateSpaceSchema = createSpaceSchema
  .omit({ venueId: true })
  .partial();

export const createAddOnSchema = z.object({
  name: z.string().trim().min(2, "Nama item minimal 2 karakter"),
  description: z.string().trim().optional(),
  price: z.number().int().min(0, "Harga tidak boleh negatif"),
  pricingUnit: z.enum(["PER_HOUR", "PER_BOOKING"]),
  maxQty: z.number().int().min(1).optional(),
  isActive: z.boolean().optional(),
});

export const updateAddOnSchema = createAddOnSchema.partial();

export const maintenanceQuerySchema = z.object({
  spaceId: z.string().trim().optional(),
});

export const createMaintenanceSchema = z.object({
  spaceId: z.string().trim().min(1, "spaceId wajib diisi"),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal harus YYYY-MM-DD"),
  startTime: z.string().regex(/^\d{2}:\d{2}$/, "Format jam HH:MM"),
  endTime: z.string().regex(/^\d{2}:\d{2}$/, "Format jam HH:MM"),
  reason: z.string().trim().max(255).optional(),
});

export const vendorBookingsQuerySchema = z.object({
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

export const verifyTicketSchema = z.object({
  bookingCode: z.string().trim().min(1, "bookingCode wajib diisi"),
});

export const presignSpaceImageSchema = z.object({
  fileName: z.string().trim().min(1, "Nama file wajib diisi").max(255),
  contentType: z.enum(["image/jpeg", "image/png", "image/webp"], {
    message: "Format gambar harus JPEG, PNG, atau WebP",
  }),
  fileSize: z.number().int().min(1, "Ukuran file harus lebih dari 0 byte"),
  spaceId: z.string().trim().min(1).optional(),
});
