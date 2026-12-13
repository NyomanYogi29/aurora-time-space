"use client";

import { useEffect, useRef } from "react";
import type { BookingStatus, ETicketDto, PaymentStatusDto } from "@aurora/types";
import { toast } from "@aurora/ui/components/ui/toast";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { paymentsService } from "@/service/payments.service";

const TERMINAL_STATUSES = new Set<BookingStatus>([
  "CONFIRMED",
  "COMPLETED",
  "CANCELLED",
  "EXPIRED",
]);

export interface UsePaymentWatcherOptions {
  enabled?: boolean;
  intervalMs?: number;
  onConfirmed?: (eTicket: ETicketDto, status: PaymentStatusDto) => void;
}

export function usePaymentWatcher(
  bookingCode: string | null | undefined,
  options: UsePaymentWatcherOptions = {},
) {
  const { enabled = true, intervalMs = 4000, onConfirmed } = options;
  const queryClient = useQueryClient();
  const notifiedCodeRef = useRef<string | null>(null);

  const query = useQuery({
    queryKey: ["payments", "status", bookingCode ?? ""],
    queryFn: () => paymentsService.getPaymentStatus(bookingCode as string),
    enabled: Boolean(bookingCode) && enabled,
    refetchInterval: (q) => {
      const status = q.state.data?.bookingStatus;
      if (status && TERMINAL_STATUSES.has(status)) {
        return false;
      }
      return intervalMs;
    },
    refetchOnWindowFocus: true,
  });

  const paymentStatus = query.data;

  useEffect(() => {
    if (
      !paymentStatus ||
      paymentStatus.bookingStatus !== "CONFIRMED" ||
      notifiedCodeRef.current === paymentStatus.bookingCode
    ) {
      return;
    }

    notifiedCodeRef.current = paymentStatus.bookingCode;
    toast.success(
      `Pembayaran ${paymentStatus.bookingCode} berhasil dikonfirmasi! E-Ticket siap.`,
    );

    void queryClient.invalidateQueries({ queryKey: ["bookings"] });
    void queryClient.invalidateQueries({
      queryKey: ["spaces", "availability"],
    });

    if (paymentStatus.eTicket && onConfirmed) {
      onConfirmed(paymentStatus.eTicket, paymentStatus);
    }
  }, [paymentStatus, onConfirmed, queryClient]);

  return {
    data: paymentStatus ?? null,
    eTicket: paymentStatus?.eTicket ?? null,
    isConfirmed: paymentStatus?.bookingStatus === "CONFIRMED",
    loading: query.isLoading,
    error: query.error instanceof Error ? query.error.message : null,
    refetch: query.refetch,
  };
}
