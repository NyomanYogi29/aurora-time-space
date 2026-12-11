'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from '@/lib/auth-client';
import {
  ADDITIONAL_ITEMS_BY_CATEGORY,
  MOCK_REVIEWS,
  type AdditionalItem,
  type SpaceItem,
  type SpaceReview,
} from '@/data/mockData';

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
  const { data: session } = useSession();
  const [date, setDate] = useState('2026-12-05');
  const [selectedSlots, setSelectedSlots] = useState<string[]>(['10:00 - 11:00']);
  const [selectedAddons, setSelectedAddons] = useState<Record<string, number>>({});
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [customReviews] = useState<SpaceReview[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const saved = localStorage.getItem('aurora_custom_reviews');
      if (saved) {
        const parsed = JSON.parse(saved) as SpaceReview[];
        return parsed.filter((r) => r.spaceSlug === space.slug);
      }
    } catch {
      // Abaikan jika storage tidak tersedia
    }
    return [];
  });

  const spaceReviews = [
    ...customReviews,
    ...MOCK_REVIEWS.filter((r) => r.spaceSlug === space.slug),
  ];

  const averageRating =
    spaceReviews.length > 0
      ? (spaceReviews.reduce((sum, r) => sum + r.rating, 0) / spaceReviews.length).toFixed(1)
      : '5.0';

  const availableAddons: AdditionalItem[] = ADDITIONAL_ITEMS_BY_CATEGORY[space.category] ?? [];

  const toggleSlot = (slot: string) => {
    setInfoMessage(null);
    setSelectedSlots((prev) =>
      prev.includes(slot) ? prev.filter((s) => s !== slot) : [...prev, slot]
    );
  };

  const updateAddonQty = (item: AdditionalItem, delta: number) => {
    setSelectedAddons((prev) => {
      const current = prev[item.id] ?? 0;
      const next = Math.min(item.maxQty, Math.max(0, current + delta));
      if (next === 0) {
        const nextMap = { ...prev };
        delete nextMap[item.id];
        return nextMap;
      }
      return { ...prev, [item.id]: next };
    });
  };

  const durationHours = selectedSlots.length;
  const roomSubtotal = durationHours * space.pricePerHour;

  const selectedAddonDetails = availableAddons
    .filter((item) => (selectedAddons[item.id] ?? 0) > 0)
    .map((item) => {
      const qty = selectedAddons[item.id] ?? 0;
      const multiplier = item.billingType === 'PER_HOUR' ? Math.max(1, durationHours) : 1;
      const subtotal = item.price * qty * multiplier;
      return { ...item, qty, subtotal };
    });

  const addonsSubtotal = selectedAddonDetails.reduce((sum, item) => sum + item.subtotal, 0);
  const totalPrice = roomSubtotal + addonsSubtotal;

  const handleBookAttempt = () => {
    if (selectedSlots.length === 0) return;

    const draftBooking = {
      spaceSlug: space.slug,
      spaceName: space.name,
      date,
      slots: selectedSlots,
      additionalItems: selectedAddonDetails.map((item) => ({
        id: item.id,
        name: item.name,
        qty: item.qty,
        billingType: item.billingType,
        subtotal: item.subtotal,
      })),
      roomSubtotal,
      addonsSubtotal,
      totalPrice,
    };
    sessionStorage.setItem('aurora_pending_booking_draft', JSON.stringify(draftBooking));

    if (session?.user) {
      setInfoMessage(
        `[DATA SIMULASI] Draft kunci slot (${selectedSlots.length} jam) tersimpan untuk ${session.user.name}. Integrasi API penguncian jadwal 15 menit & pembayaran sedang disiapkan.`
      );
      return;
    }

    router.push(`/login?redirect=/spaces/${space.slug}`);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Kolom Kiri (8 Kolom): Deskripsi, Fasilitas, Kalender Slot, Additional Items & Ulasan */}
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
                  {fac.notes && <div className="text-xs text-(--text-muted) mt-0.5">{fac.notes}</div>}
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
                Periksa slot jam yang kosong. Login diperlukan untuk mengunci jadwal.
              </p>
            </div>
            <input
              type="date"
              aria-label="Pilih tanggal sewa"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="min-h-11 px-3 py-2 rounded-lg border border-(--border-subtle) bg-(--bg-canvas) font-mono-tabular text-xs font-medium text-(--text-primary) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--text-primary)"
            />
          </div>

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
              <span className="w-3 h-3 rounded-xs bg-(--status-warning-bg) border border-(--status-warning-text)/40" />
              Dikunci User Lain (15m)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-(--bg-subtle)" />
              Terisi / Maintenance
            </span>
          </div>

          {infoMessage && (
            <div className="p-3.5 rounded-lg bg-(--status-danger-bg) text-(--status-danger-text) text-xs font-medium">
              {infoMessage}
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
                      setInfoMessage(`Slot ${slot} sudah terisi atau dalam jadwal maintenance.`)
                    }
                    className="min-h-11 py-2.5 px-3 rounded-md border border-(--border-subtle) bg-(--bg-subtle) text-xs text-(--text-muted) line-through cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--text-primary)"
                  >
                    {slot}
                    <span className="block text-[10px] no-underline mt-0.5">Terisi</span>
                  </button>
                );
              }

              if (isLocked) {
                return (
                  <button
                    key={slot}
                    type="button"
                    onClick={() =>
                      setInfoMessage(
                        `Slot ${slot} sedang dikunci pengguna lain (menunggu pembayaran 15 menit).`
                      )
                    }
                    className="min-h-11 py-2.5 px-3 rounded-md border border-(--status-warning-text)/40 bg-(--status-warning-bg) text-xs text-(--status-warning-text) cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--text-primary)"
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
                  className={`min-h-11 py-2.5 px-3 rounded-md border text-xs font-medium transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--text-primary) ${
                    isSelected
                      ? 'border-(--text-primary) bg-(--accent-primary) text-(--text-primary)'
                      : 'border-(--border-subtle) bg-(--bg-surface) hover:border-(--text-primary) text-(--text-primary)'
                  }`}
                >
                  {slot}
                  <span
                    className={`block text-[10px] mt-0.5 ${
                      isSelected ? 'text-(--text-primary)/80 font-semibold' : 'text-(--status-success-text)'
                    }`}
                  >
                    {isSelected ? 'Dipilih' : 'Kosong'}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Additional Items (Alat Tambahan Opsional) */}
        {availableAddons.length > 0 && (
          <section className="p-6 rounded-lg border border-(--border-subtle) bg-(--bg-surface) space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-(--border-subtle)">
              <div>
                <h2 className="text-base font-semibold text-(--text-primary)">
                  Alat &amp; Layanan Tambahan{' '}
                  <span className="text-xs font-normal text-(--text-muted)">(Opsional)</span>
                </h2>
                <p className="text-xs text-(--text-muted) mt-0.5">
                  Tambahkan perlengkapan pendukung sesuai kebutuhan acara atau sesi Anda.
                </p>
              </div>
              {selectedAddonDetails.length > 0 && (
                <span className="px-2.5 py-1 rounded-md bg-(--bg-subtle) font-mono-tabular text-xs font-semibold text-(--text-primary)">
                  {selectedAddonDetails.reduce((acc, i) => acc + i.qty, 0)} item dipilih
                </span>
              )}
            </div>

            <div className="divide-y divide-(--border-subtle)">
              {availableAddons.map((item) => {
                const qty = selectedAddons[item.id] ?? 0;
                return (
                  <div
                    key={item.id}
                    className="py-3.5 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-0.5">
                      <div className="text-sm font-medium text-(--text-primary)">{item.name}</div>
                      {item.notes && (
                        <div className="text-xs text-(--text-muted)">{item.notes}</div>
                      )}
                      <div className="font-mono-tabular text-xs font-semibold text-(--text-secondary) pt-0.5">
                        Rp {item.price.toLocaleString('id-ID')}{' '}
                        <span className="font-normal text-(--text-muted)">/ {item.unitLabel}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 self-start sm:self-center shrink-0">
                      <button
                        type="button"
                        aria-label={`Kurangi ${item.name}`}
                        disabled={qty === 0}
                        onClick={() => updateAddonQty(item, -1)}
                        className="min-w-11 min-h-11 rounded-md border border-(--border-subtle) bg-(--bg-surface) hover:bg-(--bg-subtle) disabled:opacity-35 text-sm font-semibold text-(--text-primary) transition cursor-pointer disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--text-primary)"
                      >
                        −
                      </button>
                      <span className="w-6 text-center font-mono-tabular text-xs font-semibold text-(--text-primary)">
                        {qty}
                      </span>
                      <button
                        type="button"
                        aria-label={`Tambah ${item.name}`}
                        disabled={qty >= item.maxQty}
                        onClick={() => updateAddonQty(item, 1)}
                        className="min-w-11 min-h-11 rounded-md border border-(--border-subtle) bg-(--bg-surface) hover:bg-(--bg-subtle) disabled:opacity-35 text-sm font-semibold text-(--text-primary) transition cursor-pointer disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--text-primary)"
                      >
                        +
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Ulasan Penyewa Terverifikasi */}
        <section className="p-6 rounded-lg border border-(--border-subtle) bg-(--bg-surface) space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-(--border-subtle)">
            <div>
              <h2 className="text-base font-semibold text-(--text-primary)">
                Ulasan Penyewa Terverifikasi
              </h2>
              <p className="text-xs text-(--text-muted) mt-0.5">
                Hanya pengguna dengan sesi selesai yang dapat memberikan ulasan.
              </p>
            </div>
            <div className="flex items-center gap-2 font-mono-tabular">
              <span className="text-lg font-bold text-(--text-primary)">★ {averageRating}</span>
              <span className="text-xs text-(--text-muted)">/ 5.0 ({spaceReviews.length} ulasan)</span>
            </div>
          </div>

          {spaceReviews.length === 0 ? (
            <p className="text-xs text-(--text-muted)">
              Belum ada ulasan untuk ruangan ini.
            </p>
          ) : (
            <div className="space-y-4">
              {spaceReviews.map((review) => (
                <article
                  key={review.id}
                  className="p-4 rounded-md bg-(--bg-subtle) space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-(--text-primary)">
                        {review.authorName}
                      </span>
                      {review.verifiedBooking && (
                        <span className="px-2 py-0.5 rounded bg-(--status-success-bg) text-(--status-success-text) text-[10px] font-semibold">
                          Sesi Terverifikasi
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-(--text-muted)">{review.createdAt}</span>
                  </div>

                  <div className="text-xs font-mono-tabular text-(--status-warning-text) font-semibold">
                    {'★'.repeat(review.rating)}
                    <span className="text-(--text-muted)">{'☆'.repeat(5 - review.rating)}</span>
                  </div>

                  <p className="text-[13px] text-(--text-secondary) leading-relaxed">
                    {review.comment}
                  </p>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Kolom Kanan (4 Kolom): Sticky Summary Card */}
      <aside className="lg:col-span-4 p-6 rounded-lg border border-(--border-subtle) bg-(--bg-surface) lg:sticky lg:top-24 space-y-5">
        <div className="pb-4 border-b border-(--border-subtle)">
          <span className="text-xs font-medium text-(--text-muted)">Estimasi Biaya Sewa</span>
          <h3 className="text-base font-semibold text-(--text-primary) mt-0.5 line-clamp-1">
            {space.name}
          </h3>
        </div>

        <div className="space-y-3 text-[13px]">
          <div className="flex justify-between">
            <span className="text-(--text-muted)">Tanggal</span>
            <span className="font-mono-tabular font-medium text-(--text-primary)">{date}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-(--text-muted)">Durasi Sewa</span>
            <span className="font-mono-tabular font-medium text-(--text-primary)">
              {durationHours} Jam
            </span>
          </div>
          <div className="pt-2 border-t border-(--border-subtle)">
            <div className="text-xs text-(--text-muted) mb-1">Slot Terpilih:</div>
            <div className="font-mono-tabular text-xs font-medium text-(--text-primary)">
              {selectedSlots.length > 0 ? selectedSlots.join(', ') : 'Belum ada slot dipilih'}
            </div>
          </div>

          {selectedAddonDetails.length > 0 && (
            <div className="pt-2 border-t border-(--border-subtle) space-y-1.5">
              <div className="text-xs text-(--text-muted)">Alat Tambahan:</div>
              {selectedAddonDetails.map((item) => (
                <div key={item.id} className="flex justify-between gap-2 text-xs">
                  <span className="text-(--text-secondary) line-clamp-1">
                    {item.name} ×{item.qty}
                    {item.billingType === 'PER_HOUR' && durationHours > 0
                      ? ` (${durationHours}j)`
                      : ''}
                  </span>
                  <span className="font-mono-tabular font-medium text-(--text-primary) shrink-0">
                    Rp {item.subtotal.toLocaleString('id-ID')}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="pt-4 border-t border-(--border-subtle) space-y-2">
          <div className="flex justify-between text-xs text-(--text-muted)">
            <span>Sewa Ruangan ({durationHours} jam)</span>
            <span className="font-mono-tabular">Rp {roomSubtotal.toLocaleString('id-ID')}</span>
          </div>
          {addonsSubtotal > 0 && (
            <div className="flex justify-between text-xs text-(--text-muted)">
              <span>Alat Tambahan</span>
              <span className="font-mono-tabular">Rp {addonsSubtotal.toLocaleString('id-ID')}</span>
            </div>
          )}
          <div className="pt-2 flex items-baseline justify-between">
            <span className="text-xs font-semibold text-(--text-primary)">Total Estimasi</span>
            <span className="font-mono-tabular text-xl font-bold text-(--text-primary)">
              Rp {totalPrice.toLocaleString('id-ID')}
            </span>
          </div>
        </div>

        <button
          type="button"
          disabled={selectedSlots.length === 0}
          onClick={handleBookAttempt}
          className="min-h-11 w-full py-2.5 px-4 rounded-md bg-(--accent-primary) hover:bg-(--accent-hover) disabled:opacity-40 text-(--text-primary) text-sm font-semibold transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--text-primary)"
        >
          {session?.user ? 'Kunci Slot (Simulasi)' : 'Masuk untuk Kunci Slot'}
        </button>

        <p className="text-xs text-(--text-muted) leading-relaxed">
          {session?.user
            ? `Masuk sebagai ${session.user.name}. Klik tombol di atas untuk menyimpan draft jadwal (data simulasi).`
            : 'Anda sedang menjelajah sebagai Guest. Masuk atau daftar akun terlebih dahulu untuk mengunci jadwal selama 15 menit.'}
        </p>
      </aside>
    </div>
  );
}