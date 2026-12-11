"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { EmptyState } from "@aurora/ui/components/data-state";
import { Badge } from "@aurora/ui/components/ui/badge";
import { toast } from "@aurora/ui/components/ui/toast";
import { BookingCard } from "@/components/user/BookingCard";
import { CustomerSummaryCards } from "@/components/user/CustomerSummaryCards";
import { ETicketDialog } from "@/components/user/ETicketDialog";
import { ReviewModalDialog } from "@/components/user/ReviewModalDialog";
import type { SpaceReview } from "@/data/mockData";
import {
  MOCK_BOOKINGS,
  MOCK_CUSTOMER,
  type BookingItem,
} from "@/data/mockBookings";

type TabFilter = "ALL" | "CONFIRMED" | "PENDING_PAYMENT" | "HISTORY";

export default function CustomerDashboardPage() {
  const [activeTab, setActiveTab] = useState<TabFilter>("ALL");
  const [selectedTicket, setSelectedTicket] = useState<BookingItem | null>(
    null,
  );
  const [reviewTarget, setReviewTarget] = useState<BookingItem | null>(null);
  const [submittedReviews, setSubmittedReviews] = useState<
    Record<string, SpaceReview>
  >(() => {
    if (typeof window === "undefined") return {};
    try {
      const saved = localStorage.getItem("aurora_custom_reviews");
      if (saved) {
        const parsed = JSON.parse(saved) as SpaceReview[];
        const mapped: Record<string, SpaceReview> = {};
        for (const rev of parsed) {
          mapped[rev.bookingCode] = rev;
        }
        return mapped;
      }
    } catch {
      // Abaikan jika storage tidak tersedia
    }
    return {};
  });
  const [holdSeconds, setHoldSeconds] = useState<number>(745);

  useEffect(() => {
    const timer = setInterval(() => {
      setHoldSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleSubmitReview = (
    booking: BookingItem,
    rating: number,
    comment: string,
  ) => {
    const newReview: SpaceReview = {
      id: `rev-${Date.now()}`,
      spaceSlug: booking.space.slug,
      bookingCode: booking.bookingCode,
      authorName: MOCK_CUSTOMER.name,
      rating,
      comment,
      createdAt: "Baru saja",
      verifiedBooking: true,
    };

    const nextMap = {
      ...submittedReviews,
      [booking.bookingCode]: newReview,
    };
    setSubmittedReviews(nextMap);

    try {
      localStorage.setItem(
        "aurora_custom_reviews",
        JSON.stringify(Object.values(nextMap)),
      );
    } catch {
      // Abaikan jika storage penuh
    }

    setReviewTarget(null);
    toast.success(`Ulasan untuk ${booking.space.name} berhasil disimpan.`);
  };

  const handlePayNow = (booking: BookingItem) => {
    toast.info(
      `[DATA SIMULASI] Pembayaran untuk #${booking.bookingCode} (${booking.space.name}) belum terhubung ke payment gateway.`,
    );
  };

  const activeCount = MOCK_BOOKINGS.filter(
    (b) => b.status === "CONFIRMED",
  ).length;
  const pendingCount = MOCK_BOOKINGS.filter(
    (b) => b.status === "PENDING_PAYMENT",
  ).length;
  const completedCount = MOCK_BOOKINGS.filter(
    (b) => b.status === "COMPLETED" || b.status === "CANCELLED",
  ).length;

  const filteredBookings = MOCK_BOOKINGS.filter((booking) => {
    if (activeTab === "ALL") return true;
    if (activeTab === "CONFIRMED") return booking.status === "CONFIRMED";
    if (activeTab === "PENDING_PAYMENT")
      return booking.status === "PENDING_PAYMENT";
    return booking.status === "COMPLETED" || booking.status === "CANCELLED";
  });

  return (
    <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
      {/* Header Profil & Aksi Cepat */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-(--border-subtle)">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-(--text-muted)">
              Dashboard Penyewa • {MOCK_CUSTOMER.email}
            </span>
            <Badge variant="outline" className="font-medium">
              [DATA SIMULASI] Belum terhubung ke API
            </Badge>
          </div>
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-(--text-primary) mt-1">
            Halo, {MOCK_CUSTOMER.name}
          </h1>
          <p className="text-[13px] text-(--text-muted) mt-0.5">
            Kelola E-Ticket aktif, selesaikan pembayaran slot terkunci, atau
            tulis ulasan sesi selesai.
          </p>
        </div>

        <Link
          href="/spaces"
          className="min-h-11 inline-flex items-center gap-1.5 self-start md:self-auto px-4 py-2.5 rounded-md bg-(--accent-primary) hover:bg-(--accent-hover) text-(--text-primary) text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--text-primary)"
        >
          <Plus className="size-4" aria-hidden="true" />
          Pesan Ruangan Baru
        </Link>
      </div>

      {/* Ringkasan Status */}
      <CustomerSummaryCards
        pendingCount={pendingCount}
        activeCount={activeCount}
        completedCount={completedCount}
      />

      {/* Filter Tab & Daftar Pesanan */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-center gap-2 border-b border-(--border-subtle) pb-3">
          {(
            [
              { id: "ALL", label: `Semua (${MOCK_BOOKINGS.length})` },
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

        {filteredBookings.length === 0 ? (
          <EmptyState
            title="Belum ada pesanan pada kategori ini"
            description="Jelajahi katalog ruang rapat, coworking space, dan studio musik yang tersedia."
            action={
              <Link
                href="/spaces"
                className="min-h-11 inline-flex items-center px-4 py-2 rounded-md bg-(--accent-primary) hover:bg-(--accent-hover) text-(--text-primary) text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--text-primary)"
              >
                Cari Ruangan Sekarang
              </Link>
            }
          />
        ) : (
          <div className="space-y-4">
            {filteredBookings.map((booking) => (
              <BookingCard
                key={booking.id}
                booking={booking}
                existingReview={submittedReviews[booking.bookingCode]}
                holdSeconds={holdSeconds}
                onViewTicket={setSelectedTicket}
                onPayNow={handlePayNow}
                onOpenReview={setReviewTarget}
              />
            ))}
          </div>
        )}
      </section>

      <ETicketDialog
        ticket={selectedTicket}
        customerName={MOCK_CUSTOMER.name}
        onOpenChange={(open) => {
          if (!open) setSelectedTicket(null);
        }}
      />

      <ReviewModalDialog
        booking={reviewTarget}
        onOpenChange={(open) => {
          if (!open) setReviewTarget(null);
        }}
        onSubmitReview={handleSubmitReview}
      />
    </main>
  );
}
