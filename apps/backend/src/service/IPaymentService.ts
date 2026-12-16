import type { PaymentService } from "./payment.service";

/**
 * Contract for Midtrans payment and webhook operations.
 */
export type IPaymentService = {
  [K in keyof PaymentService]: PaymentService[K];
};
