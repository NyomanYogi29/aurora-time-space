import {
  BookingStatus,
  ChatMessageRole,
  PaymentStatus,
  type Prisma,
} from "@aurora/database";

import type { DbClient, UpdateBookingAndPaymentStatusParams } from "../types";
import { BaseRepository } from "./base.repository";
import type { IPaymentRepository } from "./IPaymentRepository";

/**
 * Prisma-backed repository for payment status and webhook persistence.
 */
export class PaymentRepository
  extends BaseRepository
  implements IPaymentRepository
{
  async findBookingByCode(bookingCode: string, db: DbClient = this.db) {
    return db.booking.findUnique({
      where: { bookingCode },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phoneNumber: true,
            whatsappVerified: true,
          },
        },
        space: {
          select: {
            id: true,
            name: true,
            venue: {
              select: {
                name: true,
                address: true,
                city: true,
              },
            },
          },
        },
        slots: {
          orderBy: { startTime: "asc" },
          select: { id: true, startTime: true, endTime: true },
        },
        payment: true,
      },
    });
  }

  async updateBookingAndPaymentStatus(
    params: UpdateBookingAndPaymentStatusParams,
    db: DbClient = this.db,
  ) {
    await db.booking.update({
      where: { id: params.bookingId },
      data: { status: params.bookingStatus },
    });

    return db.payment.update({
      where: { bookingId: params.bookingId },
      data: {
        status: params.paymentStatus,
        ...(params.paymentType !== undefined
          ? { paymentType: params.paymentType }
          : {}),
        ...(params.paidAt !== undefined ? { paidAt: params.paidAt } : {}),
        ...(params.rawWebhookPayload !== undefined
          ? { rawWebhookPayload: params.rawWebhookPayload }
          : {}),
      },
    });
  }

  async findLatestConversationForBooking(userId: string, bookingCode: string) {
    // Prefer a conversation whose messages reference this bookingCode in metadata,
    // or fall back to the user's most recent conversation.
    const matchingMessage = await this.db.aiMessage.findFirst({
      where: {
        conversation: { userId },
        metadata: {
          path: ["richCards"],
          not: undefined,
        },
      },
      orderBy: { createdAt: "desc" },
      select: { conversationId: true, metadata: true },
    });

    if (
      matchingMessage &&
      JSON.stringify(matchingMessage.metadata).includes(bookingCode)
    ) {
      return matchingMessage.conversationId;
    }

    return null;
  }

  async appendConfirmedTicketToConversation(
    conversationId: string,
    content: string,
    metadata: Prisma.InputJsonValue,
  ) {
    return this.db.aiMessage.create({
      data: {
        conversationId,
        role: ChatMessageRole.ASSISTANT,
        content,
        metadata,
      },
    });
  }
}

export const paymentRepository: IPaymentRepository = new PaymentRepository();
