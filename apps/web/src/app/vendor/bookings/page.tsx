'use client';

import { useState } from 'react';
import { CATEGORY_LABELS } from '@/data/mockData';
import { INITIAL_VENDOR_BOOKINGS, type VendorBookingRecord } from '@/data/mockOperations';

type FilterStatus = 'ALL' | VendorBookingRecord['status'];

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
      <div className="pb-6 border-b border-(--border-subtle)">
        <h1 className="text-2xl font-bold tracking-[-0.02em] text-(--text-primary)">
          Riwayat Pesanan &amp; Rekap Pendapatan
        </h1>
        <p className="text-[13px] text-(--text-muted) mt-0.5">
          Laporan seluruh transaksi penyewaan ruangan, item tambahan, dan estimasi pencairan dana venue.
        </p>
      </div>

      {/* Ringkasan Keuangan Venue */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-lg border border-(--border-subtle) bg-(--bg-surface)">
          <div className="text-xs text-(--text-muted)">Pendapatan Kotor (Lunas)</div>
          <div className="text-2xl font-bold font-mono-tabular text-(--text-primary) mt-1">
            Rp {grossRevenue.toLocaleString('id-ID')}
          </div>
        </div>

        <div className="p-5 rounded-lg border border-(--border-subtle) bg-(--bg-surface)">
          <div className="text-xs text-(--text-muted)">Biaya Layanan Platform (5%)</div>
          <div className="text-2xl font-bold font-mono-tabular text-(--text-secondary) mt-1">
            − Rp {platformFee.toLocaleString('id-ID')}
          </div>
        </div>

        <div className="p-5 rounded-lg border border-(--border-subtle) bg-(--bg-surface)">
          <div className="text-xs text-(--text-muted)">Pendapatan Bersih Mitra</div>
          <div className="text-2xl font-bold font-mono-tabular text-(--status-success-text) mt-1">
            Rp {netPayout.toLocaleString('id-ID')}
          </div>
        </div>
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
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${
                  statusFilter === tab.id
                    ? 'bg-(--text-primary) text-(--bg-surface)'
                    : 'bg-(--bg-subtle) text-(--text-secondary)'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari kode booking, nama penyewa, atau ruang..."
            className="w-full md:w-72 px-3.5 py-2 rounded-md border border-(--border-subtle) bg-(--bg-surface) text-xs text-(--text-primary)"
          />
        </div>

        {/* Tabel Transaksi */}
        <div className="rounded-lg border border-(--border-subtle) bg-(--bg-surface) overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-(--border-subtle) bg-(--bg-subtle) text-(--text-muted)">
                <th className="py-3 px-4 font-semibold">Kode &amp; Jadwal</th>
                <th className="py-3 px-4 font-semibold">Penyewa</th>
                <th className="py-3 px-4 font-semibold">Ruangan &amp; Alat Tambahan</th>
                <th className="py-3 px-4 font-semibold">Rincian Biaya</th>
                <th className="py-3 px-4 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-(--border-subtle)">
              {filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-(--text-muted)">
                    Tidak ada transaksi yang cocok dengan filter saat ini.
                  </td>
                </tr>
              ) : (
                filteredRecords.map((rec) => (
                  <tr key={rec.id} className="hover:bg-(--bg-subtle)/50">
                    <td className="py-3.5 px-4 font-mono-tabular">
                      <div className="font-bold text-(--text-primary)">#{rec.bookingCode}</div>
                      <div className="text-(--text-muted)">
                        {rec.date} • {rec.timeSlot}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-medium text-(--text-primary)">{rec.customerName}</div>
                      <div className="text-(--text-muted)">{rec.customerEmail}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-(--text-primary)">{rec.spaceName}</div>
                      <div className="text-(--text-muted)">
                        {CATEGORY_LABELS[rec.category]} ({rec.durationHours} jam)
                      </div>
                      {rec.additionalItems.length > 0 && (
                        <div className="text-[11px] text-(--text-secondary) mt-0.5">
                          + {rec.additionalItems.join(', ')}
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-4 font-mono-tabular">
                      <div className="font-bold text-(--text-primary)">
                        Rp {rec.totalPrice.toLocaleString('id-ID')}
                      </div>
                      <div className="text-[11px] text-(--text-muted)">
                        Ruang Rp {rec.roomSubtotal.toLocaleString('id-ID')}
                        {rec.addonsSubtotal > 0
                          ? ` • Alat Rp ${rec.addonsSubtotal.toLocaleString('id-ID')}`
                          : ''}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2 py-0.5 rounded font-semibold ${
                          rec.status === 'CONFIRMED'
                            ? 'bg-(--status-success-bg) text-(--status-success-text)'
                            : rec.status === 'PENDING_PAYMENT'
                              ? 'bg-amber-500/15 text-amber-800'
                              : rec.status === 'COMPLETED'
                                ? 'bg-(--bg-subtle) text-(--text-secondary)'
                                : 'bg-(--status-danger-bg) text-(--status-danger-text)'
                        }`}
                      >
                        {rec.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}