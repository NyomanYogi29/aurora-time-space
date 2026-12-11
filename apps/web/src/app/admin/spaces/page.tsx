'use client';

import { useState } from 'react';
import { CATEGORY_LABELS, type SpaceStatus } from '@/data/mockData';
import {
  INITIAL_VENUE_SUBMISSIONS,
  type VendorVenueSubmission,
} from '@/data/mockOperations';

export default function AdminSpacesAuditPage() {
  const [spaces, setSpaces] = useState<VendorVenueSubmission[]>(INITIAL_VENUE_SUBMISSIONS);
  const [statusFilter, setStatusFilter] = useState<'ALL' | SpaceStatus>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDetail, setSelectedDetail] = useState<VendorVenueSubmission | null>(null);

  const handleUpdateStatus = (id: string, nextStatus: SpaceStatus) => {
    setSpaces((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: nextStatus } : item))
    );
    setSelectedDetail((prev) => (prev && prev.id === id ? { ...prev, status: nextStatus } : prev));
  };

  const filteredSpaces = spaces.filter((sp) => {
    const matchStatus = statusFilter === 'ALL' ? true : sp.status === statusFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchQuery =
      !q ||
      sp.spaceName.toLowerCase().includes(q) ||
      sp.venueName.toLowerCase().includes(q) ||
      sp.ownerName.toLowerCase().includes(q) ||
      sp.city.toLowerCase().includes(q);
    return matchStatus && matchQuery;
  });

  return (
    <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
      {/* Header */}
      <div className="pb-6 border-b border-(--border-subtle)">
        <h1 className="text-2xl font-bold tracking-[-0.02em] text-(--text-primary)">
          Audit &amp; Katalog Seluruh Ruangan
        </h1>
        <p className="text-[13px] text-(--text-muted) mt-0.5">
          Tinjau kelengkapan unit ruangan mitra, daftar alat tambahan, serta status publikasi di katalog.
        </p>
      </div>

      {/* Filter & Pencarian */}
      <section className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'ALL', label: `Semua (${spaces.length})` },
                {
                  id: 'PENDING_REVIEW',
                  label: `Menunggu Review (${spaces.filter((s) => s.status === 'PENDING_REVIEW').length})`,
                },
                {
                  id: 'APPROVED',
                  label: `Tayang (${spaces.filter((s) => s.status === 'APPROVED').length})`,
                },
                {
                  id: 'REJECTED',
                  label: `Ditolak (${spaces.filter((s) => s.status === 'REJECTED').length})`,
                },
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
            placeholder="Cari nama ruangan, venue, mitra, atau kota..."
            className="w-full md:w-72 px-3.5 py-2 rounded-md border border-(--border-subtle) bg-(--bg-surface) text-xs text-(--text-primary)"
          />
        </div>

        {/* Grid Kartu Audit Ruangan */}
        {filteredSpaces.length === 0 ? (
          <div className="p-8 rounded-lg border border-(--border-subtle) bg-(--bg-surface) text-center text-xs text-(--text-muted)">
            Tidak ada ruangan yang cocok dengan filter saat ini.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredSpaces.map((sp) => (
              <article
                key={sp.id}
                className="p-5 rounded-lg border border-(--border-subtle) bg-(--bg-surface) flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2 py-0.5 rounded bg-(--bg-subtle) text-[11px] font-medium text-(--text-secondary)">
                      {CATEGORY_LABELS[sp.category]}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                        sp.status === 'APPROVED'
                          ? 'bg-(--status-success-bg) text-(--status-success-text)'
                          : sp.status === 'PENDING_REVIEW'
                            ? 'bg-amber-500/15 text-amber-800'
                            : 'bg-(--status-danger-bg) text-(--status-danger-text)'
                      }`}
                    >
                      {sp.status}
                    </span>
                  </div>

                  <div>
                    <h2 className="text-base font-bold text-(--text-primary)">{sp.spaceName}</h2>
                    <p className="text-xs text-(--text-secondary)">
                      {sp.venueName} • {sp.city} (Mitra: {sp.ownerName})
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 pt-1 font-mono-tabular text-xs text-(--text-primary)">
                    <span>
                      Tarif: <strong>Rp {sp.pricePerHour.toLocaleString('id-ID')}</strong>/jam
                    </span>
                    <span>
                      Kapasitas: <strong>{sp.capacity} org</strong>
                    </span>
                    <span>Alat Tambahan: {sp.addons?.length ?? 0} item</span>
                  </div>
                </div>

                <div className="pt-3 border-t border-(--border-subtle) flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedDetail(sp)}
                    className="px-3 py-1.5 rounded border border-(--border-subtle) text-xs font-medium text-(--text-primary) hover:bg-(--bg-subtle) cursor-pointer"
                  >
                    Periksa Detail
                  </button>

                  <div className="flex items-center gap-2">
                    {sp.status !== 'APPROVED' && (
                      <button
                        type="button"
                        onClick={() => handleUpdateStatus(sp.id, 'APPROVED')}
                        className="px-3 py-1.5 rounded bg-(--status-success-bg) text-(--status-success-text) text-xs font-semibold cursor-pointer"
                      >
                        Setujui Tayang
                      </button>
                    )}
                    {sp.status === 'APPROVED' && (
                      <button
                        type="button"
                        onClick={() => handleUpdateStatus(sp.id, 'PENDING_REVIEW')}
                        className="px-3 py-1.5 rounded bg-amber-500/15 text-amber-800 text-xs font-semibold cursor-pointer"
                      >
                        Tangguhkan
                      </button>
                    )}
                    {sp.status !== 'REJECTED' && (
                      <button
                        type="button"
                        onClick={() => handleUpdateStatus(sp.id, 'REJECTED')}
                        className="px-3 py-1.5 rounded bg-(--status-danger-bg) text-(--status-danger-text) text-xs font-semibold cursor-pointer"
                      >
                        Tolak
                      </button>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Modal Detail Audit Ruangan */}
      {selectedDetail && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={() => setSelectedDetail(null)}
        >
          <div
            className="w-full max-w-lg rounded-lg border border-(--border-subtle) bg-(--bg-surface) p-6 space-y-5 shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-(--border-subtle) pb-3">
              <div>
                <span className="text-[11px] font-medium text-(--text-muted)">
                  {CATEGORY_LABELS[selectedDetail.category]} • Diajukan {selectedDetail.submittedAt}
                </span>
                <h3 className="text-lg font-bold text-(--text-primary) mt-0.5">
                  {selectedDetail.spaceName}
                </h3>
                <p className="text-xs text-(--text-secondary)">
                  {selectedDetail.venueName} — {selectedDetail.city}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDetail(null)}
                className="text-xs text-(--text-muted) hover:text-(--text-primary) cursor-pointer"
              >
                Tutup ✕
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs p-3.5 rounded-md bg-(--bg-subtle)">
              <div>
                <div className="text-(--text-muted)">Pemilik / Mitra</div>
                <div className="font-semibold text-(--text-primary)">{selectedDetail.ownerName}</div>
              </div>
              <div>
                <div className="text-(--text-muted)">Tarif &amp; Kapasitas</div>
                <div className="font-mono-tabular font-semibold text-(--text-primary)">
                  Rp {selectedDetail.pricePerHour.toLocaleString('id-ID')}/jam • {selectedDetail.capacity} org
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-semibold text-(--text-primary)">
                Daftar Alat Tambahan Terdaftar ({selectedDetail.addons?.length ?? 0})
              </div>
              {(selectedDetail.addons ?? []).length === 0 ? (
                <p className="text-xs text-(--text-muted)">Tidak ada alat tambahan.</p>
              ) : (
                <ul className="space-y-1.5 text-xs">
                  {(selectedDetail.addons ?? []).map((addon) => (
                    <li
                      key={addon.id}
                      className="flex justify-between p-2.5 rounded border border-(--border-subtle)"
                    >
                      <span className="text-(--text-primary)">
                        {addon.name} (maks. {addon.maxQty})
                      </span>
                      <span className="font-mono-tabular text-(--text-secondary)">
                        Rp {addon.price.toLocaleString('id-ID')} / {addon.unitLabel}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-(--border-subtle)">
              <button
                type="button"
                onClick={() => handleUpdateStatus(selectedDetail.id, 'REJECTED')}
                className="px-3.5 py-2 rounded bg-(--status-danger-bg) text-(--status-danger-text) text-xs font-semibold cursor-pointer"
              >
                Tolak Pengajuan
              </button>
              <button
                type="button"
                onClick={() => handleUpdateStatus(selectedDetail.id, 'APPROVED')}
                className="px-4 py-2 rounded bg-(--accent-primary) text-(--accent-contrast) text-xs font-semibold cursor-pointer"
              >
                Setujui &amp; Publikasikan
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}