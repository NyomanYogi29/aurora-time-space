import { createHash, timingSafeEqual } from "node:crypto";
import {
  BookingStatus,
  PaymentStatus,
  prisma,
  type Prisma,
} from "@aurora/database";
import { env } from "@aurora/env";
import type {
  ETicketDto,
  MidtransWebhookPayload,
  PaymentStatusDto,
} from "@aurora/types";
import { dbTransaction } from "../lib/dbTransaction";
import { ApiError } from "../lib/errors";
import { logger } from "../lib/logger";
import type { IPaymentRepository } from "../repository/IPaymentRepository";
import { paymentRepository } from "../repository/payment.repository";
import type {
  AuthActor,
  CreateMidtransTransactionInput,
  DbClient,
  MidtransNotificationInput,
  MidtransSnapResponse,
  MidtransStatusApiResponse,
  PaymentBookingRecord,
} from "../types";
import { assertOwnership } from "../utils/auth";
import { expireStaleLockedBookings } from "../utils/bookingExpiry";
import { formatDateOnly } from "../utils/date";
import { normalizeIndonesianPhone } from "../utils/phone";
import { buildETicketDto } from "../utils/ticket";
import { whatsappAdapter } from "./whatsapp";

function buildETicketFromBooking(
  booking: PaymentBookingRecord,
  paidAt: Date | null,
): ETicketDto {
  return buildETicketDto(booking, {
    status: BookingStatus.CONFIRMED,
    paidAt,
  });
}

function mapPaymentStatusDto(
  booking: PaymentBookingRecord,
): PaymentStatusDto {
  const payment = booking.payment;
  const isConfirmedOrCompleted =
    booking.status === BookingStatus.CONFIRMED ||
    booking.status === BookingStatus.COMPLETED;

  return {
    bookingId: booking.id,
    bookingCode: booking.bookingCode,
    bookingStatus: booking.status,
    paymentStatus: payment?.status ?? PaymentStatus.PENDING,
    amount: payment?.amount ?? booking.grandTotal,
    paymentType: payment?.paymentType ?? null,
    snapToken: payment?.snapToken ?? null,
    paymentUrl: payment?.paymentUrl ?? null,
    paidAt: payment?.paidAt ? payment.paidAt.toISOString() : null,
    eTicket: isConfirmedOrCompleted
      ? {
          bookingCode: booking.bookingCode,
          status: booking.status,
          spaceName: booking.space.name,
          venueName: booking.space.venue.name,
          address: booking.space.venue.address,
          city: booking.space.venue.city,
          bookingDate: formatDateOnly(booking.bookingDate),
          slots: booking.slots,
          customerName: booking.user.name,
          customerEmail: booking.user.email,
          grandTotal: booking.grandTotal,
          paidAt: payment?.paidAt ? payment.paidAt.toISOString() : null,
        }
      : null,
  };
}

function resolveMidtransTargetStatus(
  transactionStatus: string,
  fraudStatus?: string,
): { bookingStatus: BookingStatus; paymentStatus: PaymentStatus } | null {
  if (
    transactionStatus === "settlement" ||
    (transactionStatus === "capture" && fraudStatus === "accept")
  ) {
    return {
      bookingStatus: BookingStatus.CONFIRMED,
      paymentStatus: PaymentStatus.PAID,
    };
  }

  if (transactionStatus === "pending") {
    return {
      bookingStatus: BookingStatus.PENDING_PAYMENT,
      paymentStatus: PaymentStatus.PENDING,
    };
  }

  if (transactionStatus === "expire") {
    return {
      bookingStatus: BookingStatus.EXPIRED,
      paymentStatus: PaymentStatus.EXPIRED,
    };
  }

  if (
    transactionStatus === "cancel" ||
    transactionStatus === "deny" ||
    transactionStatus === "failure"
  ) {
    return {
      bookingStatus: BookingStatus.CANCELLED,
      paymentStatus: PaymentStatus.FAILED,
    };
  }

  return null;
}

async function triggerPostPaymentNotifications(
  booking: NonNullable<Awaited<ReturnType<typeof paymentRepository.findBookingByCode>>>,
  paidAt: Date,
) {
  const eTicket = buildETicketFromBooking(booking, paidAt);

  // 1. Insert E-Ticket confirmation message into AiConversation if booking came from chat
  try {
    const conversationId =
      await paymentRepository.findLatestConversationForBooking(
        booking.user.id,
        booking.bookingCode,
      );

    if (conversationId) {
      await paymentRepository.appendConfirmedTicketToConversation(
        conversationId,
        `Pembayaran untuk kode booking ${booking.bookingCode} telah berhasil dikonfirmasi! Berikut E-Ticket Anda.`,
        {
          richCards: [
            {
              type: "ETICKET_CONFIRMED",
              eTicket,
            },
          ],
        } as unknown as Prisma.InputJsonValue,
      );
    }
  } catch (err) {
    logger.error(
      { err, bookingCode: booking.bookingCode },
      "Failed to insert post-payment AI conversation message",
    );
  }

  // 2. Outbound WhatsApp confirmation
  if (booking.user.phoneNumber) {
    const targetPhone =
      normalizeIndonesianPhone(booking.user.phoneNumber) ||
      booking.user.phoneNumber;
    const slotsText =
      booking.slots.length > 0
        ? booking.slots
            .map((slot) => `${slot.startTime}-${slot.endTime}`)
            .join(", ")
        : "-";
    const formattedDate = new Intl.DateTimeFormat("id-ID", {
      dateStyle: "long",
      timeZone: "UTC",
    }).format(booking.bookingDate);
    const formattedTotal = new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(booking.grandTotal);

    const whatsappMessage = [
      "*Pembayaran Lunas - Aurora Time Space*",
      `Halo ${booking.user.name}, pembayaran Anda telah berhasil dikonfirmasi!`,
      "",
      `• Kode E-Ticket: *${booking.bookingCode}*`,
      `• Ruang: ${booking.space.name}`,
      `• Venue: ${booking.space.venue.name}`,
      `• Tanggal: ${formattedDate}`,
      `• Slot Jam: ${slotsText}`,
      `• Total Bayar: ${formattedTotal}`,
      "",
      "Tunjukkan Kode E-Ticket di atas saat tiba di lokasi. Terima kasih!",
    ].join("\n");

    try {
      await whatsappAdapter.sendText(targetPhone, whatsappMessage);
    } catch (err) {
      logger.error(
        { err, bookingCode: booking.bookingCode, targetPhone },
        "Failed to send post-payment WhatsApp E-Ticket",
      );
    }
  }
}

/**
 * Service handling Midtrans payment transactions, webhook verification, and status sync.
 */
export class PaymentService {
  constructor(
    private readonly paymentRepo: IPaymentRepository = paymentRepository,
    private readonly transaction: typeof dbTransaction = dbTransaction,
    private readonly expireStaleBookings: typeof expireStaleLockedBookings = (
      spaceId,
      db,
    ) => expireStaleLockedBookings(spaceId, db),
  ) {}

  async createMidtransTransaction(
    input: CreateMidtransTransactionInput,
    db: DbClient = prisma,
  ) {
    let snapToken: string | null = null;
    let paymentUrl: string | null = null;

    if (env.MIDTRANS_SERVER_KEY) {
      const snapBaseUrl = env.MIDTRANS_IS_PRODUCTION
        ? "https://app.midtrans.com/snap/v1/transactions"
        : "https://app.sandbox.midtrans.com/snap/v1/transactions";

      const authHeader = Buffer.from(`${env.MIDTRANS_SERVER_KEY}:`).toString(
        "base64",
      );

      const itemDetails = [
        {
          id: `SPACE-${input.bookingCode}`,
          price: input.pricePerHour,
          quantity: input.slotCount,
          name: `${input.spaceName} (${input.slotCount} jam)`.slice(0, 50),
        },
        ...input.additionalItems.map((item) => ({
          id: item.additionalItemId.slice(0, 50),
          price: item.subtotal,
          quantity: 1,
          name: `${item.itemName} x${item.quantity}`.slice(0, 50),
        })),
      ];

      const payload = {
        transaction_details: {
          order_id: input.bookingCode,
          gross_amount: input.grandTotal,
        },
        item_details: itemDetails,
        customer_details: {
          first_name: input.customer.name,
          email: input.customer.email,
          ...(input.customer.phoneNumber
            ? { phone: input.customer.phoneNumber }
            : {}),
        },
        expiry: {
          unit: "minutes",
          duration: 15,
        },
        callbacks: {
          finish: `${(env.NEXT_PUBLIC_SITE_URL !== "http://localhost:3000" ? env.NEXT_PUBLIC_SITE_URL : env.CORS_ORIGIN.split(",")[0]?.trim() || env.NEXT_PUBLIC_SITE_URL).replace(/\/+$/, "")}/dashboard?payment=success&code=${input.bookingCode}`,
        },
      };

      const response = await fetch(snapBaseUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Basic ${authHeader}`,
        },
        body: JSON.stringify(payload),
      });

      const data = (await response.json()) as MidtransSnapResponse;

      if (!response.ok || !data.token || !data.redirect_url) {
        logger.error(
          { bookingCode: input.bookingCode, status: response.status, data },
          "Midtrans Snap transaction error",
        );
        throw new ApiError(
          502,
          data.error_messages?.join(", ") ||
            "Gagal membuat transaksi pembayaran Midtrans",
          "MIDTRANS_ERROR",
        );
      }

      snapToken = data.token;
      paymentUrl = data.redirect_url;
    } else {
      logger.warn(
        { bookingCode: input.bookingCode },
        "MIDTRANS_SERVER_KEY is empty; creating Payment PENDING without Snap URL",
      );
    }

    return db.payment.create({
      data: {
        bookingId: input.bookingId,
        provider: "midtrans",
        externalId: input.bookingCode,
        amount: input.grandTotal,
        status: PaymentStatus.PENDING,
        snapToken,
        paymentUrl,
      },
    });
  }

  verifyMidtransSignature(payload: {
    order_id: string;
    status_code: string;
    gross_amount: string;
    signature_key: string;
  }): boolean {
    if (!env.MIDTRANS_SERVER_KEY) {
      return false;
    }

    const raw = `${payload.order_id}${payload.status_code}${payload.gross_amount}${env.MIDTRANS_SERVER_KEY}`;
    const expected = createHash("sha512").update(raw).digest("hex");

    const actualBuf = Buffer.from(payload.signature_key.toLowerCase(), "utf8");
    const expectedBuf = Buffer.from(expected.toLowerCase(), "utf8");

    if (actualBuf.length !== expectedBuf.length) {
      return false;
    }

    return timingSafeEqual(actualBuf, expectedBuf);
  }

  async applyMidtransNotification(payload: MidtransNotificationInput) {
    const target = resolveMidtransTargetStatus(
      payload.transaction_status,
      payload.fraud_status,
    );

    const result = await this.transaction.run(async (tx) => {
      const booking = await this.paymentRepo.findBookingByCode(
        payload.order_id,
        tx,
      );

      if (!booking || !booking.payment) {
        throw new ApiError(404, "Booking not found", "BOOKING_NOT_FOUND");
      }

      // Idempotent guard: once PAID + CONFIRMED/COMPLETED, do not overwrite or re-trigger
      if (
        booking.payment.status === PaymentStatus.PAID &&
        (booking.status === BookingStatus.CONFIRMED ||
          booking.status === BookingStatus.COMPLETED)
      ) {
        return {
          booking,
          newlyConfirmed: false,
          paidAt: booking.payment.paidAt ?? new Date(),
          bookingStatus: booking.status,
          paymentStatus: booking.payment.status,
        };
      }

      if (!target) {
        return {
          booking,
          newlyConfirmed: false,
          paidAt: booking.payment.paidAt,
          bookingStatus: booking.status,
          paymentStatus: booking.payment.status,
        };
      }

      const paidAt =
        target.paymentStatus === PaymentStatus.PAID ? new Date() : undefined;

      await this.paymentRepo.updateBookingAndPaymentStatus(
        {
          bookingId: booking.id,
          bookingStatus: target.bookingStatus,
          paymentStatus: target.paymentStatus,
          paymentType: payload.payment_type ?? booking.payment.paymentType,
          paidAt,
          rawWebhookPayload: payload as Prisma.InputJsonValue,
        },
        tx,
      );

      return {
        booking,
        newlyConfirmed: target.bookingStatus === BookingStatus.CONFIRMED,
        paidAt: paidAt ?? new Date(),
        bookingStatus: target.bookingStatus,
        paymentStatus: target.paymentStatus,
      };
    });

    if (result.newlyConfirmed) {
      await triggerPostPaymentNotifications(
        result.booking,
        result.paidAt ?? new Date(),
      );
    }

    return {
      orderId: payload.order_id,
      bookingStatus: result.bookingStatus,
      paymentStatus: result.paymentStatus,
      newlyConfirmed: result.newlyConfirmed,
    };
  }

  async handleMidtransWebhook(payload: MidtransWebhookPayload) {
    if (!this.verifyMidtransSignature(payload)) {
      throw new ApiError(
        401,
        "Invalid Midtrans signature key",
        "INVALID_SIGNATURE",
      );
    }

    return this.applyMidtransNotification(payload);
  }

  async getPaymentStatus(
    bookingCode: string,
    actor: AuthActor,
  ): Promise<PaymentStatusDto> {
    const initial = await this.paymentRepo.findBookingByCode(bookingCode);
    if (!initial) {
      throw new ApiError(404, "Booking not found", "BOOKING_NOT_FOUND");
    }

    assertOwnership(initial.userId, actor);

    await this.expireStaleBookings(initial.spaceId);

    const refreshed = await this.paymentRepo.findBookingByCode(bookingCode);
    return mapPaymentStatusDto(refreshed ?? initial);
  }

  async syncPaymentStatus(
    bookingCode: string,
    actor: AuthActor,
  ): Promise<PaymentStatusDto> {
    const booking = await this.paymentRepo.findBookingByCode(bookingCode);
    if (!booking) {
      throw new ApiError(404, "Booking not found", "BOOKING_NOT_FOUND");
    }

    assertOwnership(booking.userId, actor);

    if (!env.MIDTRANS_SERVER_KEY) {
      throw new ApiError(
        503,
        "MIDTRANS_SERVER_KEY belum dikonfigurasi",
        "MIDTRANS_NOT_CONFIGURED",
      );
    }

    const statusBaseUrl = env.MIDTRANS_IS_PRODUCTION
      ? "https://api.midtrans.com/v2"
      : "https://api.sandbox.midtrans.com/v2";

    const authHeader = Buffer.from(`${env.MIDTRANS_SERVER_KEY}:`).toString(
      "base64",
    );

    const response = await fetch(
      `${statusBaseUrl}/${encodeURIComponent(bookingCode)}/status`,
      {
        method: "GET",
        headers: {
          Accept: "application/json",
          Authorization: `Basic ${authHeader}`,
        },
      },
    );

    const data = (await response.json()) as MidtransStatusApiResponse;

    if (!response.ok || !data.transaction_status) {
      throw new ApiError(
        502,
        data.status_message || "Gagal sinkronisasi status ke Midtrans",
        "MIDTRANS_SYNC_ERROR",
      );
    }

    await this.applyMidtransNotification({
      order_id: data.order_id ?? bookingCode,
      status_code: data.status_code ?? "200",
      gross_amount: data.gross_amount ?? String(booking.grandTotal),
      transaction_status: data.transaction_status,
      fraud_status: data.fraud_status,
      payment_type: data.payment_type,
      status_message: data.status_message,
    });

    const updated = await paymentRepository.findBookingByCode(bookingCode);
    return mapPaymentStatusDto(updated ?? booking);
  }
}

export const paymentService = new PaymentService();
