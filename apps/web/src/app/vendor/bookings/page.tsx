'use client';

import { useState } from 'react';
import { Search } from 'lucide-react';
import { EmptyState } from '@aurora/ui/components/data-state';
import { Badge } from '@aurora/ui/components/ui/badge';
import { Button } from '@aurora/ui/components/ui/button';
import { Card } from '@aurora/ui/components/ui/card';
import { Input } from '@aurora/ui/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@aurora/ui/components/ui/table';
import { CATEGORY_LABELS } from '@/data/mockData';
import { INITIAL_VENDOR_BOOKINGS, type VendorBookingRecord } from '@/data/mockOperations';

type FilterStatus = 'ALL' | VendorBookingRecord['status'];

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

export default function VendorBookingsPage() {
  const [statusFilter, setStatusFilter] = useState<FilterStatus>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredRecords = INITIAL_VENDOR_BOOKINGS.filter((rec) => {
    const matchStatus = statusFilter === 'ALL' ? true : rec.status === statusFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchQuery =
      !q ||
      rec.bookingCode.toLowerCase().includes(q) ||
      rec.customerName.toLowerCase().includes(q) ||
      rec.spaceName.toLowerCase().includes(q);
    return matchStatus && matchQuery;
  });

  const settledBookings = INITIAL_VENDOR_BOOKINGS.filter(
    (b) => b.status === 'CONFIRMED' || b.status === 'COMPLETED'
  );
  const grossRevenue = settledBookings.reduce((sum, b) => sum + b.totalPrice, 0);
  const platformFee = Math.round(grossRevenue * 0.05);
  const netPayout = grossRevenue - platformFee;

  return (
    <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-(--border-subtle)">
        <div>
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-(--text-primary)">
            Riwayat Pesanan &amp; Rekap Pendapatan
          </h1>
          <p className="text-[13px] text-(--text-muted) mt-0.5">
            Laporan seluruh transaksi penyewaan ruangan, item tambahan, dan estimasi pencairan dana venue.
          </p>
        </div>
        <Badge variant="outline" className="self-start md:self-auto px-2.5 py-1 font-medium">
          [DATA SIMULASI] Belum terhubung ke API
        </Badge>
      </div>

      {/* Ringkasan Keuangan Venue */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-5">
          <div className="text-xs text-(--text-muted)">Pendapatan Kotor (Lunas)</div>
          <div className="text-2xl font-bold font-mono-tabular text-(--text-primary) mt-1">
            Rp {grossRevenue.toLocaleString('id-ID')}
          </div>
        </Card>

        <Card className="p-5">
          <div className="text-xs text-(--text-muted)">Biaya Layanan Platform (5%)</div>
          <div className="text-2xl font-bold font-mono-tabular text-(--text-secondary) mt-1">
            − Rp {platformFee.toLocaleString('id-ID')}
          </div>
        </Card>

        <Card className="p-5">
          <div className="text-xs text-(--text-muted)">Pendapatan Bersih Mitra</div>
          <div className="text-2xl font-bold font-mono-tabular text-(--status-success-text) mt-1">
            Rp {netPayout.toLocaleString('id-ID')}
          </div>
        </Card>
      </section>

      {/* Filter & Pencarian */}
      <section className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'ALL', label: 'Semua' },
                { id: 'CONFIRMED', label: 'Terkonfirmasi' },
                { id: 'PENDING_PAYMENT', label: 'Menunggu Bayar' },
                { id: 'COMPLETED', label: 'Selesai' },
                { id: 'CANCELLED', label: 'Dibatalkan' },
              ] as const
            ).map((tab) => (
              <Button
                key={tab.id}
                type="button"
                size="sm"
                variant={statusFilter === tab.id ? 'default' : 'secondary'}
                onClick={() => setStatusFilter(tab.id)}
                className={
                  statusFilter === tab.id
                    ? 'bg-(--text-primary) text-(--bg-surface) hover:bg-(--text-primary)/90 min-h-9 text-xs'
                    : 'min-h-9 text-xs'
                }
              >
                {tab.label}
              </Button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              type="search"
              aria-label="Cari transaksi"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari kode booking, nama penyewa, atau ruang..."
              className="pl-8"
            />
          </div>
        </div>

        {/* Tabel Transaksi */}
        {filteredRecords.length === 0 ? (
          <Card className="p-4">
            <EmptyState
              title="Tidak ada transaksi yang cocok dengan filter saat ini."
              description="Reset filter status atau kata kunci pencarian untuk melihat seluruh riwayat pesanan."
              action={
                <Button
                  type="button"
                  size="sm"
                  onClick={() => {
                    setStatusFilter('ALL');
                    setSearchQuery('');
                  }}
                  className="bg-(--text-primary) text-(--bg-surface) hover:bg-(--text-primary)/90"
                >
                  Reset Filter
                </Button>
              }
            />
          </Card>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Kode &amp; Jadwal</TableHead>
                <TableHead>Penyewa</TableHead>
                <TableHead>Ruangan &amp; Alat Tambahan</TableHead>
                <TableHead>Rincian Biaya</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredRecords.map((rec) => (
                <TableRow key={rec.id}>
                  <TableCell className="font-mono-tabular">
                    <div className="font-bold text-(--text-primary)">#{rec.bookingCode}</div>
                    <div className="text-(--text-muted)">
                      {rec.date} • {rec.timeSlot}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="font-medium text-(--text-primary)">{rec.customerName}</div>
                    <div className="text-(--text-muted)">{rec.customerEmail}</div>
                  </TableCell>
                  <TableCell>
                    <div className="font-semibold text-(--text-primary)">{rec.spaceName}</div>
                    <div className="text-(--text-muted)">
                      {CATEGORY_LABELS[rec.category]} ({rec.durationHours} jam)
                    </div>
                    {rec.additionalItems.length > 0 && (
                      <div className="text-[11px] text-(--text-secondary) mt-0.5">
                        + {rec.additionalItems.join(', ')}
                      </div>
                    )}
                  </TableCell>
                  <TableCell className="font-mono-tabular">
                    <div className="font-bold text-(--text-primary)">
                      Rp {rec.totalPrice.toLocaleString('id-ID')}
                    </div>
                    <div className="text-[11px] text-(--text-muted)">
                      Ruang Rp {rec.roomSubtotal.toLocaleString('id-ID')}
                      {rec.addonsSubtotal > 0
                        ? ` • Alat Rp ${rec.addonsSubtotal.toLocaleString('id-ID')}`
                        : ''}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={BOOKING_STATUS_VARIANT[rec.status]}>
                      {BOOKING_STATUS_LABELS[rec.status]}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </section>
    </main>
  );
}
