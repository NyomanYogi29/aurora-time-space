'use client';

import { useState } from 'react';
import { Star, Trash2 } from 'lucide-react';
import { EmptyState } from '@aurora/ui/components/data-state';
import { Badge } from '@aurora/ui/components/ui/badge';
import { Button } from '@aurora/ui/components/ui/button';
import { Card } from '@aurora/ui/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@aurora/ui/components/ui/table';
import { MOCK_REVIEWS, type SpaceReview } from '@/data/mockData';
import { INITIAL_VENDOR_BOOKINGS, type VendorBookingRecord } from '@/data/mockOperations';

const BOOKING_STATUS_LABELS: Record<VendorBookingRecord['status'], string> = {
  CONFIRMED: 'Terkonfirmasi',
  PENDING_PAYMENT: 'Menunggu Bayar',
  COMPLETED: 'Selesai',
  CANCELLED: 'Dibatalkan',
  EXPIRED: 'Kedaluwarsa',
};

const BOOKING_STATUS_VARIANT: Record<
  VendorBookingRecord['status'],
  'success' | 'warning' | 'secondary' | 'destructive'
> = {
  CONFIRMED: 'success',
  PENDING_PAYMENT: 'warning',
  COMPLETED: 'secondary',
  CANCELLED: 'destructive',
  EXPIRED: 'destructive',
};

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
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-(--border-subtle)">
        <div>
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-(--text-primary)">
            Monitoring Transaksi &amp; Moderasi Ulasan
          </h1>
          <p className="text-[13px] text-(--text-muted) mt-0.5">
            Awasi arus transaksi lintas venue, pendapatan komisi platform, serta kualitas ulasan penyewa.
          </p>
        </div>
        <Badge variant="outline" className="self-start md:self-auto px-2.5 py-1 font-medium">
          [DATA SIMULASI] Belum terhubung ke API
        </Badge>
      </div>

      {/* Ringkasan */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-5">
          <div className="text-xs text-(--text-muted)">Volume Transaksi Lintas Venue</div>
          <div className="text-2xl font-bold font-mono-tabular text-(--text-primary) mt-1">
            Rp {totalGMV.toLocaleString('id-ID')}
          </div>
        </Card>

        <Card className="p-5">
          <div className="text-xs text-(--text-muted)">Komisi Platform (5%)</div>
          <div className="text-2xl font-bold font-mono-tabular text-(--status-success-text) mt-1">
            Rp {platformRevenue.toLocaleString('id-ID')}
          </div>
        </Card>

        <Card className="p-5">
          <div className="text-xs text-(--text-muted)">Total Ulasan Terverifikasi</div>
          <div className="text-2xl font-bold font-mono-tabular text-(--text-primary) mt-1">
            {reviews.length} <span className="text-xs font-normal text-(--text-muted)">ulasan</span>
          </div>
        </Card>
      </section>

      {/* Switcher Sub-Halaman */}
      <div className="flex items-center gap-2 border-b border-(--border-subtle) pb-3">
        <Button
          type="button"
          size="sm"
          variant={activeSection === 'TRANSACTIONS' ? 'default' : 'secondary'}
          onClick={() => setActiveSection('TRANSACTIONS')}
          className={
            activeSection === 'TRANSACTIONS'
              ? 'bg-(--text-primary) text-(--bg-surface) hover:bg-(--text-primary)/90 min-h-9 text-xs font-semibold'
              : 'min-h-9 text-xs font-semibold'
          }
        >
          Log Transaksi ({INITIAL_VENDOR_BOOKINGS.length})
        </Button>
        <Button
          type="button"
          size="sm"
          variant={activeSection === 'REVIEWS' ? 'default' : 'secondary'}
          onClick={() => setActiveSection('REVIEWS')}
          className={
            activeSection === 'REVIEWS'
              ? 'bg-(--text-primary) text-(--bg-surface) hover:bg-(--text-primary)/90 min-h-9 text-xs font-semibold'
              : 'min-h-9 text-xs font-semibold'
          }
        >
          Moderasi Ulasan ({reviews.length})
        </Button>
      </div>

      {activeSection === 'TRANSACTIONS' ? (
        <section>
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Kode Booking</TableHead>
                <TableHead>Penyewa</TableHead>
                <TableHead>Ruangan &amp; Jadwal</TableHead>
                <TableHead>Total Bayar</TableHead>
                <TableHead>Komisi (5%)</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {INITIAL_VENDOR_BOOKINGS.map((trx) => {
                const fee = trx.status === 'CANCELLED' ? 0 : Math.round(trx.totalPrice * 0.05);
                return (
                  <TableRow key={trx.id}>
                    <TableCell className="font-mono-tabular font-bold text-(--text-primary)">
                      #{trx.bookingCode}
                    </TableCell>
                    <TableCell>
                      <div className="font-medium text-(--text-primary)">{trx.customerName}</div>
                      <div className="text-(--text-muted)">{trx.customerEmail}</div>
                    </TableCell>
                    <TableCell>
                      <div className="font-semibold text-(--text-primary)">{trx.spaceName}</div>
                      <div className="font-mono-tabular text-(--text-muted)">
                        {trx.date} • {trx.timeSlot}
                      </div>
                    </TableCell>
                    <TableCell className="font-mono-tabular font-semibold text-(--text-primary)">
                      Rp {trx.totalPrice.toLocaleString('id-ID')}
                    </TableCell>
                    <TableCell className="font-mono-tabular text-(--status-success-text)">
                      Rp {fee.toLocaleString('id-ID')}
                    </TableCell>
                    <TableCell>
                      <Badge variant={BOOKING_STATUS_VARIANT[trx.status]}>
                        {BOOKING_STATUS_LABELS[trx.status]}
                      </Badge>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </section>
      ) : (
        <section className="space-y-3">
          {reviews.length === 0 ? (
            <Card className="p-4">
              <EmptyState
                title="Belum ada ulasan tersisa."
                description="Semua ulasan pada daftar simulasi telah dihapus atau belum ada ulasan baru dari penyewa."
                action={
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setReviews(MOCK_REVIEWS)}
                  >
                    Muat Ulang Data Ulasan
                  </Button>
                }
              />
            </Card>
          ) : (
            reviews.map((rev) => (
              <Card
                key={rev.id}
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-(--text-primary)">{rev.authorName}</span>
                    <span className="font-mono-tabular text-[11px] text-(--text-muted)">
                      • #{rev.bookingCode}
                    </span>
                    <span
                      className="inline-flex items-center gap-0.5 text-(--status-warning-text)"
                      aria-label={`Rating ${rev.rating} dari 5`}
                    >
                      {Array.from({ length: rev.rating }).map((_, idx) => (
                        <Star
                          key={idx}
                          className="size-3.5 fill-current"
                          aria-hidden="true"
                        />
                      ))}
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

                <Button
                  type="button"
                  size="sm"
                  variant="destructive"
                  onClick={() => handleDeleteReview(rev.id)}
                  className="self-start sm:self-center bg-(--status-danger-bg) text-(--status-danger-text) hover:bg-(--status-danger-bg)/80 font-semibold text-xs shrink-0"
                >
                  <Trash2 className="size-3.5" aria-hidden="true" />
                  Hapus Ulasan
                </Button>
              </Card>
            ))
          )}
        </section>
      )}
    </main>
  );
}
