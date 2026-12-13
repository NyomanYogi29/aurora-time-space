"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { BookingDto } from "@aurora/types";
import { DataState, EmptyState } from "@aurora/ui/components/data-state";
import { Skeleton } from "@aurora/ui/components/ui/skeleton";
import { toast } from "@aurora/ui/components/ui/toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { BookingCard } from "@/components/user/BookingCard";
import { CustomerSummaryCards } from "@/components/user/CustomerSummaryCards";
import { ETicketDialog } from "@/components/user/ETicketDialog";
import { ReviewModalDialog } from "@/components/user/ReviewModalDialog";
import { useAuth } from "@/hooks/useAuth";
import { useMyBookings } from "@/hooks/useMyBookings";
import { usePaymentWatcher } from "@/hooks/usePaymentWatcher";
import { bookingsService } from "@/service/bookings.service";

type TabFilter = "ALL" | "CONFIRMED" | "PENDING_PAYMENT" | "HISTORY";

export default function CustomerDashboardPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user, isLoading: authLoading, isAuthenticated } = useAuth();

  const [activeTab, setActiveTab] = useState<TabFilter>("ALL");
  const [selectedTicket, setSelectedTicket] = useState<BookingDto | null>(null);
  const [reviewTarget, setReviewTarget] = useState<BookingDto | null>(null);
  const [reviewedIds, setReviewedIds] = useState<Record<string, boolean>>({});
  const [watchingBookingCode, setWatchingBookingCode] = useState<string | null>(
    null,
  );
  const [nowMs, setNowMs] = useState<number>(0);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.replace("/login?redirect=/dashboard");
    }
  }, [authLoading, isAuthenticated, router]);

  useEffect(() => {
    const initial = setTimeout(() => {
      setNowMs(Date.now());
    }, 0);
    const timer = setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => {
      clearTimeout(initial);
      clearInterval(timer);
    };
  }, []);

  const {
    data: bookings,
    loading,
    error,
    refetch,
    cancelBooking,
    isCancelling,
  } = useMyBookings({ per_page: 50 }, isAuthenticated);

  usePaymentWatcher(watchingBookingCode, {
    enabled: Boolean(watchingBookingCode),
    onConfirmed: () => {
      setWatchingBookingCode(null);
      void refetch();
    },
  });

  const reviewMutation = useMutation({
    mutationFn: (payload: {
      bookingId: string;
      rating: number;
      comment: string;
    }) => bookingsService.createReview(payload),
    onSuccess: (_res, variables) => {
      setReviewedIds((prev) => ({ ...prev, [variables.bookingId]: true }));
      setReviewTarget(null);
      toast.success("Ulasan Anda berhasil disimpan. Terima kasih!");
      void queryClient.invalidateQueries({ queryKey: ["bookings"] });
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : "Gagal menyimpan ulasan.",
      );
    },
  });

  const handleSubmitReview = async (
    booking: BookingDto,
    rating: number,
    comment: string,
  ) => {
    await reviewMutation.mutateAsync({
      bookingId: booking.id,
      rating,
      comment,
    });
  };

  const handlePayNow = (booking: BookingDto) => {
    setWatchingBookingCode(booking.bookingCode);

    if (
      booking.snapToken &&
      typeof window !== "undefined" &&
      (window as unknown as { snap?: { pay: (token: string) => void } }).snap
    ) {
      (window as unknown as { snap: { pay: (token: string) => void } }).snap.pay(
        booking.snapToken,
      );
      return;
    }

    if (booking.paymentUrl) {
      window.open(booking.paymentUrl, "_blank", "noopener,noreferrer");
      toast.info(
        `Silakan selesaikan pembayaran #${booking.bookingCode} di tab Midtrans.`,
      );
      return;
    }

    toast.error("Tautan pembayaran Midtrans tidak tersedia untuk booking ini.");
  };

  const handleCancelBooking = async (booking: BookingDto) => {
    await cancelBooking(booking.id);
  };

  const activeCount = bookings.filter((b) => b.status === "CONFIRMED").length;
  const pendingCount = bookings.filter(
    (b) => b.status === "PENDING_PAYMENT" || b.status === "LOCKED",
  ).length;
  const completedCount = bookings.filter(
    (b) =>
      b.status === "COMPLETED" ||
      b.status === "CANCELLED" ||
      b.status === "EXPIRED",
  ).length;

  const filteredBookings = bookings.filter((booking) => {
    if (activeTab === "ALL") return true;
    if (activeTab === "CONFIRMED") return booking.status === "CONFIRMED";
    if (activeTab === "PENDING_PAYMENT") {
      return booking.status === "PENDING_PAYMENT" || booking.status === "LOCKED";
    }
    return (
      booking.status === "COMPLETED" ||
      booking.status === "CANCELLED" ||
      booking.status === "EXPIRED"
    );
  });

  if (authLoading || !isAuthenticated) {
    return (
      <main className="max-w-7xl mx-auto px-6 py-8 space-y-6">
        <Skeleton className="h-12 w-72 rounded" />
        <Skeleton className="h-32 w-full rounded-lg" />
      </main>
    );
  }

  return (
    <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-(--border-subtle)">
        <div>
          <span className="text-xs font-medium text-(--text-muted)">
            Dashboard Penyewa • {user?.email}
          </span>
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-(--text-primary) mt-1">
            Halo, {user?.name ?? "Pengguna"}
          </h1>
          <p className="text-[13px] text-(--text-muted) mt-0.5">
            Kelola E-Ticket aktif, selesaikan pembayaran slot terkunci, atau
            tulis ulasan sesi selesai.
          </p>
        </div>

        <Link
          href="/spaces"
          className="min-h-11 inline-flex items-center gap-1.5 self-start md:self-auto px-4 py-2.5 rounded-md bg-(--accent-primary) hover:bg-(--accent-hover) text-(--accent-contrast) text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--text-primary)"
        >
          <Plus className="size-4" aria-hidden="true" />
          Pesan Ruangan Baru
        </Link>
      </div>

      <CustomerSummaryCards
        pendingCount={pendingCount}
        activeCount={activeCount}
        completedCount={completedCount}
      />

      <section className="space-y-5">
        <div className="flex flex-wrap items-center gap-2 border-b border-(--border-subtle) pb-3">
          {(
            [
              { id: "ALL", label: `Semua (${bookings.length})` },
              { id: "CONFIRMED", label: `Tiket Aktif (${activeCount})` },
              {
                id: "PENDING_PAYMENT",
                label: `Menunggu Bayar (${pendingCount})`,
              },
              { id: "HISTORY", label: `Riwayat (${completedCount})` },
            ] as const
          ).map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-11 px-3.5 py-2 rounded-md text-[13px] font-medium transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--text-primary) ${
                  isActive
                    ? "bg-(--text-primary) text-(--bg-surface)"
                    : "bg-(--bg-subtle) text-(--text-secondary) hover:text-(--text-primary)"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <DataState
          isLoading={loading}
          isError={Boolean(error)}
          error={error}
          data={filteredBookings}
          isEmpty={(items) => items.length === 0}
          onRetry={() => void refetch()}
          loadingFallback={
            <div className="space-y-4">
              {Array.from({ length: 3 }).map((_, idx) => (
                <Skeleton key={idx} className="h-32 w-full rounded-lg" />
              ))}
            </div>
          }
          emptyFallback={
            <EmptyState
              title="Belum ada pesanan pada kategori ini"
              description="Jelajahi katalog ruang rapat, coworking space, dan studio musik yang tersedia."
              action={
                <Link
                  href="/spaces"
                  className="min-h-11 inline-flex items-center px-4 py-2 rounded-md bg-(--accent-primary) hover:bg-(--accent-hover) text-(--accent-contrast) text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--text-primary)"
                >
                  Cari Ruangan Sekarang
                </Link>
              }
            />
          }
        >
          {(items) => (
            <div className="space-y-4">
              {items.map((booking) => (
                <BookingCard
                  key={booking.id}
                  booking={booking}
                  nowMs={nowMs}
                  hasReviewed={Boolean(reviewedIds[booking.id])}
                  isCancelling={isCancelling}
                  onViewTicket={setSelectedTicket}
                  onPayNow={handlePayNow}
                  onCancel={handleCancelBooking}
                  onOpenReview={setReviewTarget}
                />
              ))}
            </div>
          )}
        </DataState>
      </section>

      <ETicketDialog
        ticket={selectedTicket}
        customerName={user?.name ?? "Penyewa"}
        onOpenChange={(open) => {
          if (!open) setSelectedTicket(null);
        }}
      />

      <ReviewModalDialog
        booking={reviewTarget}
        isSubmitting={reviewMutation.isPending}
        onOpenChange={(open) => {
          if (!open) setReviewTarget(null);
        }}
        onSubmitReview={handleSubmitReview}
      />
    </main>
  );
}
