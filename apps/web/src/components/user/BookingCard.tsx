'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Star } from 'lucide-react';
import { Badge } from '@aurora/ui/components/ui/badge';
import { Card } from '@aurora/ui/components/ui/card';
import { CATEGORY_LABELS, type SpaceReview } from '@/data/mockData';
import type { BookingItem, BookingStatus } from '@/data/mockBookings';

function formatCountdown(totalSeconds: number) {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

const STATUS_LABELS: Record<BookingStatus, string> = {
  CONFIRMED: 'Tiket Aktif',
  PENDING_PAYMENT: 'Menunggu Pembayaran',
  COMPLETED: 'Selesai',
  CANCELLED: 'Dibatalkan',
};

const STATUS_VARIANT: Record<
  BookingStatus,
  'success' | 'warning' | 'secondary' | 'destructive'
> = {
  CONFIRMED: 'success',
  PENDING_PAYMENT: 'warning',
  COMPLETED: 'secondary',
  CANCELLED: 'destructive',
};

interface BookingCardProps {
  booking: BookingItem;
  existingReview?: SpaceReview;
  holdSeconds: number;
  onViewTicket: (booking: BookingItem) => void;
  onPayNow: (booking: BookingItem) => void;
  onOpenReview: (booking: BookingItem) => void;
}

export function BookingCard({
  booking,
  existingReview,
  holdSeconds,
  onViewTicket,
  onPayNow,
  onOpenReview,
}: BookingCardProps) {
  return (
    <Card className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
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
            <Badge variant={STATUS_VARIANT[booking.status]}>
              {STATUS_LABELS[booking.status]}
            </Badge>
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
              Jadwal:{' '}
              <strong className="text-(--text-primary)">
                {booking.date}
              </strong>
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
          <div className="text-[11px] text-(--text-muted)">
            Total Pembayaran
          </div>
          <div className="text-base font-bold text-(--text-primary)">
            Rp {booking.totalPrice.toLocaleString('id-ID')}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {booking.status === 'CONFIRMED' && (
            <button
              type="button"
              onClick={() => onViewTicket(booking)}
              className="min-h-11 px-4 py-2 rounded-md bg-(--accent-primary) hover:bg-(--accent-hover) text-(--text-primary) text-xs font-semibold transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--text-primary)"
            >
              Lihat E-Ticket
            </button>
          )}

          {booking.status === 'PENDING_PAYMENT' && (
            <>
              <Badge variant="warning" className="font-mono-tabular px-2.5 py-1.5">
                Sisa {formatCountdown(holdSeconds)}
              </Badge>
              <button
                type="button"
                onClick={() => onPayNow(booking)}
                className="min-h-11 px-4 py-2 rounded-md bg-(--accent-primary) hover:bg-(--accent-hover) text-(--text-primary) text-xs font-semibold transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--text-primary)"
              >
                Bayar Sekarang
              </button>
            </>
          )}

          {booking.status === 'COMPLETED' && (
            <>
              {existingReview ? (
                <Badge variant="warning" className="font-mono-tabular px-3 py-2">
                  <Star className="size-3.5 fill-current" aria-hidden="true" />
                  Diulas ({existingReview.rating}/5)
                </Badge>
              ) : (
                <button
                  type="button"
                  onClick={() => onOpenReview(booking)}
                  className="min-h-11 px-3.5 py-2 rounded-md bg-(--accent-primary) hover:bg-(--accent-hover) text-(--text-primary) text-xs font-semibold transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--text-primary)"
                >
                  Beri Ulasan
                </button>
              )}
              <Link
                href={`/spaces/${booking.space.slug}`}
                className="min-h-11 inline-flex items-center px-3.5 py-2 rounded-md border border-(--border-subtle) bg-(--bg-surface) hover:bg-(--bg-subtle) text-xs font-medium text-(--text-primary) transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--text-primary)"
              >
                Pesan Lagi
              </Link>
            </>
          )}

          {booking.status === 'CANCELLED' && (
            <Link
              href={`/spaces/${booking.space.slug}`}
              className="min-h-11 inline-flex items-center px-3.5 py-2 rounded-md border border-(--border-subtle) bg-(--bg-surface) hover:bg-(--bg-subtle) text-xs font-medium text-(--text-primary) transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--text-primary)"
            >
              Pesan Lagi
            </Link>
          )}
        </div>
      </div>
    </Card>
  );
}
