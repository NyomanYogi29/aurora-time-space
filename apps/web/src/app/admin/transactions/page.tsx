'use client';

import { useState } from 'react';
import { MOCK_REVIEWS, type SpaceReview } from '@/data/mockData';
import { INITIAL_VENDOR_BOOKINGS } from '@/data/mockOperations';

export default function AdminTransactionsAndReviewsPage() {
  const [activeSection, setActiveSection] = useState<'TRANSACTIONS' | 'REVIEWS'>('TRANSACTIONS');
  const [reviews, setReviews] = useState<SpaceReview[]>(() => {
    if (typeof window === 'undefined') return MOCK_REVIEWS;
    try {
      const saved = localStorage.getItem('aurora_custom_reviews');
      if (saved) {
        const parsed = JSON.parse(saved) as SpaceReview[];
        return [...parsed, ...MOCK_REVIEWS];
      }
    } catch {
      // Abaikan jika storage tidak tersedia
    }
    return MOCK_REVIEWS;
  });

  const handleDeleteReview = (reviewId: string) => {
    setReviews((prev) => prev.filter((r) => r.id !== reviewId));
  };

  const validBookings = INITIAL_VENDOR_BOOKINGS.filter((b) => b.status !== 'CANCELLED');
  const totalGMV = validBookings.reduce((sum, b) => sum + b.totalPrice, 0);
  const platformRevenue = Math.round(totalGMV * 0.05);

  return (
    <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
      {/* Header */}
      <div className="pb-6 border-b border-(--border-subtle)">
        <h1 className="text-2xl font-bold tracking-[-0.02em] text-(--text-primary)">
          Monitoring Transaksi &amp; Moderasi Ulasan
        </h1>
        <p className="text-[13px] text-(--text-muted) mt-0.5">
          Awasi arus transaksi lintas venue, pendapatan komisi platform, serta kualitas ulasan penyewa.
        </p>
      </div>

      {/* Ringkasan */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-lg border border-(--border-subtle) bg-(--bg-surface)">
          <div className="text-xs text-(--text-muted)">Volume Transaksi Lintas Venue</div>
          <div className="text-2xl font-bold font-mono-tabular text-(--text-primary) mt-1">
            Rp {totalGMV.toLocaleString('id-ID')}
          </div>
        </div>

        <div className="p-5 rounded-lg border border-(--border-subtle) bg-(--bg-surface)">
          <div className="text-xs text-(--text-muted)">Komisi Platform (5%)</div>
          <div className="text-2xl font-bold font-mono-tabular text-(--status-success-text) mt-1">
            Rp {platformRevenue.toLocaleString('id-ID')}
          </div>
        </div>

        <div className="p-5 rounded-lg border border-(--border-subtle) bg-(--bg-surface)">
          <div className="text-xs text-(--text-muted)">Total Ulasan Terverifikasi</div>
          <div className="text-2xl font-bold font-mono-tabular text-(--text-primary) mt-1">
            {reviews.length} <span className="text-xs font-normal text-(--text-muted)">ulasan</span>
          </div>
        </div>
      </section>

      {/* Switcher Sub-Halaman */}
      <div className="flex items-center gap-2 border-b border-(--border-subtle) pb-3">
        <button
          type="button"
          onClick={() => setActiveSection('TRANSACTIONS')}
          className={`px-4 py-2 rounded-md text-xs font-semibold cursor-pointer ${
            activeSection === 'TRANSACTIONS'
              ? 'bg-(--text-primary) text-(--bg-surface)'
              : 'bg-(--bg-subtle) text-(--text-secondary)'
          }`}
        >
          Log Transaksi ({INITIAL_VENDOR_BOOKINGS.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveSection('REVIEWS')}
          className={`px-4 py-2 rounded-md text-xs font-semibold cursor-pointer ${
            activeSection === 'REVIEWS'
              ? 'bg-(--text-primary) text-(--bg-surface)'
              : 'bg-(--bg-subtle) text-(--text-secondary)'
          }`}
        >
          Moderasi Ulasan ({reviews.length})
        </button>
      </div>

      {activeSection === 'TRANSACTIONS' ? (
        <section className="rounded-lg border border-(--border-subtle) bg-(--bg-surface) overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-(--border-subtle) bg-(--bg-subtle) text-(--text-muted)">
                <th className="py-3 px-4 font-semibold">Kode Booking</th>
                <th className="py-3 px-4 font-semibold">Penyewa</th>
                <th className="py-3 px-4 font-semibold">Ruangan &amp; Jadwal</th>
                <th className="py-3 px-4 font-semibold">Total Bayar</th>
                <th className="py-3 px-4 font-semibold">Komisi (5%)</th>
                <th className="py-3 px-4 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-(--border-subtle)">
              {INITIAL_VENDOR_BOOKINGS.map((trx) => {
                const fee = trx.status === 'CANCELLED' ? 0 : Math.round(trx.totalPrice * 0.05);
                return (
                  <tr key={trx.id} className="hover:bg-(--bg-subtle)/50">
                    <td className="py-3.5 px-4 font-mono-tabular font-bold text-(--text-primary)">
                      #{trx.bookingCode}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-medium text-(--text-primary)">{trx.customerName}</div>
                      <div className="text-(--text-muted)">{trx.customerEmail}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-(--text-primary)">{trx.spaceName}</div>
                      <div className="font-mono-tabular text-(--text-muted)">
                        {trx.date} • {trx.timeSlot}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-mono-tabular font-semibold text-(--text-primary)">
                      Rp {trx.totalPrice.toLocaleString('id-ID')}
                    </td>
                    <td className="py-3.5 px-4 font-mono-tabular text-(--status-success-text)">
                      Rp {fee.toLocaleString('id-ID')}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2 py-0.5 rounded font-semibold ${
                          trx.status === 'CONFIRMED'
                            ? 'bg-(--status-success-bg) text-(--status-success-text)'
                            : trx.status === 'PENDING_PAYMENT'
                              ? 'bg-amber-500/15 text-amber-800'
                              : trx.status === 'COMPLETED'
                                ? 'bg-(--bg-subtle) text-(--text-secondary)'
                                : 'bg-(--status-danger-bg) text-(--status-danger-text)'
                        }`}
                      >
                        {trx.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>
      ) : (
        <section className="space-y-3">
          {reviews.map((rev) => (
            <article
              key={rev.id}
              className="p-5 rounded-lg border border-(--border-subtle) bg-(--bg-surface) flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-(--text-primary)">{rev.authorName}</span>
                  <span className="font-mono-tabular text-[11px] text-(--text-muted)">
                    • #{rev.bookingCode}
                  </span>
                  <span className="text-xs font-mono-tabular text-amber-600 font-semibold">
                    {'★'.repeat(rev.rating)}
                  </span>
                  <span className="text-[11px] text-(--text-muted)">({rev.createdAt})</span>
                </div>

                <div className="text-[11px] font-medium text-(--text-secondary)">
                  Ruangan: {rev.spaceSlug}
                </div>

                <p className="text-xs text-(--text-primary) leading-relaxed max-w-3xl">
                  {rev.comment}
                </p>
              </div>

              <button
                type="button"
                onClick={() => handleDeleteReview(rev.id)}
                className="self-start sm:self-center px-3 py-1.5 rounded bg-(--status-danger-bg) text-(--status-danger-text) text-xs font-semibold cursor-pointer shrink-0"
              >
                Hapus Ulasan
              </button>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}