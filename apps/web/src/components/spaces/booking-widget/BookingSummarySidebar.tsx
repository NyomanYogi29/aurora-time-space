"use client";

import { useLocale, useTranslations } from "next-intl";
import type { SpaceAdditionalItemDto } from "@aurora/types";
import { formatCurrencyRp } from "@/lib/format";

export interface SelectedAddonDetail extends SpaceAdditionalItemDto {
  qty: number;
  subtotal: number;
}

interface BookingSummarySidebarProps {
  spaceName: string;
  date: string;
  durationHours: number;
  selectedSlots: string[];
  selectedAddonDetails: SelectedAddonDetail[];
  roomSubtotal: number;
  addonsSubtotal: number;
  totalPrice: number;
  userName?: string | null;
  isSubmitting?: boolean;
  onBookAttempt: () => void;
}

export function BookingSummarySidebar({
  spaceName,
  date,
  durationHours,
  selectedSlots,
  selectedAddonDetails,
  roomSubtotal,
  addonsSubtotal,
  totalPrice,
  userName,
  isSubmitting = false,
  onBookAttempt,
}: BookingSummarySidebarProps) {
  const locale = useLocale();
  const t = useTranslations("spaces.summary");

  return (
    <aside className="lg:col-span-4 p-6 rounded-lg border border-(--border-subtle) bg-(--bg-surface) lg:sticky lg:top-24 space-y-5">
      <div className="pb-4 border-b border-(--border-subtle)">
        <span className="text-xs font-medium text-(--text-muted)">
          {t("title")}
        </span>
        <h3 className="text-base font-semibold text-(--text-primary) mt-0.5 line-clamp-1">
          {spaceName}
        </h3>
      </div>

      <div className="space-y-3 text-[13px]">
        <div className="flex justify-between">
          <span className="text-(--text-muted)">{t("date")}</span>
          <span className="font-mono-tabular font-medium text-(--text-primary)">
            {date}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-(--text-muted)">{t("duration")}</span>
          <span className="font-mono-tabular font-medium text-(--text-primary)">
            {t("hours", { count: durationHours })}
          </span>
        </div>
        <div className="pt-2 border-t border-(--border-subtle)">
          <div className="text-xs text-(--text-muted) mb-1">
            {t("selectedSlots")}
          </div>
          <div className="font-mono-tabular text-xs font-medium text-(--text-primary)">
            {selectedSlots.length > 0
              ? selectedSlots.join(", ")
              : t("noSlotsSelected")}
          </div>
        </div>

        {selectedAddonDetails.length > 0 && (
          <div className="pt-2 border-t border-(--border-subtle) space-y-1.5">
            <div className="text-xs text-(--text-muted)">
              {t("addonsLabel")}
            </div>
            {selectedAddonDetails.map((item) => (
              <div key={item.id} className="flex justify-between gap-2 text-xs">
                <span className="text-(--text-secondary) line-clamp-1">
                  {item.name} ×{item.qty}
                  {item.pricingUnit === "PER_HOUR" && durationHours > 0
                    ? ` (${durationHours}h)`
                    : ""}
                </span>
                <span className="font-mono-tabular font-medium text-(--text-primary) shrink-0">
                  {formatCurrencyRp(item.subtotal, locale)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="pt-4 border-t border-(--border-subtle) space-y-2">
        <div className="flex justify-between text-xs text-(--text-muted)">
          <span>{t("roomSubtotal", { count: durationHours })}</span>
          <span className="font-mono-tabular">
            {formatCurrencyRp(roomSubtotal, locale)}
          </span>
        </div>
        {addonsSubtotal > 0 && (
          <div className="flex justify-between text-xs text-(--text-muted)">
            <span>{t("addonsLabel")}</span>
            <span className="font-mono-tabular">
              {formatCurrencyRp(addonsSubtotal, locale)}
            </span>
          </div>
        )}
        <div className="pt-2 flex items-baseline justify-between">
          <span className="text-xs font-semibold text-(--text-primary)">
            {t("totalEstimate")}
          </span>
          <span className="font-mono-tabular text-xl font-bold text-(--text-primary)">
            {formatCurrencyRp(totalPrice, locale)}
          </span>
        </div>
      </div>

      <button
        type="button"
        disabled={selectedSlots.length === 0 || isSubmitting}
        onClick={onBookAttempt}
        className="min-h-11 w-full py-2.5 px-4 rounded-md bg-(--accent-primary) hover:bg-(--accent-hover) disabled:opacity-40 text-(--accent-contrast) text-sm font-semibold transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--text-primary)"
      >
        {isSubmitting
          ? t("submitting")
          : userName
            ? t("ctaLockAndPay")
            : t("ctaLoginToBook")}
      </button>

      <p className="text-xs text-(--text-muted) leading-relaxed">
        {userName ? t("loggedInNote", { name: userName }) : t("guestNote")}
      </p>
    </aside>
  );
}
