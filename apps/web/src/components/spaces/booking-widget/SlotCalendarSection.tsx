'use client';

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

interface SlotCalendarSectionProps {
  date: string;
  onDateChange: (date: string) => void;
  bookedSlots: string[];
  lockedSlots: string[];
  selectedSlots: string[];
  onToggleSlot: (slot: string) => void;
  infoMessage: string | null;
  onInfoMessage: (message: string) => void;
}

export function SlotCalendarSection({
  date,
  onDateChange,
  bookedSlots,
  lockedSlots,
  selectedSlots,
  onToggleSlot,
  infoMessage,
  onInfoMessage,
}: SlotCalendarSectionProps) {
  return (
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
          onChange={(e) => onDateChange(e.target.value)}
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
          const isBooked = bookedSlots.includes(slot);
          const isLocked = lockedSlots.includes(slot);
          const isSelected = selectedSlots.includes(slot);

          if (isBooked) {
            return (
              <button
                key={slot}
                type="button"
                onClick={() =>
                  onInfoMessage(`Slot ${slot} sudah terisi atau dalam jadwal maintenance.`)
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
                  onInfoMessage(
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
              onClick={() => onToggleSlot(slot)}
              className={`min-h-11 py-2.5 px-3 rounded-md border text-xs font-medium transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--text-primary) ${
                isSelected
                  ? 'border-(--text-primary) bg-(--accent-primary) text-(--text-primary)'
                  : 'border-(--border-subtle) bg-(--bg-surface) hover:border-(--text-primary) text-(--text-primary)'
              }`}
            >
              {slot}
              <span
                className={`block text-[10px] mt-0.5 ${
                  isSelected
                    ? 'text-(--text-primary)/80 font-semibold'
                    : 'text-(--status-success-text)'
                }`}
              >
                {isSelected ? 'Dipilih' : 'Kosong'}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
