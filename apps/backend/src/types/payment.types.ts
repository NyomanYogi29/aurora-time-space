import type { BookingStatus, PaymentStatus, Prisma } from "@aurora/database";
import type { PreparedBookingAddOn } from "./booking.types";

export interface CreateMidtransTransactionInput {
  bookingId: string;
  bookingCode: string;
  grandTotal: number;
  spaceName: string;
  slotCount: number;
  pricePerHour: number;
  additionalItems: PreparedBookingAddOn[];
  customer: {
    name: string;
    email: string;
    phoneNumber?: string | null;
  };
}

export interface MidtransSnapResponse {
  token?: string;
  redirect_url?: string;
  error_messages?: string[];
}

export interface MidtransStatusApiResponse {
  order_id?: string;
  status_code?: string;
  gross_amount?: string;
  transaction_status?: string;
  fraud_status?: string;
  payment_type?: string;
  status_message?: string;
}

export interface MidtransNotificationInput {
  order_id: string;
  status_code: string;
  gross_amount: string;
  transaction_status: string;
  fraud_status?: string;
  payment_type?: string;
  transaction_id?: string;
  transaction_time?: string;
  status_message?: string;
  signature_key?: string;
  [key: string]: unknown;
}

export type PaymentBookingRecord = Prisma.BookingGetPayload<{
  include: {
    user: {
      select: {
        id: true;
        name: true;
        email: true;
        phoneNumber: true;
        whatsappVerified: true;
      };
    };
    space: {
      select: {
        id: true;
        name: true;
        venue: {
          select: {
            name: true;
            address: true;
            city: true;
          };
        };
      };
    };
    slots: {
      select: { id: true; startTime: true; endTime: true };
    };
    payment: true;
  };
}>;

export interface UpdateBookingAndPaymentStatusParams {
  bookingId: string;
  bookingStatus: BookingStatus;
  paymentStatus: PaymentStatus;
  paymentType?: string | null;
  paidAt?: Date | null;
  rawWebhookPayload?: Prisma.InputJsonValue;
}
