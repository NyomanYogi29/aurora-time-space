import type { ChatChannel } from "@aurora/database";
import type { AiRichCard } from "@aurora/types";
import { tool } from "ai";
import { z } from "zod";
import { bookingService } from "../booking.service";
import { paymentService } from "../payment.service";
import { spaceService } from "../space.service";
import { aiGuardrails } from "./ai.guardrails";

export interface CreateAiToolsContext {
  userId: string;
  channel: ChatChannel;
  userMessage: string;
}

export function createAiTools(context: CreateAiToolsContext) {
  const richCards: AiRichCard[] = [];
  let pendingPaymentBookingCode: string | null = null;

  const tools = {
    search_spaces: tool({
      description:
        "Cari ruangan yang tersedia (status APPROVED) berdasarkan kata kunci, kategori, kota, kapasitas minimal, atau harga maksimal per jam.",
      inputSchema: z.object({
        query: z.string().optional().describe("Kata kunci pencarian nama/deskripsi/kota"),
        category: z
          .enum(["MEETING_ROOM", "COWORKING_SPACE", "MUSIC_STUDIO"])
          .optional()
          .describe("Kategori ruangan"),
        city: z.string().optional().describe("Kota lokasi venue, mis. Denpasar, Gianyar, Badung"),
        minCapacity: z.number().int().min(1).optional().describe("Kapasitas minimal orang"),
        maxPricePerHour: z.number().int().min(0).optional().describe("Harga maksimal per jam dalam Rupiah"),
      }),
      execute: async ({ query, category, city, minCapacity, maxPricePerHour }) => {
        const result = await spaceService.listSpaces({
          search: query,
          category,
          city,
          minCapacity,
          maxPrice: maxPricePerHour,
          sort: "rating",
          page: 1,
          per_page: 5,
        });

        if (result.items.length > 0) {
          richCards.push({
            type: "SPACE_RECOMMENDATION",
            spaces: result.items,
          });
        }

        return {
          total: result.pagination.total,
          spaces: result.items.map((sp) => ({
            slug: sp.slug,
            name: sp.name,
            category: sp.category,
            city: sp.venue.city,
            venueName: sp.venue.name,
            pricePerHour: sp.pricePerHour,
            capacity: sp.capacity,
            avgRating: sp.avgRating,
            reviewCount: sp.reviewCount,
          })),
        };
      },
    }),

    get_space_detail: tool({
      description:
        "Ambil detail lengkap sebuah ruangan berdasarkan slug, termasuk fasilitas, daftar add-on (perlengkapan tambahan), harga, dan rating.",
      inputSchema: z.object({
        slug: z.string().min(1).describe("Slug unik ruangan"),
      }),
      execute: async ({ slug }) => {
        try {
          const detail = await spaceService.getSpaceDetailBySlug(slug);
          return {
            id: detail.id,
            slug: detail.slug,
            name: detail.name,
            category: detail.category,
            description: detail.description,
            pricePerHour: detail.pricePerHour,
            capacity: detail.capacity,
            openTime: detail.openTime,
            closeTime: detail.closeTime,
            avgRating: detail.avgRating,
            reviewCount: detail.reviewCount,
            venue: detail.venue,
            facilities: detail.facilities.map((f) => f.name),
            additionalItems: detail.additionalItems.map((a) => ({
              id: a.id,
              name: a.name,
              price: a.price,
              pricingUnit: a.pricingUnit,
              maxQty: a.maxQty,
            })),
          };
        } catch (err) {
          return {
            error: err instanceof Error ? err.message : "Ruangan tidak ditemukan",
          };
        }
      },
    }),

    check_space_availability: tool({
      description:
        "Cek ketersediaan slot jam operasional secara real-time untuk sebuah ruangan pada tanggal tertentu (YYYY-MM-DD).",
      inputSchema: z.object({
        slug: z.string().min(1).describe("Slug unik ruangan"),
        date: z
          .string()
          .regex(/^\d{4}-\d{2}-\d{2}$/)
          .describe("Tanggal cek ketersediaan format YYYY-MM-DD"),
      }),
      execute: async ({ slug, date }) => {
        try {
          const availability = await spaceService.getSpaceAvailability(slug, date);
          return {
            slug: availability.slug,
            date: availability.date,
            openTime: availability.openTime,
            closeTime: availability.closeTime,
            availableSlots: availability.slots.filter((s) => s.status === "AVAILABLE"),
            allSlots: availability.slots,
          };
        } catch (err) {
          return {
            error: err instanceof Error ? err.message : "Gagal mengecek ketersediaan",
          };
        }
      },
    }),

    create_booking_with_payment: tool({
      description:
        "Buat pemesanan ruangan (mengunci slot 15 menit) dan langsung generate link pembayaran Midtrans Sandbox. Wajib konfirmasi ruangan, tanggal, dan slot jam dengan user sebelum memanggil tool ini.",
      inputSchema: z.object({
        slug: z.string().min(1).describe("Slug unik ruangan"),
        date: z
          .string()
          .regex(/^\d{4}-\d{2}-\d{2}$/)
          .describe("Tanggal booking format YYYY-MM-DD"),
        slots: z
          .array(
            z.object({
              startTime: z.string().regex(/^\d{2}:\d{2}$/),
              endTime: z.string().regex(/^\d{2}:\d{2}$/),
            }),
          )
          .min(1)
          .describe("Daftar slot 1 jam yang dipesan"),
        additionalItems: z
          .array(
            z.object({
              additionalItemId: z.string().min(1),
              quantity: z.number().int().min(1),
            }),
          )
          .optional(),
        notes: z.string().max(500).optional(),
      }),
      execute: async ({ slug, date, slots, additionalItems, notes }) => {
        try {
          const user = await aiGuardrails.assertTransactionUser({
            userId: context.userId,
            channel: context.channel,
            userMessage: context.userMessage,
          });

          const space = await spaceService.getSpaceDetailBySlug(slug);
          const booking = await bookingService.createBooking(user, {
            spaceId: space.id,
            bookingDate: date,
            slots,
            additionalItems,
            notes,
          });

          const lockedUntil =
            booking.lockedUntil ?? new Date(Date.now() + 15 * 60 * 1000).toISOString();

          pendingPaymentBookingCode = booking.bookingCode;
          richCards.push({
            type: "PAYMENT_LINK",
            bookingCode: booking.bookingCode,
            spaceName: booking.spaceName,
            bookingDate: booking.bookingDate,
            slots: booking.slots.map((s) => `${s.startTime} - ${s.endTime}`),
            grandTotal: booking.grandTotal,
            lockedUntil,
            paymentUrl: booking.paymentUrl ?? "",
            snapToken: booking.snapToken,
          });

          return {
            bookingCode: booking.bookingCode,
            spaceName: booking.spaceName,
            bookingDate: booking.bookingDate,
            slots: booking.slots,
            grandTotal: booking.grandTotal,
            lockedUntil,
            paymentUrl: booking.paymentUrl,
            snapToken: booking.snapToken,
          };
        } catch (err) {
          return {
            error: err instanceof Error ? err.message : "Gagal membuat booking",
          };
        }
      },
    }),

    check_booking_status: tool({
      description:
        "Cek status pemesanan dan pembayaran Midtrans milik pengguna berdasarkan kode booking (bookingCode).",
      inputSchema: z.object({
        bookingCode: z.string().min(1).describe("Kode booking, mis. ATS-20261212-XXXX"),
      }),
      execute: async ({ bookingCode }) => {
        try {
          const status = await paymentService.getPaymentStatus(bookingCode.trim().toUpperCase(), {
            id: context.userId,
            role: "USER",
          });

          if (status.eTicket) {
            richCards.push({
              type: "ETICKET_CONFIRMED",
              eTicket: status.eTicket,
            });
          }

          return {
            bookingCode: status.bookingCode,
            bookingStatus: status.bookingStatus,
            paymentStatus: status.paymentStatus,
            amount: status.amount,
            paymentType: status.paymentType,
            paymentUrl: status.paymentUrl,
            paidAt: status.paidAt,
            eTicket: status.eTicket,
          };
        } catch (err) {
          return {
            error: err instanceof Error ? err.message : "Status booking tidak ditemukan",
          };
        }
      },
    }),
  };

  return {
    tools,
    getArtifacts: () => ({
      richCards,
      pendingPaymentBookingCode,
    }),
  };
}
