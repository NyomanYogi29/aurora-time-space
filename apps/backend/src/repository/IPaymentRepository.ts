import type { AiMessage, Payment, Prisma } from "@aurora/database";
import type {
  DbClient,
  PaymentBookingRecord,
  UpdateBookingAndPaymentStatusParams,
} from "../types";

/**
 * Contract for payment and webhook database operations.
 */
export interface IPaymentRepository {
  findBookingByCode(
    bookingCode: string,
    db?: DbClient,
  ): Promise<PaymentBookingRecord | null>;
  updateBookingAndPaymentStatus(
    params: UpdateBookingAndPaymentStatusParams,
    db?: DbClient,
  ): Promise<Payment>;
  findLatestConversationForBooking(
    userId: string,
    bookingCode: string,
  ): Promise<string | null>;
  appendConfirmedTicketToConversation(
    conversationId: string,
    content: string,
    metadata: Prisma.InputJsonValue,
  ): Promise<AiMessage>;
}
