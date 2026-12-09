'use client';

import { useState } from 'react';
import { CATEGORY_LABELS, type SpaceCategory } from '@/data/mockData';
import {
  INITIAL_VENDOR_CHECKINS,
  INITIAL_VENUE_SUBMISSIONS,
  type VendorCheckInItem,
  type VendorVenueSubmission,
} from '@/data/mockOperations';

export default function VendorDashboardPage() {
  const [checkIns, setCheckIns] = useState<VendorCheckInItem[]>(INITIAL_VENDOR_CHECKINS);
  const [submissions, setSubmissions] = useState<VendorVenueSubmission[]>(INITIAL_VENUE_SUBMISSIONS);
  const [ticketCodeInput, setTicketCodeInput] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // State Modal Tambah Ruangan Baru
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newSpaceName, setNewSpaceName] = useState('');
  const [newCategory, setNewCategory] = useState<SpaceCategory>('MEETING_ROOM');
  const [newPrice, setNewPrice] = useState('120000');
  const [newCapacity, setNewCapacity] = useState('8');

  const handleVerifyCode = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = ticketCodeInput.trim().toUpperCase();
    if (!cleaned) return;

    const found = checkIns.find((item) => item.bookingCode.toUpperCase() === cleaned);
    if (!found) {
      setFeedback({
        type: 'error',
        text: `Kode booking "${cleaned}" tidak ditemukan pada jadwal hari ini.`,
      });
      return;
    }

    if (found.checkedIn) {
      setFeedback({
        type: 'error',
        text: `Kode "${cleaned}" atas nama ${found.customerName} sudah melakukan check-in sebelumnya.`,
      });
      return;
    }

    setCheckIns((prev) =>
      prev.map((item) => (item.id === found.id ? { ...item, checkedIn: true } : item))
    );
    setFeedback({
      type: 'success',
      text: `Check-in berhasil! Penyewa ${found.customerName} (${found.spaceName}) dipersilakan masuk.`,
    });
    setTicketCodeInput('');
  };

  const handleToggleCheckIn = (id: string) => {
    setCheckIns((prev) =>
      prev.map((item) => (item.id === id ? { ...item, checkedIn: !item.checkedIn } : item))
    );
  };

  const handleCreateSpace = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSpaceName.trim()) return;

    const created: VendorVenueSubmission = {
      id: `sub-${Date.now()}`,
      spaceName: newSpaceName.trim(),
      venueName: 'Aurora Hub Renon',
      ownerName: 'PT Aurora Ruang Bali',
      city: 'Denpasar',
      category: newCategory,
      pricePerHour: Number(newPrice) || 100000,
      capacity: Number(newCapacity) || 6,
      submittedAt: 'Baru saja',
      status: 'PENDING_REVIEW',
    };

    setSubmissions((prev) => [created, ...prev]);
    setNewSpaceName('');
    setIsAddModalOpen(false);
    setFeedback({
      type: 'success',
      text: `Ruangan "${created.spaceName}" berhasil diajukan dan menunggu verifikasi Admin.`,
    });
  };

  const totalRevenueToday = checkIns.reduce((sum, item) => sum + item.totalPaid, 0);
  const checkedInCount = checkIns.filter((item) => item.checkedIn).length;

  return (
    <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
      {/* Header & Role Switcher */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-(--border-subtle)">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded bg-(--bg-subtle) text-[11px] font-semibold text-(--text-secondary)">
              Portal Mitra / Staff Venue
            </span>
            <span className="text-xs text-(--text-muted)">• Aurora Hub Renon</span>
          </div>
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-(--text-primary) mt-1">
            Operasional &amp; Check-in Lokasi
          </h1>
        </div>
          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="px-4 py-2 rounded-md bg-(--accent-primary) hover:bg-(--accent-hover) text-(--accent-contrast) text-xs font-semibold cursor-pointer"
          >
            + Tambah Unit Ruang
          </button>
        </div>
      {/* Ringkasan Operasional */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-lg border border-(--border-subtle) bg-(--bg-surface)">
          <div className="text-xs text-(--text-muted)">Jadwal Sesi Hari Ini</div>
          <div className="text-2xl font-bold font-mono-tabular text-(--text-primary) mt-1">
            {checkedInCount} / {checkIns.length}{' '}
            <span className="text-xs font-normal text-(--text-muted)">sudah check-in</span>
          </div>
        </div>

        <div className="p-5 rounded-lg border border-(--border-subtle) bg-(--bg-surface)">
          <div className="text-xs text-(--text-muted)">Pendapatan Kotor Hari Ini</div>
          <div className="text-2xl font-bold font-mono-tabular text-(--text-primary) mt-1">
            Rp {totalRevenueToday.toLocaleString('id-ID')}
          </div>
        </div>

        <div className="p-5 rounded-lg border border-(--border-subtle) bg-(--bg-surface)">
          <div className="text-xs text-(--text-muted)">Unit Ruangan Terdaftar</div>
          <div className="text-2xl font-bold font-mono-tabular text-(--text-primary) mt-1">
            {submissions.length}{' '}
            <span className="text-xs font-normal text-(--text-muted)">ruangan</span>
          </div>
        </div>
      </section>

      {/* Validasi Cepat Kode E-Ticket */}
      <section className="p-6 rounded-lg border border-(--border-subtle) bg-(--bg-surface) space-y-4">
        <div>
          <h2 className="text-base font-semibold text-(--text-primary)">
            Validasi Check-in E-Ticket Penyewa
          </h2>
          <p className="text-xs text-(--text-muted) mt-0.5">
            Masukkan kode booking yang ditunjukkan penyewa (contoh: <code className="font-mono-tabular">ATS-2026-8841</code>).
          </p>
        </div>

        <form onSubmit={handleVerifyCode} className="flex flex-col sm:flex-row gap-3 max-w-lg">
          <input
            type="text"
            value={ticketCodeInput}
            onChange={(e) => setTicketCodeInput(e.target.value)}
            placeholder="Ketik kode booking (ATS-2026-...)"
            className="flex-1 px-3.5 py-2 rounded-md border border-(--border-subtle) bg-(--bg-canvas) font-mono-tabular text-xs text-(--text-primary) uppercase"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-md bg-(--text-primary) text-(--bg-surface) text-xs font-semibold cursor-pointer"
          >
            Verifikasi Tiket
          </button>
        </form>

        {feedback && (
          <div
            className={`p-3 rounded-md text-xs font-medium ${
              feedback.type === 'success'
                ? 'bg-(--status-success-bg) text-(--status-success-text)'
                : 'bg-(--status-danger-bg) text-(--status-danger-text)'
            }`}
          >
            {feedback.text}
          </div>
        )}
      </section>

      {/* Daftar Jadwal Masuk & Persiapan Alat Tambahan */}
      <section className="space-y-4">
        <h2 className="text-base font-semibold text-(--text-primary)">
          Jadwal Masuk &amp; Daftar Alat Tambahan Hari Ini
        </h2>

        <div className="space-y-3">
          {checkIns.map((item) => (
            <div
              key={item.id}
              className="p-5 rounded-lg border border-(--border-subtle) bg-(--bg-surface) flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono-tabular text-xs font-bold text-(--text-primary)">
                    #{item.bookingCode}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                      item.checkedIn
                        ? 'bg-(--status-success-bg) text-(--status-success-text)'
                        : 'bg-amber-500/15 text-amber-800'
                    }`}
                  >
                    {item.checkedIn ? 'Sudah Check-in' : 'Menunggu Kedatangan'}
                  </span>
                </div>

                <div className="text-sm font-semibold text-(--text-primary)">
                  {item.customerName} — <span className="font-normal">{item.spaceName}</span>
                </div>

                <div className="text-xs text-(--text-muted) font-mono-tabular">
                  Waktu: {item.timeSlot}
                </div>

                {item.additionalItems.length > 0 && (
                  <div className="pt-1 flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-medium text-(--text-secondary)">
                      Siapkan Alat:
                    </span>
                    {item.additionalItems.map((addon) => (
                      <span
                        key={addon}
                        className="px-2 py-0.5 rounded bg-(--bg-subtle) text-[11px] text-(--text-primary)"
                      >
                        {addon}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between lg:justify-end gap-4 pt-3 lg:pt-0 border-t lg:border-t-0 border-(--border-subtle)">
                <div className="font-mono-tabular text-sm font-bold text-(--text-primary)">
                  Rp {item.totalPaid.toLocaleString('id-ID')}
                </div>
                <button
                  type="button"
                  onClick={() => handleToggleCheckIn(item.id)}
                  className={`px-3.5 py-2 rounded-md text-xs font-semibold transition cursor-pointer ${
                    item.checkedIn
                      ? 'border border-(--border-subtle) bg-(--bg-subtle) text-(--text-secondary)'
                      : 'bg-(--accent-primary) hover:bg-(--accent-hover) text-(--accent-contrast)'
                  }`}
                >
                  {item.checkedIn ? 'Batalkan Status' : 'Konfirmasi Check-in'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Status Pengajuan Unit Ruangan Milik Vendor */}
      <section className="space-y-4">
        <h2 className="text-base font-semibold text-(--text-primary)">
          Status Unit Ruangan &amp; Moderasi Admin
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {submissions.map((sub) => (
            <div
              key={sub.id}
              className="p-4 rounded-lg border border-(--border-subtle) bg-(--bg-surface) flex items-start justify-between gap-3"
            >
              <div className="space-y-1">
                <div className="text-xs text-(--text-muted)">
                  {CATEGORY_LABELS[sub.category]} • Maks. {sub.capacity} Orang
                </div>
                <div className="text-sm font-semibold text-(--text-primary)">{sub.spaceName}</div>
                <div className="font-mono-tabular text-xs text-(--text-secondary)">
                  Rp {sub.pricePerHour.toLocaleString('id-ID')} / jam
                </div>
              </div>

              <span
                className={`px-2.5 py-1 rounded text-[11px] font-semibold shrink-0 ${
                  sub.status === 'APPROVED'
                    ? 'bg-(--status-success-bg) text-(--status-success-text)'
                    : sub.status === 'PENDING_REVIEW'
                      ? 'bg-amber-500/15 text-amber-800'
                      : 'bg-(--status-danger-bg) text-(--status-danger-text)'
                }`}
              >
                {sub.status === 'APPROVED'
                  ? 'Tayang'
                  : sub.status === 'PENDING_REVIEW'
                    ? 'Menunggu Review'
                    : 'Ditolak'}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Modal Tambah Unit Ruangan */}
      {isAddModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={() => setIsAddModalOpen(false)}
        >
          <form
            onSubmit={handleCreateSpace}
            className="w-full max-w-md rounded-lg border border-(--border-subtle) bg-(--bg-surface) p-6 space-y-4 shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-(--border-subtle) pb-3">
              <h3 className="text-base font-bold text-(--text-primary)">
                Ajukan Unit Ruangan Baru
              </h3>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="text-xs text-(--text-muted) hover:text-(--text-primary) cursor-pointer"
              >
                Tutup ✕
              </button>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-(--text-primary)">
                Nama Ruangan
              </label>
              <input
                type="text"
                required
                value={newSpaceName}
                onChange={(e) => setNewSpaceName(e.target.value)}
                placeholder="Contoh: Arjuna Podcast & Mixing Room"
                className="w-full px-3 py-2 rounded-md border border-(--border-subtle) bg-(--bg-canvas) text-xs text-(--text-primary)"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-xs font-medium text-(--text-primary)">Kategori</label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as SpaceCategory)}
                  className="w-full px-3 py-2 rounded-md border border-(--border-subtle) bg-(--bg-canvas) text-xs text-(--text-primary)"
                >
                  <option value="MEETING_ROOM">Meeting Room</option>
                  <option value="COWORKING_SPACE">Coworking Space</option>
                  <option value="MUSIC_STUDIO">Music Studio</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-medium text-(--text-primary)">
                  Kapasitas (Orang)
                </label>
                <input
                  type="number"
                  min={1}
                  value={newCapacity}
                  onChange={(e) => setNewCapacity(e.target.value)}
                  className="w-full px-3 py-2 rounded-md border border-(--border-subtle) bg-(--bg-canvas) text-xs text-(--text-primary)"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-(--text-primary)">
                Tarif per Jam (Rp)
              </label>
              <input
                type="number"
                min={10000}
                step={5000}
                value={newPrice}
                onChange={(e) => setNewPrice(e.target.value)}
                className="w-full px-3 py-2 rounded-md border border-(--border-subtle) bg-(--bg-canvas) text-xs text-(--text-primary)"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="px-4 py-2 rounded-md border border-(--border-subtle) text-xs text-(--text-secondary) cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-md bg-(--accent-primary) text-(--accent-contrast) text-xs font-semibold cursor-pointer"
              >
                Ajukan ke Admin
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}