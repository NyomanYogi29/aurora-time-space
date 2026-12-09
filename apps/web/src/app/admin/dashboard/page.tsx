'use client';

import { useState } from 'react';
import { CATEGORY_LABELS, MOCK_SPACES, type SpaceStatus } from '@/data/mockData';
import { MOCK_BOOKINGS } from '@/data/mockBookings';
import {
  INITIAL_VENUE_SUBMISSIONS,
  type VendorVenueSubmission,
} from '@/data/mockOperations';

export default function AdminDashboardPage() {
  const [submissions, setSubmissions] = useState<VendorVenueSubmission[]>(INITIAL_VENUE_SUBMISSIONS);
  const [statusFilter, setStatusFilter] = useState<'ALL' | SpaceStatus>('ALL');

  const handleModeration = (id: string, nextStatus: SpaceStatus) => {
    setSubmissions((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: nextStatus } : item))
    );
  };

  const pendingCount = submissions.filter((s) => s.status === 'PENDING_REVIEW').length;
  const filteredSubmissions = submissions.filter((s) =>
    statusFilter === 'ALL' ? true : s.status === statusFilter
  );

  const totalPlatformGMV = MOCK_BOOKINGS.filter((b) => b.status !== 'CANCELLED').reduce(
    (sum, b) => sum + b.totalPrice,
    0
  );

  return (
    <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
      {/* Header & Role Switcher */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-(--border-subtle)">
        <div>
          <span className="px-2 py-0.5 rounded bg-(--text-primary) text-(--bg-surface) text-[11px] font-semibold">
            Platform Admin Control
          </span>
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-(--text-primary) mt-1.5">
            Moderasi Ruang &amp; Monitoring Platform
          </h1>
          <p className="text-[13px] text-(--text-muted) mt-0.5">
            Verifikasi pengajuan ruangan baru dari mitra sebelum dipublikasikan ke katalog penyewa.
          </p>
        </div>
      </div>

      {/* KPI Ringkas Platform */}
      <section className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="p-5 rounded-lg border border-(--border-subtle) bg-(--bg-surface)">
          <div className="text-xs text-(--text-muted)">Antrean Moderasi Ruang</div>
          <div className="text-2xl font-bold font-mono-tabular text-(--text-primary) mt-1">
            {pendingCount} <span className="text-xs font-normal text-(--text-muted)">pengajuan</span>
          </div>
        </div>

        <div className="p-5 rounded-lg border border-(--border-subtle) bg-(--bg-surface)">
          <div className="text-xs text-(--text-muted)">Ruangan Aktif di Katalog</div>
          <div className="text-2xl font-bold font-mono-tabular text-(--text-primary) mt-1">
            {MOCK_SPACES.length} <span className="text-xs font-normal text-(--text-muted)">ruang</span>
          </div>
        </div>

        <div className="p-5 rounded-lg border border-(--border-subtle) bg-(--bg-surface)">
          <div className="text-xs text-(--text-muted)">Total Transaksi Tercatat</div>
          <div className="text-2xl font-bold font-mono-tabular text-(--text-primary) mt-1">
            {MOCK_BOOKINGS.length}{' '}
            <span className="text-xs font-normal text-(--text-muted)">pesanan</span>
          </div>
        </div>

        <div className="p-5 rounded-lg border border-(--border-subtle) bg-(--bg-surface)">
          <div className="text-xs text-(--text-muted)">Volume Transaksi (GMV)</div>
          <div className="text-2xl font-bold font-mono-tabular text-(--text-primary) mt-1">
            Rp {totalPlatformGMV.toLocaleString('id-ID')}
          </div>
        </div>
      </section>

      {/* Tabel Moderasi Pengajuan Ruangan */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-(--text-primary)">
            Daftar Pengajuan Ruangan Mitra
          </h2>

          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'ALL', label: 'Semua' },
                { id: 'PENDING_REVIEW', label: `Perlu Review (${pendingCount})` },
                { id: 'APPROVED', label: 'Disetujui' },
                { id: 'REJECTED', label: 'Ditolak' },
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
        </div>

        <div className="rounded-lg border border-(--border-subtle) bg-(--bg-surface) overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-(--border-subtle) bg-(--bg-subtle) text-(--text-muted)">
                <th className="py-3 px-4 font-semibold">Nama Ruangan &amp; Venue</th>
                <th className="py-3 px-4 font-semibold">Mitra / Pemilik</th>
                <th className="py-3 px-4 font-semibold">Kategori</th>
                <th className="py-3 px-4 font-semibold">Tarif / Jam</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold text-right">Aksi Moderasi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-(--border-subtle)">
              {filteredSubmissions.map((item) => (
                <tr key={item.id} className="hover:bg-(--bg-subtle)/50">
                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-(--text-primary)">{item.spaceName}</div>
                    <div className="text-(--text-muted)">
                      {item.venueName} • {item.city} (Maks. {item.capacity} org)
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-medium text-(--text-primary)">{item.ownerName}</div>
                    <div className="text-(--text-muted)">Diajukan: {item.submittedAt}</div>
                  </td>
                  <td className="py-3.5 px-4 text-(--text-secondary)">
                    {CATEGORY_LABELS[item.category]}
                  </td>
                  <td className="py-3.5 px-4 font-mono-tabular font-semibold text-(--text-primary)">
                    Rp {item.pricePerHour.toLocaleString('id-ID')}
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`px-2 py-0.5 rounded font-semibold ${
                        item.status === 'APPROVED'
                          ? 'bg-(--status-success-bg) text-(--status-success-text)'
                          : item.status === 'PENDING_REVIEW'
                            ? 'bg-amber-500/15 text-amber-800'
                            : 'bg-(--status-danger-bg) text-(--status-danger-text)'
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        disabled={item.status === 'APPROVED'}
                        onClick={() => handleModeration(item.id, 'APPROVED')}
                        className="px-3 py-1.5 rounded bg-(--status-success-bg) text-(--status-success-text) font-semibold disabled:opacity-40 cursor-pointer"
                      >
                        Setujui
                      </button>
                      <button
                        type="button"
                        disabled={item.status === 'REJECTED'}
                        onClick={() => handleModeration(item.id, 'REJECTED')}
                        className="px-3 py-1.5 rounded bg-(--status-danger-bg) text-(--status-danger-text) font-semibold disabled:opacity-40 cursor-pointer"
                      >
                        Tolak
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}