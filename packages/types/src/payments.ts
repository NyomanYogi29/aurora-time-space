import type { BookingStatus, PaymentStatus } from "./common";
import type { ETicketDto } from "./bookings";

export interface PaymentInitResponse {
  paymentUrl: string;
  snapToken: string;
  orderId: string;
  expiresAt: string;
}

export interface PaymentStatusDto {
  bookingId: string;
  bookingCode: string;
  bookingStatus: BookingStatus;
  paymentStatus: PaymentStatus;
  amount: number;
  paymentType: string | null;
  snapToken: string | null;
  paymentUrl: string | null;
  paidAt: string | null;
  eTicket: ETicketDto | null;
}

export interface MidtransWebhookPayload {
  transaction_time?: string;
  transaction_status: string;
  transaction_id?: string;
  status_message?: string;
  status_code: string;
  signature_key: string;
  payment_type?: string;
  order_id: string;
  gross_amount: string;
  fraud_status?: string;
  [key: string]: unknown;
}
