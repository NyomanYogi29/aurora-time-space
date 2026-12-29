"use client";

import { useTranslations } from "next-intl";
import type { SpaceSlotDto } from "@aurora/types";
import { Skeleton } from "@aurora/ui/components/ui/skeleton";

interface SlotCalendarSectionProps {
  date: string;
  onDateChange: (date: string) => void;
  slots: SpaceSlotDto[];
  loading?: boolean;
  error?: string | null;
  selectedSlots: string[];
  onToggleSlot: (slot: SpaceSlotDto) => void;
  infoMessage: string | null;
  onInfoMessage: (message: string) => void;
}

export function formatSlotLabel(
  slot: Pick<SpaceSlotDto, "startTime" | "endTime">,
): string {
  return `${slot.startTime} - ${slot.endTime}`;
}

export function SlotCalendarSection({
  date,
  onDateChange,
  slots,
  loading = false,
  error = null,
  selectedSlots,
  onToggleSlot,
  infoMessage,
  onInfoMessage,
}: SlotCalendarSectionProps) {
  const t = useTranslations("spaces.slots");

  return (
    <section className="p-6 rounded-lg border border-(--border-subtle) bg-(--bg-surface) space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-(--border-subtle)">
        <div>
          <h2 className="text-base font-semibold text-(--text-primary)">
            {t("title")}
          </h2>
          <p className="text-xs text-(--text-muted) mt-0.5">{t("subtitle")}</p>
        </div>
        <input
          type="date"
          aria-label={t("pickDateAria")}
          value={date}
          onChange={(e) => onDateChange(e.target.value)}
          className="min-h-11 px-3 py-2 rounded-lg border border-(--border-subtle) bg-(--bg-canvas) font-mono-tabular text-xs font-medium text-(--text-primary) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--text-primary)"
        />
      </div>

      <div className="flex flex-wrap items-center gap-4 text-xs text-(--text-muted)">
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-xs border border-(--border-subtle) bg-(--bg-surface)" />
          {t("legendAvailable")}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-xs bg-(--accent-primary)" />
          {t("legendSelected")}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-xs bg-(--status-warning-bg) border border-(--status-warning-text)/40" />
          {t("legendLocked")}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-xs bg-(--bg-subtle)" />
          {t("legendBooked")}
        </span>
      </div>

      {infoMessage && (
        <div className="p-3.5 rounded-lg bg-(--status-danger-bg) text-(--status-danger-text) text-xs font-medium">
          {infoMessage}
        </div>
      )}

      {error && (
        <div className="p-3.5 rounded-lg bg-(--status-danger-bg) text-(--status-danger-text) text-xs font-medium">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {Array.from({ length: 8 }).map((_, idx) => (
            <Skeleton key={idx} className="h-14 w-full rounded-md" />
          ))}
        </div>
      ) : slots.length === 0 ? (
        <p className="text-xs text-(--text-muted)">{t("noSlots")}</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 font-mono-tabular">
          {slots.map((slot) => {
            const label = formatSlotLabel(slot);
            const isBookedOrMaint =
              slot.status === "BOOKED" || slot.status === "MAINTENANCE";
            const isLocked = slot.status === "LOCKED";
            const isSelected = selectedSlots.includes(label);

            if (isBookedOrMaint) {
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() =>
                    onInfoMessage(
                      slot.status === "MAINTENANCE"
                        ? t("maintenanceMsg", { label })
                        : t("bookedMsg", { label }),
                    )
                  }
                  className="min-h-11 py-2.5 px-3 rounded-md border border-(--border-subtle) bg-(--bg-subtle) text-xs text-(--text-muted) line-through cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--text-primary)"
                >
                  {label}
                  <span className="block text-[10px] no-underline mt-0.5">
                    {slot.status === "MAINTENANCE"
                      ? t("statusMaintenance")
                      : t("statusBooked")}
                  </span>
                </button>
              );
            }

            if (isLocked) {
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => onInfoMessage(t("lockedMsg", { label }))}
                  className="min-h-11 py-2.5 px-3 rounded-md border border-(--status-warning-text)/40 bg-(--status-warning-bg) text-xs text-(--status-warning-text) cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--text-primary)"
                >
                  {label}
                  <span className="block text-[10px] mt-0.5">
                    {t("statusHold")}
                  </span>
                </button>
              );
            }

            return (
              <button
                key={label}
                type="button"
                onClick={() => onToggleSlot(slot)}
                className={`min-h-11 py-2.5 px-3 rounded-md border text-xs font-medium transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--text-primary) ${
                  isSelected
                    ? "border-(--text-primary) bg-(--accent-primary) text-(--accent-contrast)"
                    : "border-(--border-subtle) bg-(--bg-surface) hover:border-(--text-primary) text-(--text-primary)"
                }`}
              >
                {label}
                <span
                  className={`block text-[10px] mt-0.5 ${
                    isSelected
                      ? "text-(--accent-contrast)/85 font-semibold"
                      : "text-(--status-success-text)"
                  }`}
                >
                  {isSelected ? t("statusSelected") : t("statusAvailable")}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
