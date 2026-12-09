'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { CATEGORY_LABELS, type SpaceReview } from '@/data/mockData';
import {
  MOCK_BOOKINGS,
  MOCK_CUSTOMER,
  type BookingItem,
  type BookingStatus,
} from '@/data/mockBookings';

type TabFilter = 'ALL' | 'CONFIRMED' | 'PENDING_PAYMENT' | 'HISTORY';

function formatCountdown(totalSeconds: number) {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function StatusBadge({ status }: { status: BookingStatus }) {
  if (status === 'CONFIRMED') {
    return (
      <span className="px-2.5 py-0.5 rounded-md bg-(--status-success-bg) text-(--status-success-text) text-xs font-semibold">
        Tiket Aktif
      </span>
    );
  }
  if (status === 'PENDING_PAYMENT') {
    return (
      <span className="px-2.5 py-0.5 rounded-md bg-amber-500/15 text-amber-700 text-xs font-semibold">
        Menunggu Pembayaran
      </span>
    );
  }
  if (status === 'COMPLETED') {
    return (
      <span className="px-2.5 py-0.5 rounded-md bg-(--bg-subtle) text-(--text-secondary) text-xs font-medium">
        Selesai
      </span>
    );
  }
  return (
    <span className="px-2.5 py-0.5 rounded-md bg-red-500/15 text-red-700 text-xs font-medium">
      Dibatalkan
    </span>
  );
}

export default function CustomerDashboardPage() {
  const [activeTab, setActiveTab] = useState<TabFilter>('ALL');
  const [selectedTicket, setSelectedTicket] = useState<BookingItem | null>(null);
  const [reviewTarget, setReviewTarget] = useState<BookingItem | null>(null);
  const [ratingInput, setRatingInput] = useState<number>(5);
  const [commentInput, setCommentInput] = useState<string>('');
  const [submittedReviews, setSubmittedReviews] = useState<Record<string, SpaceReview>>(() => {
    if (typeof window === 'undefined') return {};
    try {
      const saved = localStorage.getItem('aurora_custom_reviews');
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

  const openReviewModal = (booking: BookingItem) => {
    setReviewTarget(booking);
    setRatingInput(5);
    setCommentInput('');
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewTarget || !commentInput.trim()) return;

    const newReview: SpaceReview = {
      id: `rev-${Date.now()}`,
      spaceSlug: reviewTarget.space.slug,
      bookingCode: reviewTarget.bookingCode,
      authorName: MOCK_CUSTOMER.name,
      rating: ratingInput,
      comment: commentInput.trim(),
      createdAt: 'Baru saja',
      verifiedBooking: true,
    };

    const nextMap = { ...submittedReviews, [reviewTarget.bookingCode]: newReview };
    setSubmittedReviews(nextMap);

    try {
      localStorage.setItem('aurora_custom_reviews', JSON.stringify(Object.values(nextMap)));
    } catch {
      // Abaikan jika storage penuh
    }

    setReviewTarget(null);
  };

  const activeCount = MOCK_BOOKINGS.filter((b) => b.status === 'CONFIRMED').length;
  const pendingCount = MOCK_BOOKINGS.filter((b) => b.status === 'PENDING_PAYMENT').length;
  const completedCount = MOCK_BOOKINGS.filter(
    (b) => b.status === 'COMPLETED' || b.status === 'CANCELLED'
  ).length;

  const filteredBookings = MOCK_BOOKINGS.filter((booking) => {
    if (activeTab === 'ALL') return true;
    if (activeTab === 'CONFIRMED') return booking.status === 'CONFIRMED';
    if (activeTab === 'PENDING_PAYMENT') return booking.status === 'PENDING_PAYMENT';
    return booking.status === 'COMPLETED' || booking.status === 'CANCELLED';
  });

  return (
    <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
      {/* Header Profil & Aksi Cepat */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-(--border-subtle)">
        <div>
          <span className="text-xs font-medium text-(--text-muted)">
            Dashboard Penyewa • {MOCK_CUSTOMER.email}
          </span>
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-(--text-primary) mt-1">
            Halo, {MOCK_CUSTOMER.name}
          </h1>
          <p className="text-[13px] text-(--text-muted) mt-0.5">
            Kelola E-Ticket aktif, selesaikan pembayaran slot terkunci, atau tulis ulasan sesi selesai.
          </p>
        </div>

        <Link
          href="/spaces"
          className="self-start md:self-auto px-4 py-2.5 rounded-md bg-(--accent-primary) hover:bg-(--accent-hover) text-(--accent-contrast) text-sm font-semibold transition"
        >
          + Pesan Ruangan Baru
        </Link>
      </div>

      {/* Ringkasan Status */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-lg border border-(--border-subtle) bg-(--bg-surface)">
          <div className="text-xs text-(--text-muted)">E-Ticket Siap Digunakan</div>
          <div className="text-2xl font-bold font-mono-tabular text-(--text-primary) mt-1">
            {activeCount} <span className="text-xs font-normal text-(--text-muted)">sesi</span>
          </div>
        </div>

        <div className="p-5 rounded-lg border border-(--border-subtle) bg-(--bg-surface)">
          <div className="text-xs text-(--text-muted)">Menunggu Pembayaran</div>
          <div className="text-2xl font-bold font-mono-tabular text-(--text-primary) mt-1">
            {pendingCount} <span className="text-xs font-normal text-(--text-muted)">pesanan</span>
          </div>
        </div>

        <div className="p-5 rounded-lg border border-(--border-subtle) bg-(--bg-surface)">
          <div className="text-xs text-(--text-muted)">Riwayat Sesi Selesai</div>
          <div className="text-2xl font-bold font-mono-tabular text-(--text-primary) mt-1">
            {completedCount} <span className="text-xs font-normal text-(--text-muted)">sesi</span>
          </div>
        </div>
      </section>

      {/* Filter Tab */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-center gap-2 border-b border-(--border-subtle) pb-3">
          {(
            [
              { id: 'ALL', label: `Semua (${MOCK_BOOKINGS.length})` },
              { id: 'CONFIRMED', label: `Tiket Aktif (${activeCount})` },
              { id: 'PENDING_PAYMENT', label: `Menunggu Bayar (${pendingCount})` },
              { id: 'HISTORY', label: `Riwayat (${completedCount})` },
            ] as const
          ).map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-1.5 rounded-md text-[13px] font-medium transition cursor-pointer ${
                  isActive
                    ? 'bg-(--text-primary) text-(--bg-surface)'
                    : 'bg-(--bg-subtle) text-(--text-secondary) hover:text-(--text-primary)'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Daftar Pesanan */}
        {filteredBookings.length === 0 ? (
          <div className="p-10 rounded-lg border border-(--border-subtle) bg-(--bg-surface) text-center space-y-3">
            <h2 className="text-base font-semibold text-(--text-primary)">
              Belum ada pesanan pada kategori ini
            </h2>
            <p className="text-sm text-(--text-muted)">
              Jelajahi katalog ruang rapat, coworking space, dan studio musik yang tersedia.
            </p>
            <div className="pt-1">
              <Link
                href="/spaces"
                className="inline-block px-4 py-2 rounded-md bg-(--accent-primary) text-(--accent-contrast) text-xs font-semibold"
              >
                Cari Ruangan Sekarang
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredBookings.map((booking) => {
              const existingReview = submittedReviews[booking.bookingCode];

              return (
                <article
                  key={booking.id}
                  className="rounded-lg border border-(--border-subtle) bg-(--bg-surface) p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
                >
                  {/* Kiri: Foto & Detail Ruangan */}
                  <div className="flex flex-col sm:flex-row gap-4">
                    <div className="w-full sm:w-36 h-24 rounded-md border border-(--border-subtle) overflow-hidden bg-(--bg-subtle) relative shrink-0">
                      <Image
                        src={booking.space.primaryImage}
                        alt={booking.space.name}
                        fill
                        sizes="160px"
                        className="object-cover"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge status={booking.status} />
                        <span className="font-mono-tabular text-xs font-semibold text-(--text-muted)">
                          #{booking.bookingCode}
                        </span>
                        <span className="text-xs text-(--text-muted)">
                          • {CATEGORY_LABELS[booking.space.category]}
                        </span>
                      </div>

                      <h2 className="text-base font-semibold text-(--text-primary)">
                        {booking.space.name}
                      </h2>

                      <p className="text-[13px] text-(--text-secondary)">
                        {booking.space.venueName} • {booking.space.city}
                      </p>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-(--text-muted) pt-0.5">
                        <span>
                          Jadwal: <strong className="text-(--text-primary)">{booking.date}</strong>
                        </span>
                        <span className="font-mono-tabular">
                          Jam:{' '}
                          <strong className="text-(--text-primary)">
                            {booking.startTime} – {booking.endTime} WITA
                          </strong>{' '}
                          ({booking.durationHours} jam)
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Kanan: Total Biaya & Tombol Aksi */}
                  <div className="flex flex-row lg:flex-col items-center lg:items-end justify-between gap-3 pt-4 lg:pt-0 border-t lg:border-t-0 border-(--border-subtle) shrink-0">
                    <div className="lg:text-right font-mono-tabular">
                      <div className="text-[11px] text-(--text-muted)">Total Pembayaran</div>
                      <div className="text-base font-bold text-(--text-primary)">
                        Rp {booking.totalPrice.toLocaleString('id-ID')}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {booking.status === 'CONFIRMED' && (
                        <button
                          type="button"
                          onClick={() => setSelectedTicket(booking)}
                          className="px-4 py-2 rounded-md bg-(--accent-primary) hover:bg-(--accent-hover) text-(--accent-contrast) text-xs font-semibold transition cursor-pointer"
                        >
                          Lihat E-Ticket
                        </button>
                      )}

                      {booking.status === 'PENDING_PAYMENT' && (
                        <>
                          <span className="font-mono-tabular text-xs font-semibold text-amber-700 bg-amber-500/10 px-2.5 py-1.5 rounded-md">
                            Sisa {formatCountdown(holdSeconds)}
                          </span>
                          <Link
                            href={`/checkout/${booking.id}`}
                            className="px-4 py-2 rounded-md bg-(--accent-primary) hover:bg-(--accent-hover) text-(--accent-contrast) text-xs font-semibold transition"
                          >
                            Bayar Sekarang
                          </Link>
                        </>
                      )}

                      {booking.status === 'COMPLETED' && (
                        <>
                          {existingReview ? (
                            <span className="px-3 py-2 rounded-md bg-amber-500/15 text-amber-800 font-mono-tabular text-xs font-semibold">
                              ★ Diulas ({existingReview.rating}/5)
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => openReviewModal(booking)}
                              className="px-3.5 py-2 rounded-md bg-(--accent-primary) hover:bg-(--accent-hover) text-(--accent-contrast) text-xs font-semibold transition cursor-pointer"
                            >
                              Beri Ulasan
                            </button>
                          )}
                          <Link
                            href={`/spaces/${booking.space.slug}`}
                            className="px-3.5 py-2 rounded-md border border-(--border-subtle) bg-(--bg-surface) hover:bg-(--bg-subtle) text-xs font-medium text-(--text-primary) transition"
                          >
                            Pesan Lagi
                          </Link>
                        </>
                      )}

                      {booking.status === 'CANCELLED' && (
                        <Link
                          href={`/spaces/${booking.space.slug}`}
                          className="px-3.5 py-2 rounded-md border border-(--border-subtle) bg-(--bg-surface) hover:bg-(--bg-subtle) text-xs font-medium text-(--text-primary) transition"
                        >
                          Pesan Lagi
                        </Link>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Modal E-Ticket Check-in */}
      {selectedTicket && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={() => setSelectedTicket(null)}
        >
          <div
            className="w-full max-w-md rounded-lg border border-(--border-subtle) bg-(--bg-surface) p-6 space-y-5 shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-(--border-subtle) pb-4">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-(--status-success-text)">
                  E-Ticket Terkonfirmasi
                </span>
                <h3 className="text-lg font-bold text-(--text-primary) mt-0.5">
                  {selectedTicket.space.name}
                </h3>
                <p className="text-xs text-(--text-muted)">{selectedTicket.space.venueName}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTicket(null)}
                className="text-xs font-medium text-(--text-muted) hover:text-(--text-primary) px-2 py-1 cursor-pointer"
              >
                Tutup ✕
              </button>
            </div>

            <div className="p-4 rounded-lg bg-(--bg-subtle) border border-dashed border-(--border-subtle) text-center space-y-1">
              <div className="text-[11px] text-(--text-muted)">Kode Check-in Lokasi</div>
              <div className="text-2xl font-bold font-mono-tabular tracking-wider text-(--text-primary)">
                {selectedTicket.bookingCode}
              </div>
              <div className="text-[11px] text-(--text-muted)">
                Tunjukkan kode ini kepada petugas resepsionis saat tiba
              </div>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between">
                <span className="text-(--text-muted)">Nama Penyewa</span>
                <span className="font-medium text-(--text-primary)">{MOCK_CUSTOMER.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-(--text-muted)">Tanggal</span>
                <span className="font-medium text-(--text-primary)">{selectedTicket.date}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-(--text-muted)">Waktu Sewa</span>
                <span className="font-mono-tabular font-medium text-(--text-primary)">
                  {selectedTicket.startTime} – {selectedTicket.endTime} WITA
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-(--text-muted)">Alamat Lokasi</span>
                <span className="font-medium text-(--text-primary) text-right max-w-52">
                  {selectedTicket.space.address}, {selectedTicket.space.city}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-(--border-subtle)">
                <span className="text-(--text-muted)">Status Pembayaran</span>
                <span className="font-semibold text-(--status-success-text)">
                  Lunas ({selectedTicket.paymentMethod})
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSelectedTicket(null)}
              className="w-full py-2.5 rounded-md bg-(--text-primary) text-(--bg-surface) text-xs font-semibold cursor-pointer"
            >
              Selesai
            </button>
          </div>
        </div>
      )}

      {/* Modal Form Beri Ulasan (Verified Booking Review) */}
      {reviewTarget && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={() => setReviewTarget(null)}
        >
          <form
            onSubmit={handleSubmitReview}
            className="w-full max-w-md rounded-lg border border-(--border-subtle) bg-(--bg-surface) p-6 space-y-5 shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-(--border-subtle) pb-4">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-(--text-muted)">
                  Ulasan Sesi #{reviewTarget.bookingCode}
                </span>
                <h3 className="text-lg font-bold text-(--text-primary) mt-0.5">
                  {reviewTarget.space.name}
                </h3>
                <p className="text-xs text-(--text-muted)">{reviewTarget.date}</p>
              </div>
              <button
                type="button"
                onClick={() => setReviewTarget(null)}
                className="text-xs font-medium text-(--text-muted) hover:text-(--text-primary) px-2 py-1 cursor-pointer"
              >
                Tutup ✕
              </button>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-(--text-primary)">
                Penilaian Kualitas Ruangan &amp; Fasilitas
              </label>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRatingInput(star)}
                    className={`w-9 h-9 rounded-md border text-base font-bold transition cursor-pointer ${
                      star <= ratingInput
                        ? 'border-amber-400 bg-amber-500/15 text-amber-600'
                        : 'border-(--border-subtle) bg-(--bg-subtle) text-(--text-muted)'
                    }`}
                  >
                    ★
                  </button>
                ))}
                <span className="ml-2 font-mono-tabular text-xs font-semibold text-(--text-secondary)">
                  {ratingInput} / 5
                </span>
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="review-comment"
                className="block text-xs font-medium text-(--text-primary)"
              >
                Pengalaman Anda Menggunakan Ruangan
              </label>
              <textarea
                id="review-comment"
                rows={4}
                required
                value={commentInput}
                onChange={(e) => setCommentInput(e.target.value)}
                placeholder="Ceritakan kebersihan ruangan, kestabilan Wi-Fi, atau kelengkapan alat tambahan yang Anda gunakan..."
                className="w-full rounded-md border border-(--border-subtle) bg-(--bg-canvas) p-3 text-xs text-(--text-primary) placeholder:text-(--text-muted) focus:outline-none focus:border-(--accent-primary)"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setReviewTarget(null)}
                className="px-4 py-2 rounded-md border border-(--border-subtle) text-xs font-medium text-(--text-secondary) hover:text-(--text-primary) cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-md bg-(--accent-primary) hover:bg-(--accent-hover) text-(--accent-contrast) text-xs font-semibold cursor-pointer"
              >
                Kirim Ulasan
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}