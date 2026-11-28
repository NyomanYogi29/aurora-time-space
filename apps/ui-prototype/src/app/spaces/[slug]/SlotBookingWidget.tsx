'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { SpaceItem } from '@/data/mockData';

const ALL_SLOTS = [
  '09:00 - 10:00',
  '10:00 - 11:00',
  '11:00 - 12:00',
  '13:00 - 14:00',
  '14:00 - 15:00',
  '15:00 - 16:00',
  '16:00 - 17:00',
  '17:00 - 18:00',
];

export default function SlotBookingWidget({ space }: { space: SpaceItem }) {
  const router = useRouter();
  const [date, setDate] = useState('2026-11-29');
  const [selectedSlots, setSelectedSlots] = useState<string[]>(['10:00 - 11:00', '11:00 - 12:00']);

  const toggleSlot = (slot: string) => {
    setSelectedSlots((prev) =>
      prev.includes(slot) ? prev.filter((s) => s !== slot) : [...prev, slot]
    );
  };

  const totalPrice = selectedSlots.length * space.pricePerHour;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Left: Deskripsi, Fasilitas & Slot Kalender */}
      <div className="lg:col-span-8 space-y-6">
        <div className="bg-white p-6 md:p-8 rounded-2xl border border-slate-200 space-y-4">
          <h2 className="text-base font-extrabold uppercase tracking-wider text-charcoal">
            Deskripsi &amp; Spesifikasi Fasilitas
          </h2>
          <p className="text-xs md:text-sm text-slate-600 leading-relaxed">{space.description}</p>

          <div className="pt-4 border-t border-slate-100">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
              Fasilitas &amp; Peralatan Termasuk
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs font-semibold text-charcoal">
              {space.facilities.map((fac) => (
                <div key={fac.id} className="p-3 rounded-xl bg-soft-gray">
                  <div>{fac.name}</div>
                  {fac.notes && <div className="text-[10px] text-slate-500 mt-0.5">{fac.notes}</div>}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Kalender Slot Waktu Real-Time */}
        <div className="bg-white p-6 md:p-8 rounded-2xl border border-slate-200 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-extrabold uppercase tracking-wider text-charcoal">
                Kalender Ketersediaan Real-Time
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Pilih satu atau beberapa slot jam yang masih kosong
              </p>
            </div>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-bold text-charcoal"
            />
          </div>

          <div className="flex flex-wrap gap-4 text-[11px] font-semibold">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-white border border-slate-300" /> Tersedia
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-terracotta" /> Dipilih
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-amber-100 border border-amber-300" /> Lock 15m
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-slate-200" /> Terisi
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {ALL_SLOTS.map((slot) => {
              const isBooked = space.bookedSlots.includes(slot);
              const isLocked = space.lockedSlots.includes(slot);
              const isSelected = selectedSlots.includes(slot);

              if (isBooked) {
                return (
                  <button
                    key={slot}
                    type="button"
                    disabled
                    className="py-3 px-3 rounded-xl border border-slate-200 bg-slate-100 text-xs font-bold text-slate-400 line-through cursor-not-allowed"
                  >
                    {slot}
                    <span className="block text-[10px] font-normal no-underline mt-0.5">Terisi</span>
                  </button>
                );
              }

              if (isLocked) {
                return (
                  <button
                    key={slot}
                    type="button"
                    disabled
                    className="py-3 px-3 rounded-xl border border-amber-300 bg-amber-50 text-xs font-bold text-amber-800 cursor-not-allowed"
                  >
                    {slot}
                    <span className="block text-[10px] font-normal mt-0.5">Hold (12:40)</span>
                  </button>
                );
              }

              return (
                <button
                  key={slot}
                  type="button"
                  onClick={() => toggleSlot(slot)}
                  className={`py-3 px-3 rounded-xl border text-xs font-bold transition ${
                    isSelected
                      ? 'border-terracotta bg-terracotta text-white'
                      : 'border-slate-300 bg-white hover:border-terracotta text-charcoal'
                  }`}
                >
                  {slot}
                  <span
                    className={`block text-[10px] font-normal mt-0.5 ${
                      isSelected ? 'text-white/90' : 'text-emerald-600'
                    }`}
                  >
                    {isSelected ? 'Dipilih' : 'Kosong'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right: Sticky Summary Card */}
      <aside className="lg:col-span-4 bg-charcoal text-white p-6 rounded-2xl shadow-lg lg:sticky lg:top-24 space-y-5">
        <div className="border-b border-slate-700 pb-4">
          <span className="text-[10px] font-bold uppercase tracking-widest text-terracotta">
            Ringkasan Booking
          </span>
          <h3 className="text-lg font-extrabold mt-1">{space.name}</h3>
        </div>

        <div className="space-y-2.5 text-xs">
          <div className="flex justify-between text-slate-300">
            <span>Tanggal</span>
            <span className="font-bold text-white">{date}</span>
          </div>
          <div className="flex justify-between text-slate-300">
            <span>Durasi</span>
            <span className="font-bold text-white">{selectedSlots.length} Jam</span>
          </div>
          <div className="bg-charcoal-dark p-3 rounded-xl border border-slate-700">
            <div className="text-[11px] text-slate-400 mb-1">Slot Dipilih:</div>
            <div className="font-semibold text-terracotta">
              {selectedSlots.length > 0 ? selectedSlots.join(', ') : 'Belum ada slot dipilih'}
            </div>
          </div>
        </div>

        <div className="pt-3 border-t border-slate-700 flex items-center justify-between">
          <span className="text-xs text-slate-300">Total Estimasi</span>
          <span className="text-xl font-extrabold text-white">
            Rp {totalPrice.toLocaleString('id-ID')}
          </span>
        </div>

        <button
          type="button"
          disabled={selectedSlots.length === 0}
          onClick={() => router.push('/dashboard')}
          className="w-full py-3.5 rounded-full bg-terracotta hover:bg-terracotta-hover disabled:opacity-50 text-white text-xs font-bold tracking-wide transition cursor-pointer"
        >
          Kunci Slot (15 Menit) &amp; Bayar
        </button>

        <p className="text-[11px] text-slate-400 text-center">
          Status awal <strong>PENDING_PAYMENT</strong> dengan batas pembayaran 15 menit.
        </p>
      </aside>
    </div>
  );
}