import type { PaymentStatusDto } from "@aurora/types";
import { api } from "@/lib/axios";

export const paymentsService = {
  async getPaymentStatus(bookingCode: string): Promise<PaymentStatusDto> {
    const res = await api.get<PaymentStatusDto>(
      `/api/payments/${encodeURIComponent(bookingCode)}/status`,
    );
    return res.data;
  },

  async syncPaymentStatus(bookingCode: string): Promise<PaymentStatusDto> {
    const res = await api.post<PaymentStatusDto>(
      `/api/payments/${encodeURIComponent(bookingCode)}/sync`,
    );
    return res.data;
  },
};
