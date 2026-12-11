'use client';

import { useState } from 'react';
import {
  ADDITIONAL_ITEMS_BY_CATEGORY,
  CATEGORY_LABELS,
  type AdditionalItem,
  type SpaceCategory,
} from '@/data/mockData';
import {
  INITIAL_VENUE_SUBMISSIONS,
  type VendorVenueSubmission,
} from '@/data/mockOperations';

export default function VendorSpacesPage() {
  const [spaces, setSpaces] = useState<VendorVenueSubmission[]>(INITIAL_VENUE_SUBMISSIONS);
  const [selectedSpaceId, setSelectedSpaceId] = useState<string>(
    INITIAL_VENUE_SUBMISSIONS[2]?.id ?? INITIAL_VENUE_SUBMISSIONS[0]?.id ?? ''
  );

  // State Modal Tambah Ruangan
  const [isAddSpaceOpen, setIsAddSpaceOpen] = useState(false);
  const [spaceName, setSpaceName] = useState('');
  const [category, setCategory] = useState<SpaceCategory>('MEETING_ROOM');
  const [pricePerHour, setPricePerHour] = useState('125000');
  const [capacity, setCapacity] = useState('8');

  // State Form Tambah Alat Tambahan
  const [addonName, setAddonName] = useState('');
  const [addonPrice, setAddonPrice] = useState('25000');
  const [addonBilling, setAddonBilling] = useState<'PER_SESSION' | 'PER_HOUR'>('PER_SESSION');
  const [addonMaxQty, setAddonMaxQty] = useState('3');
  const [addonNotes, setAddonNotes] = useState('');

  const selectedSpace = spaces.find((s) => s.id === selectedSpaceId) ?? spaces[0];
  const currentAddons = selectedSpace?.addons ?? [];

  const handleCreateSpace = (e: React.FormEvent) => {
    e.preventDefault();
    if (!spaceName.trim()) return;

    const newEntry: VendorVenueSubmission = {
      id: `sub-${Date.now()}`,
      slug: spaceName.toLowerCase().replace(/\s+/g, '-'),
      spaceName: spaceName.trim(),
      venueName: 'Aurora Hub Renon',
      ownerName: 'PT Aurora Ruang Bali',
      city: 'Denpasar',
      category,
      pricePerHour: Number(pricePerHour) || 100000,
      capacity: Number(capacity) || 6,
      submittedAt: 'Baru saja',
      status: 'PENDING_REVIEW',
      addons: [...ADDITIONAL_ITEMS_BY_CATEGORY[category]],
    };

    setSpaces((prev) => [newEntry, ...prev]);
    setSelectedSpaceId(newEntry.id);
    setSpaceName('');
    setIsAddSpaceOpen(false);
  };

  const handleAddAddon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSpace || !addonName.trim()) return;

    const newItem: AdditionalItem = {
      id: `addon-${Date.now()}`,
      name: addonName.trim(),
      unitLabel: addonBilling === 'PER_HOUR' ? 'per jam' : 'per sesi',
      price: Number(addonPrice) || 20000,
      billingType: addonBilling,
      maxQty: Math.max(1, Number(addonMaxQty) || 1),
      notes: addonNotes.trim() || undefined,
    };

    setSpaces((prev) =>
      prev.map((sp) =>
        sp.id === selectedSpace.id ? { ...sp, addons: [...(sp.addons ?? []), newItem] } : sp
      )
    );

    setAddonName('');
    setAddonNotes('');
  };

  const handleRemoveAddon = (addonId: string) => {
    if (!selectedSpace) return;
    setSpaces((prev) =>
      prev.map((sp) =>
        sp.id === selectedSpace.id
          ? { ...sp, addons: (sp.addons ?? []).filter((item) => item.id !== addonId) }
          : sp
      )
    );
  };

  return (
    <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-(--border-subtle)">
        <div>
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-(--text-primary)">
            Manajemen Unit Ruangan &amp; Alat Tambahan
          </h1>
          <p className="text-[13px] text-(--text-muted) mt-0.5">
            Kelola daftar ruangan venue beserta katalog perlengkapan sewa tambahan (Additional Items).
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsAddSpaceOpen(true)}
          className="self-start md:self-auto px-4 py-2.5 rounded-md bg-(--accent-primary) hover:bg-(--accent-hover) text-(--accent-contrast) text-xs font-semibold cursor-pointer"
        >
          + Ajukan Unit Ruangan Baru
        </button>
      </div>

      {/* Split Layout: Daftar Ruangan (Kiri) & Kelola Additional Items (Kanan) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Daftar Ruangan */}
        <section className="lg:col-span-5 space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-(--text-muted)">
            Daftar Ruangan ({spaces.length})
          </h2>

          {spaces.map((sp) => {
            const isSelected = sp.id === selectedSpace?.id;
            const addonCount = sp.addons?.length ?? 0;

            return (
              <button
                key={sp.id}
                type="button"
                onClick={() => setSelectedSpaceId(sp.id)}
                className={`w-full text-left p-4 rounded-lg border transition cursor-pointer space-y-2 ${
                  isSelected
                    ? 'border-(--accent-primary) bg-(--bg-surface) ring-1 ring-(--accent-primary)'
                    : 'border-(--border-subtle) bg-(--bg-surface) hover:border-(--text-primary)'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-medium text-(--text-muted)">
                    {CATEGORY_LABELS[sp.category]}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                      sp.status === 'APPROVED'
                        ? 'bg-(--status-success-bg) text-(--status-success-text)'
                        : sp.status === 'PENDING_REVIEW'
                          ? 'bg-amber-500/15 text-amber-800'
                          : 'bg-(--status-danger-bg) text-(--status-danger-text)'
                    }`}
                  >
                    {sp.status === 'APPROVED'
                      ? 'Aktif / Tayang'
                      : sp.status === 'PENDING_REVIEW'
                        ? 'Menunggu Verifikasi'
                        : 'Ditolak'}
                  </span>
                </div>

                <div className="text-sm font-semibold text-(--text-primary)">{sp.spaceName}</div>

                <div className="flex items-center justify-between text-xs text-(--text-secondary) font-mono-tabular">
                  <span>Rp {sp.pricePerHour.toLocaleString('id-ID')} / jam</span>
                  <span>
                    Maks. {sp.capacity} org • {addonCount} alat
                  </span>
                </div>
              </button>
            );
          })}
        </section>

        {/* Pengaturan Additional Items untuk Ruangan Terpilih */}
        {selectedSpace && (
          <section className="lg:col-span-7 p-6 rounded-lg border border-(--border-subtle) bg-(--bg-surface) space-y-6">
            <div className="pb-4 border-b border-(--border-subtle)">
              <span className="text-xs text-(--text-muted)">Konfigurasi Alat Tambahan</span>
              <h2 className="text-lg font-bold text-(--text-primary) mt-0.5">
                {selectedSpace.spaceName}
              </h2>
              <p className="text-xs text-(--text-muted) mt-0.5">
                Item di bawah ini akan tampil sebagai opsi tambahan saat penyewa memilih slot ruangan ini.
              </p>
            </div>

            {/* Daftar Item Saat Ini */}
            <div className="space-y-2.5">
              {currentAddons.length === 0 ? (
                <p className="text-xs text-(--text-muted) py-4 text-center bg-(--bg-subtle) rounded-md">
                  Belum ada alat tambahan untuk ruangan ini. Tambahkan melalui form di bawah.
                </p>
              ) : (
                currentAddons.map((addon) => (
                  <div
                    key={addon.id}
                    className="p-3.5 rounded-md border border-(--border-subtle) bg-(--bg-canvas) flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-xs font-semibold text-(--text-primary)">{addon.name}</div>
                      {addon.notes && (
                        <div className="text-[11px] text-(--text-muted)">{addon.notes}</div>
                      )}
                      <div className="font-mono-tabular text-[11px] text-(--text-secondary) mt-1">
                        Rp {addon.price.toLocaleString('id-ID')} ({addon.unitLabel}) • Maks.{' '}
                        {addon.maxQty} unit
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRemoveAddon(addon.id)}
                      className="px-2.5 py-1.5 rounded bg-(--status-danger-bg) text-(--status-danger-text) text-[11px] font-semibold cursor-pointer shrink-0"
                    >
                      Hapus
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* Form Tambah Item Baru */}
            <form
              onSubmit={handleAddAddon}
              className="pt-4 border-t border-(--border-subtle) space-y-4"
            >
              <h3 className="text-xs font-semibold text-(--text-primary)">
                + Tambah Alat / Layanan Baru ke Ruangan Ini
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-[11px] font-medium text-(--text-secondary)">
                    Nama Alat / Layanan
                  </label>
                  <input
                    type="text"
                    required
                    value={addonName}
                    onChange={(e) => setAddonName(e.target.value)}
                    placeholder="Contoh: Wireless Clip-on Mic"
                    className="w-full px-3 py-2 rounded-md border border-(--border-subtle) bg-(--bg-canvas) text-xs text-(--text-primary)"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[11px] font-medium text-(--text-secondary)">
                    Tarif Sewa (Rp)
                  </label>
                  <input
                    type="number"
                    min={5000}
                    step={5000}
                    required
                    value={addonPrice}
                    onChange={(e) => setAddonPrice(e.target.value)}
                    className="w-full px-3 py-2 rounded-md border border-(--border-subtle) bg-(--bg-canvas) text-xs text-(--text-primary)"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[11px] font-medium text-(--text-secondary)">
                    Skema Hitungan Tarif
                  </label>
                  <select
                    value={addonBilling}
                    onChange={(e) =>
                      setAddonBilling(e.target.value as 'PER_SESSION' | 'PER_HOUR')
                    }
                    className="w-full px-3 py-2 rounded-md border border-(--border-subtle) bg-(--bg-canvas) text-xs text-(--text-primary)"
                  >
                    <option value="PER_SESSION">Flat per Sesi Booking</option>
                    <option value="PER_HOUR">Dikalikan Durasi Jam Sewa</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-[11px] font-medium text-(--text-secondary)">
                    Stok / Maksimal Qty
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={50}
                    value={addonMaxQty}
                    onChange={(e) => setAddonMaxQty(e.target.value)}
                    className="w-full px-3 py-2 rounded-md border border-(--border-subtle) bg-(--bg-canvas) text-xs text-(--text-primary)"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-medium text-(--text-secondary)">
                  Catatan Spesifikasi (Opsional)
                </label>
                <input
                  type="text"
                  value={addonNotes}
                  onChange={(e) => setAddonNotes(e.target.value)}
                  placeholder="Contoh: Sudah termasuk baterai cadangan & receiver USB-C"
                  className="w-full px-3 py-2 rounded-md border border-(--border-subtle) bg-(--bg-canvas) text-xs text-(--text-primary)"
                />
              </div>

              <button
                type="submit"
                className="px-4 py-2 rounded-md bg-(--text-primary) text-(--bg-surface) text-xs font-semibold cursor-pointer"
              >
                Simpan Alat Tambahan
              </button>
            </form>
          </section>
        )}
      </div>

      {/* Modal Tambah Unit Ruangan */}
      {isAddSpaceOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={() => setIsAddSpaceOpen(false)}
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
                onClick={() => setIsAddSpaceOpen(false)}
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
                value={spaceName}
                onChange={(e) => setSpaceName(e.target.value)}
                placeholder="Contoh: Arjuna Podcast & Mixing Room"
                className="w-full px-3 py-2 rounded-md border border-(--border-subtle) bg-(--bg-canvas) text-xs text-(--text-primary)"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-xs font-medium text-(--text-primary)">Kategori</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as SpaceCategory)}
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
                  value={capacity}
                  onChange={(e) => setCapacity(e.target.value)}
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
                value={pricePerHour}
                onChange={(e) => setPricePerHour(e.target.value)}
                className="w-full px-3 py-2 rounded-md border border-(--border-subtle) bg-(--bg-canvas) text-xs text-(--text-primary)"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsAddSpaceOpen(false)}
                className="px-4 py-2 rounded-md border border-(--border-subtle) text-xs text-(--text-secondary) cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-md bg-(--accent-primary) text-(--accent-contrast) text-xs font-semibold cursor-pointer"
              >
                Kirim Pengajuan
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}