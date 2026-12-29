"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import type { BookingDto } from "@aurora/types";
import { DataState, EmptyState } from "@aurora/ui/components/data-state";
import { Button, buttonVariants } from "@aurora/ui/components/ui/button";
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

const VALID_TABS = new Set<TabFilter>([
  "ALL",
  "CONFIRMED",
  "PENDING_PAYMENT",
  "HISTORY",
]);

function CustomerDashboardContent() {
  const t = useTranslations("userDashboard");
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const { user, isLoading: authLoading, isAuthenticated } = useAuth();

  const rawTab = searchParams.get("tab") as TabFilter | null;
  const activeTab: TabFilter =
    rawTab && VALID_TABS.has(rawTab) ? rawTab : "ALL";

  const handleSelectTab = (tab: TabFilter) => {
    const href = tab === "ALL" ? "/dashboard" : `/dashboard?tab=${tab}`;
    router.replace(href, { scroll: false });
  };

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
      toast.success(t("review.savedToast"));
      void queryClient.invalidateQueries({ queryKey: ["bookings"] });
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : t("review.errorToast"),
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
      toast.info(t("payment.openedTab", { code: booking.bookingCode }));
      return;
    }

    toast.error(t("payment.linkMissing"));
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold tracking-[-0.02em] text-foreground">
          {t("greeting", { name: user?.name ?? t("defaultName") })}
        </h1>

        <Link
          href="/spaces"
          className={buttonVariants({
            variant: "default",
            size: "lg",
            className: "self-start sm:self-auto font-semibold",
          })}
        >
          <Plus className="size-4" aria-hidden="true" />
          {t("newBooking")}
        </Link>
      </div>

      <CustomerSummaryCards
        pendingCount={pendingCount}
        activeCount={activeCount}
        completedCount={completedCount}
        onSelectTab={handleSelectTab}
      />

      <section className="space-y-5">
        <div className="flex flex-wrap items-center gap-2 border-b border-border pb-3">
          {(
            [
              { id: "ALL", label: t("tabs.all", { count: bookings.length }) },
              {
                id: "CONFIRMED",
                label: t("tabs.confirmed", { count: activeCount }),
              },
              {
                id: "PENDING_PAYMENT",
                label: t("tabs.pending", { count: pendingCount }),
              },
              {
                id: "HISTORY",
                label: t("tabs.history", { count: completedCount }),
              },
            ] as const
          ).map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <Button
                key={tab.id}
                type="button"
                variant={isActive ? "default" : "secondary"}
                size="sm"
                onClick={() => handleSelectTab(tab.id)}
                className={
                  isActive
                    ? "h-9 bg-foreground text-background hover:bg-foreground/90 cursor-pointer"
                    : "h-9 text-muted-foreground hover:text-foreground cursor-pointer"
                }
              >
                {tab.label}
              </Button>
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
              title={t("emptyTitle")}
              description={t("emptyDesc")}
              action={
                <Link
                  href="/spaces"
                  className="min-h-11 inline-flex items-center px-4 py-2 rounded-md bg-(--accent-primary) hover:bg-(--accent-hover) text-(--accent-contrast) text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--text-primary)"
                >
                  {t("findSpaces")}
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
        customerName={user?.name ?? t("defaultTenant")}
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

export default function CustomerDashboardPage() {
  return (
    <Suspense
      fallback={
        <main className="max-w-7xl mx-auto px-6 py-8 space-y-6">
          <Skeleton className="h-12 w-72 rounded" />
          <Skeleton className="h-32 w-full rounded-lg" />
        </main>
      }
    >
      <CustomerDashboardContent />
    </Suspense>
  );
}
