"use client";

import { toast } from "@aurora/ui/components/ui/toast";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  bookingsService,
  type MyBookingsQuery,
} from "@/service/bookings.service";

export function useMyBookings(queryParams?: MyBookingsQuery, enabled = true) {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["bookings", "me", queryParams ?? {}],
    queryFn: () => bookingsService.getMyBookings(queryParams),
    enabled,
  });

  const cancelMutation = useMutation({
    mutationFn: (bookingId: string) => bookingsService.cancelBooking(bookingId),
    onSuccess: () => {
      toast.success("Booking berhasil dibatalkan.");
      void queryClient.invalidateQueries({ queryKey: ["bookings"] });
      void queryClient.invalidateQueries({
        queryKey: ["spaces", "availability"],
      });
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : "Gagal membatalkan booking.",
      );
    },
  });

  const items = query.data?.items ?? [];

  return {
    data: items,
    pagination: query.data?.pagination,
    loading: query.isLoading,
    isFetching: query.isFetching,
    error: query.error instanceof Error ? query.error.message : null,
    empty: !query.isLoading && !query.error && items.length === 0,
    refetch: query.refetch,
    cancelBooking: cancelMutation.mutateAsync,
    isCancelling: cancelMutation.isPending,
  };
}
