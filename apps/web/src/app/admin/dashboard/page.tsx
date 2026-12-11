'use client';

import { useState } from 'react';
import { CATEGORY_LABELS, MOCK_SPACES, type SpaceStatus } from '@/data/mockData';
import { MOCK_BOOKINGS } from '@/data/mockBookings';
import {
  INITIAL_VENUE_SUBMISSIONS,
  type VendorVenueSubmission,
} from '@/data/mockOperations';

const STATUS_LABELS: Record<SpaceStatus, string> = {
  APPROVED: 'Disetujui',
  PENDING_REVIEW: 'Menunggu Review',
  REJECTED: 'Ditolak',
};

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
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-(--border-subtle)">
        <div>
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-(--text-primary)">
            Moderasi Ruang &amp; Monitoring Platform
          </h1>
          <p className="text-[13px] text-(--text-muted) mt-1">
            Verifikasi pengajuan ruangan baru dari mitra sebelum dipublikasikan ke katalog penyewa.
          </p>
        </div>
        <span className="inline-flex items-center self-start md:self-auto px-2.5 py-1 rounded border border-(--border-subtle) bg-(--bg-subtle) text-[11px] font-medium text-(--text-secondary)">
          [DATA SIMULASI] Belum terhubung ke API
        </span>
      </div>

      {/* Ringkasan Platform: 1 metrik aksi utama + 3 metrik monitoring */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-lg border-2 border-(--text-primary) bg-(--bg-surface)">
          <div className="text-xs font-semibold text-(--text-primary)">Antrean Moderasi Ruang</div>
          <div className="text-2xl font-bold font-mono-tabular text-(--text-primary) mt-1">
            {pendingCount} <span className="text-xs font-normal text-(--text-muted)">perlu review</span>
          </div>
        </div>

        <div className="p-5 rounded-lg border border-(--border-subtle) bg-(--bg-subtle)/50">
          <div className="text-xs text-(--text-muted)">Ruangan Aktif di Katalog</div>
          <div className="text-2xl font-bold font-mono-tabular text-(--text-primary) mt-1">
            {MOCK_SPACES.length} <span className="text-xs font-normal text-(--text-muted)">ruang</span>
          </div>
        </div>

        <div className="p-5 rounded-lg border border-(--border-subtle) bg-(--bg-subtle)/50">
          <div className="text-xs text-(--text-muted)">Total Transaksi Tercatat</div>
          <div className="text-2xl font-bold font-mono-tabular text-(--text-primary) mt-1">
            {MOCK_BOOKINGS.length}{' '}
            <span className="text-xs font-normal text-(--text-muted)">pesanan</span>
          </div>
        </div>

        <div className="p-5 rounded-lg border border-(--border-subtle) bg-(--bg-subtle)/50">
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
                className={`min-h-11 px-3.5 py-2 rounded-md text-xs font-medium cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--text-primary) ${
                  statusFilter === tab.id
                    ? 'bg-(--text-primary) text-(--bg-surface)'
                    : 'bg-(--bg-subtle) text-(--text-secondary) hover:text-(--text-primary)'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-(--border-subtle) bg-(--bg-surface) overflow-x-auto">
          {filteredSubmissions.length === 0 ? (
            <div className="p-8 text-center space-y-3">
              <p className="text-sm font-medium text-(--text-primary)">
                Tidak ada pengajuan ruangan dengan status &ldquo;{statusFilter === 'ALL' ? 'Semua' : STATUS_LABELS[statusFilter]}&rdquo;.
              </p>
              <p className="text-xs text-(--text-muted)">
                Ubah filter status untuk melihat pengajuan ruangan lainnya.
              </p>
              {statusFilter !== 'ALL' && (
                <button
                  type="button"
                  onClick={() => setStatusFilter('ALL')}
                  className="min-h-11 px-4 py-2 rounded-md bg-(--text-primary) text-(--bg-surface) text-xs font-semibold cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--text-primary)"
                >
                  Tampilkan Semua Pengajuan
                </button>
              )}
            </div>
          ) : (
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
                              ? 'bg-(--status-warning-bg) text-(--status-warning-text)'
                              : 'bg-(--status-danger-bg) text-(--status-danger-text)'
                        }`}
                      >
                        {STATUS_LABELS[item.status]}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          disabled={item.status === 'APPROVED'}
                          onClick={() => handleModeration(item.id, 'APPROVED')}
                          className="min-h-11 px-3.5 py-2 rounded bg-(--status-success-bg) text-(--status-success-text) font-semibold disabled:opacity-40 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--text-primary)"
                        >
                          Setujui
                        </button>
                        <button
                          type="button"
                          disabled={item.status === 'REJECTED'}
                          onClick={() => handleModeration(item.id, 'REJECTED')}
                          className="min-h-11 px-3.5 py-2 rounded bg-(--status-danger-bg) text-(--status-danger-text) font-semibold disabled:opacity-40 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--text-primary)"
                        >
                          Tolak
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </main>
  );
}