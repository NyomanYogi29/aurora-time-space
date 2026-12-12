import {
  BookingStatus,
  ChatMessageRole,
  PaymentStatus,
  prisma,
  type Prisma,
} from "@aurora/database";

type DbClient = Prisma.TransactionClient | typeof prisma;

export const paymentRepository = {
  async findBookingByCode(bookingCode: string, db: DbClient = prisma) {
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
  },

  async updateBookingAndPaymentStatus(
    params: {
      bookingId: string;
      bookingStatus: BookingStatus;
      paymentStatus: PaymentStatus;
      paymentType?: string | null;
      paidAt?: Date | null;
      rawWebhookPayload?: Prisma.InputJsonValue;
    },
    db: DbClient = prisma,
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
  },

  async findLatestConversationForBooking(userId: string, bookingCode: string) {
    // Prefer a conversation whose messages reference this bookingCode in metadata,
    // or fall back to the user's most recent conversation.
    const matchingMessage = await prisma.aiMessage.findFirst({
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
  },

  async appendConfirmedTicketToConversation(
    conversationId: string,
    content: string,
    metadata: Prisma.InputJsonValue,
  ) {
    return prisma.aiMessage.create({
      data: {
        conversationId,
        role: ChatMessageRole.ASSISTANT,
        content,
        metadata,
      },
    });
  },
};
