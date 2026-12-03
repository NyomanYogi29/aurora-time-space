"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { type SpaceItem } from "@/data/mockData";

const ALL_SLOTS = [
  "09:00 - 10:00",
  "10:00 - 11:00",
  "11:00 - 12:00",
  "13:00 - 14:00",
  "14:00 - 15:00",
  "15:00 - 16:00",
  "16:00 - 17:00",
  "17:00 - 18:00",
];

export default function SlotBookingWidget({ space }: { space: SpaceItem }) {
  const router = useRouter();
  const [date, setDate] = useState("2026-12-05");
  const [selectedSlots, setSelectedSlots] = useState<string[]>([
    "10:00 - 11:00",
    "11:00 - 12:00",
  ]);
  const [conflictError, setConflictError] = useState<string | null>(null);

  const toggleSlot = (slot: string) => {
    setConflictError(null);
    setSelectedSlots((prev) =>
      prev.includes(slot) ? prev.filter((s) => s !== slot) : [...prev, slot],
    );
  };

  const totalPrice = selectedSlots.length * space.pricePerHour;

  const handleLockAndBook = () => {
    if (selectedSlots.length === 0) return;

    const draftBooking = {
      id: `bk-${Date.now()}`,
      bookingCode: `AUR-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      spaceName: space.name,
      venueName: space.venueName,
      date,
      slots: `${selectedSlots.join(", ")} (${selectedSlots.length} Jam)`,
      totalPrice,
      status: "PENDING_PAYMENT",
    };

    sessionStorage.setItem(
      "aurora_latest_booking",
      JSON.stringify(draftBooking),
    );
    router.push("/dashboard");
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Kolom Kiri (8 Kolom): Deskripsi, Fasilitas & Kalender Slot */}
      <div className="lg:col-span-8 space-y-6">
        <section className="p-6 rounded-lg border border-(--border-subtle) bg-(--bg-surface) space-y-4">
          <h2 className="text-base font-semibold text-(--text-primary)">
            Deskripsi &amp; Spesifikasi Fasilitas
          </h2>
          <p className="text-sm text-(--text-secondary) leading-relaxed max-w-prose">
            {space.description}
          </p>

          <div className="pt-4 border-t border-(--border-subtle)">
            <h3 className="text-xs font-medium text-(--text-muted) mb-3">
              Peralatan &amp; Fasilitas Termasuk
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-[13px]">
              {space.facilities.map((fac) => (
                <div
                  key={fac.id}
                  className="px-3.5 py-2.5 rounded-md bg-(--bg-subtle) text-(--text-primary)"
                >
                  <div className="font-medium">{fac.name}</div>
                  {fac.notes && (
                    <div className="text-xs text-(--text-muted) mt-0.5">
                      {fac.notes}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Kalender Slot Real-Time */}
        <section className="p-6 rounded-lg border border-(--border-subtle) bg-(--bg-surface) space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-(--border-subtle)">
            <div>
              <h2 className="text-base font-semibold text-(--text-primary)">
                Kalender Ketersediaan Slot
              </h2>
              <p className="text-xs text-(--text-muted) mt-0.5">
                Pilih satu atau beberapa slot jam yang berstatus kosong.
              </p>
            </div>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="px-3 py-2 rounded-lg border border-(--border-subtle) bg-(--bg-canvas) font-mono-tabular text-xs font-medium text-(--text-primary)"
            />
          </div>

          {/* Legenda Status */}
          <div className="flex flex-wrap items-center gap-4 text-xs text-(--text-muted)">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs border border-(--border-subtle) bg-(--bg-surface)" />
              Kosong
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-(--accent-primary)" />
              Dipilih
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-(--status-warning-bg) border border-amber-300" />
              Dikunci User Lain (15m)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-(--bg-subtle)" />
              Terisi / Maintenance
            </span>
          </div>

          {conflictError && (
            <div className="p-3.5 rounded-lg bg-(--status-danger-bg) text-(--status-danger-text) text-xs font-medium">
              {conflictError}
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 font-mono-tabular">
            {ALL_SLOTS.map((slot) => {
              const isBooked = space.bookedSlots.includes(slot);
              const isLocked = space.lockedSlots.includes(slot);
              const isSelected = selectedSlots.includes(slot);

              if (isBooked) {
                return (
                  <button
                    key={slot}
                    type="button"
                    onClick={() =>
                      setConflictError(
                        `Slot ${slot} sudah terisi atau dalam jadwal maintenance.`,
                      )
                    }
                    className="py-2.5 px-3 rounded-md border border-(--border-subtle) bg-(--bg-subtle) text-xs text-(--text-muted) line-through cursor-not-allowed"
                  >
                    {slot}
                    <span className="block text-[10px] no-underline mt-0.5">
                      Terisi
                    </span>
                  </button>
                );
              }

              if (isLocked) {
                return (
                  <button
                    key={slot}
                    type="button"
                    onClick={() =>
                      setConflictError(
                        `Slot ${slot} sedang dikunci pengguna lain (menunggu pembayaran 15 menit).`,
                      )
                    }
                    className="py-2.5 px-3 rounded-md border border-amber-300 bg-(--status-warning-bg) text-xs text-(--status-warning-text) cursor-not-allowed"
                  >
                    {slot}
                    <span className="block text-[10px] mt-0.5">Hold 15m</span>
                  </button>
                );
              }

              return (
                <button
                  key={slot}
                  type="button"
                  onClick={() => toggleSlot(slot)}
                  className={`py-2.5 px-3 rounded-md border text-xs font-medium transition cursor-pointer ${
                    isSelected
                      ? "border-(--accent-primary) bg-(--accent-primary) text-(--accent-contrast)"
                      : "border-(--border-subtle) bg-(--bg-surface) hover:border-(--text-primary) text-(--text-primary)"
                  }`}
                >
                  {slot}
                  <span
                    className={`block text-[10px] mt-0.5 ${
                      isSelected
                        ? "text-white/90"
                        : "text-(--status-success-text)"
                    }`}
                  >
                    {isSelected ? "Dipilih" : "Kosong"}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Kolom Kanan (4 Kolom): Sticky Summary Card tanpa Nested Card */}
      <aside className="lg:col-span-4 p-6 rounded-lg border border-(--border-subtle) bg-(--bg-surface) lg:sticky lg:top-24 space-y-5">
        <div className="pb-4 border-b border-(--border-subtle)">
          <span className="text-xs font-medium text-(--text-muted)">
            Ringkasan Reservasi
          </span>
          <h3 className="text-base font-semibold text-(--text-primary) mt-0.5 line-clamp-1">
            {space.name}
          </h3>
        </div>

        <div className="space-y-3 text-[13px]">
          <div className="flex justify-between">
            <span className="text-(--text-muted)">Tanggal</span>
            <span className="font-mono-tabular font-medium text-(--text-primary)">
              {date}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-(--text-muted)">Durasi Sewa</span>
            <span className="font-mono-tabular font-medium text-(--text-primary)">
              {selectedSlots.length} Jam
            </span>
          </div>
          <div className="pt-2 border-t border-(--border-subtle)">
            <div className="text-xs text-(--text-muted) mb-1">
              Slot Terpilih:
            </div>
            <div className="font-mono-tabular text-xs font-medium text-(--text-primary)">
              {selectedSlots.length > 0
                ? selectedSlots.join(", ")
                : "Belum ada slot dipilih"}
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-(--border-subtle) flex items-baseline justify-between">
          <span className="text-xs font-medium text-(--text-muted)">
            Total Tagihan
          </span>
          <span className="font-mono-tabular text-xl font-bold text-(--text-primary)">
            Rp {totalPrice.toLocaleString("id-ID")}
          </span>
        </div>

        <button
          type="button"
          disabled={selectedSlots.length === 0}
          onClick={handleLockAndBook}
          className="w-full py-2.5 px-4 rounded-md bg-(--accent-primary) hover:bg-(--accent-hover) disabled:opacity-40 text-(--accent-contrast) text-sm font-semibold transition cursor-pointer"
        >
          Kunci Slot (15 Menit) &amp; Bayar
        </button>

        <p className="text-xs text-(--text-muted) leading-relaxed">
          Status awal{" "}
          <span className="font-mono-tabular font-medium">PENDING_PAYMENT</span>
          . Selesaikan pembayaran sebelum batas waktu 15 menit berakhir.
        </p>
      </aside>
    </div>
  );
}
