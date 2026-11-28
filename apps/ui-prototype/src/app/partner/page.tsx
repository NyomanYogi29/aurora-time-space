'use client';

import { useState } from 'react';
import { CATEGORY_LABELS, MOCK_SPACES, type SpaceCategory, type SpaceItem } from '@/data/mockData';

export default function PartnerBackpage() {
  const [spaces, setSpaces] = useState<SpaceItem[]>(MOCK_SPACES);
  const [name, setName] = useState('');
  const [category, setCategory] = useState<SpaceCategory>('MEETING_ROOM');
  const [price, setPrice] = useState(120000);
  const [capacity, setCapacity] = useState(10);
  const [selectedFacs, setSelectedFacs] = useState<string[]>(['Wi-Fi 300 Mbps', 'AC']);
  const [blockReason, setBlockReason] = useState('Perawatan AC & Pengecekan Audio');
  const [blocks, setBlocks] = useState([
    { id: 'blk-1', space: 'Bima Executive Boardroom', time: '30 Nov 2026 • 13:00 - 15:00', reason: 'Maintenance Proyektor' },
  ]);

  const toggleFac = (fac: string) => {
    setSelectedFacs((prev) =>
      prev.includes(fac) ? prev.filter((f) => f !== fac) : [...prev, fac]
    );
  };

  const handleAddSpace = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const newSpace: SpaceItem = {
      id: `spc-${Date.now()}`,
      slug: name.toLowerCase().replace(/\s+/g, '-'),
      venueName: 'Aurora Hub Renon',
      city: 'Denpasar',
      address: 'Jl. Raya Puputan No. 88, Denpasar',
      name,
      category,
      capacity,
      pricePerHour: price,
      status: 'PENDING_REVIEW',
      primaryImage: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80',
      gallery: [],
      description: 'Listing baru yang diajukan oleh Partner Venue.',
      facilities: selectedFacs.map((f, idx) => ({ id: `nf-${idx}`, name: f, icon: 'check' })),
      bookedSlots: [],
      lockedSlots: [],
    };
    setSpaces([newSpace, ...spaces]);
    setName('');
  };

  const handleAddBlock = (e: React.FormEvent) => {
    e.preventDefault();
    setBlocks([
      {
        id: `blk-${Date.now()}`,
        space: 'Nakula Acoustic & Recording Studio',
        time: '01 Des 2026 • 09:00 - 11:00',
        reason: blockReason,
      },
      ...blocks,
    ]);
  };

  return (
    <div className="bg-soft-gray min-h-screen py-10 px-6">
      <div className="max-w-7xl mx-auto space-y-8">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-terracotta">
            Backpage Pemilik Tempat (PARTNER)
          </span>
          <h1 className="text-2xl font-extrabold text-charcoal mt-0.5">
            Manajemen Listing Ruangan &amp; Blokir Jadwal
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Form Tambah Ruangan + Fasilitas M:N */}
          <form
            onSubmit={handleAddSpace}
            className="lg:col-span-5 bg-white p-6 rounded-2xl border border-slate-200 space-y-4"
          >
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-charcoal border-b border-slate-100 pb-3">
              + Tambah Listing Ruangan Baru
            </h2>

            <div>
              <label className="block text-xs font-bold text-charcoal mb-1">Nama Ruangan</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contoh: Yudhistira Studio B"
                className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:border-terracotta"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-charcoal mb-1">Kategori</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as SpaceCategory)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 bg-white"
                >
                  <option value="MEETING_ROOM">Meeting Room</option>
                  <option value="COWORKING_SPACE">Coworking Space</option>
                  <option value="MUSIC_STUDIO">Music Studio</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-charcoal mb-1">Tarif / Jam (Rp)</label>
                <input
                  type="number"
                  value={price}
                  onChange={(e) => setPrice(Number(e.target.value))}
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-charcoal mb-1">Kapasitas (Orang)</label>
                <input
                  type="number"
                  value={capacity}
                  onChange={(e) => setCapacity(Number(e.target.value))}
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-charcoal mb-1">Galeri Foto</label>
                <input type="file" multiple className="w-full text-[11px] text-slate-500 pt-1" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-charcoal mb-1.5">
                Fasilitas Ruangan (Relasi M:N)
              </label>
              <div className="flex flex-wrap gap-2 text-[11px]">
                {['Wi-Fi 300 Mbps', 'AC', 'Proyektor / TV 4K', 'Drum Akustik', 'Sound System', 'Whiteboard'].map(
                  (fac) => (
                    <button
                      key={fac}
                      type="button"
                      onClick={() => toggleFac(fac)}
                      className={`px-3 py-1.5 rounded-full border font-semibold transition ${
                        selectedFacs.includes(fac)
                          ? 'bg-charcoal text-white border-charcoal'
                          : 'bg-soft-gray text-slate-600 border-slate-200'
                      }`}
                    >
                      {selectedFacs.includes(fac) ? '✓ ' : '+ '}
                      {fac}
                    </button>
                  )
                )}
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-full bg-terracotta hover:bg-terracotta-hover text-white text-xs font-bold transition cursor-pointer"
            >
              Simpan &amp; Ajukan Moderasi Admin
            </button>
          </form>

          {/* Right Column: Daftar Listing & Blokir Jadwal */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-charcoal">
                Daftar Ruangan Milik Partner ({spaces.length})
              </h2>
              <div className="divide-y divide-slate-100">
                {spaces.map((s) => (
                  <div key={s.id} className="py-3.5 flex items-center justify-between gap-4 text-xs">
                    <div>
                      <div className="font-extrabold text-charcoal">{s.name}</div>
                      <div className="text-slate-500">
                        {CATEGORY_LABELS[s.category]} • Rp {s.pricePerHour.toLocaleString('id-ID')}/jam
                      </div>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-[10px] font-extrabold uppercase ${
                        s.status === 'APPROVED'
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {s.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Maintenance Slot Blocker */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-charcoal">
                Blokir Jadwal Maintenance / Offline Booking
              </h2>
              <form onSubmit={handleAddBlock} className="flex flex-col sm:flex-row gap-2.5">
                <input
                  type="text"
                  value={blockReason}
                  onChange={(e) => setBlockReason(e.target.value)}
                  className="flex-1 px-3.5 py-2 text-xs rounded-xl border border-slate-300"
                  placeholder="Alasan blokir jadwal..."
                />
                <button
                  type="submit"
                  className="px-5 py-2 rounded-full bg-charcoal text-white text-xs font-bold"
                >
                  + Kunci Slot Maintenance
                </button>
              </form>
              <div className="space-y-2 text-xs">
                {blocks.map((b) => (
                  <div key={b.id} className="p-3 rounded-xl bg-soft-gray flex justify-between">
                    <span>
                      <strong>{b.space}</strong> — {b.reason}
                    </span>
                    <span className="text-slate-500">{b.time}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}