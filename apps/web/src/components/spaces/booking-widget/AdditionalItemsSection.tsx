"use client";

import { useLocale, useTranslations } from "next-intl";
import type { SpaceAdditionalItemDto } from "@aurora/types";
import { Minus, Plus } from "lucide-react";
import { formatCurrencyRp } from "@/lib/format";

interface AdditionalItemsSectionProps {
  availableAddons: SpaceAdditionalItemDto[];
  selectedAddons: Record<string, number>;
  selectedCount: number;
  onUpdateAddonQty: (item: SpaceAdditionalItemDto, delta: number) => void;
}

export function AdditionalItemsSection({
  availableAddons,
  selectedAddons,
  selectedCount,
  onUpdateAddonQty,
}: AdditionalItemsSectionProps) {
  const locale = useLocale();
  const t = useTranslations("spaces.detail");
  const tCommon = useTranslations("common");

  if (availableAddons.length === 0) return null;

  return (
    <section className="p-6 rounded-lg border border-(--border-subtle) bg-(--bg-surface) space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-(--border-subtle)">
        <div>
          <h2 className="text-base font-semibold text-(--text-primary)">
            {t("addonsTitle")}{" "}
            <span className="text-xs font-normal text-(--text-muted)">
              ({tCommon("optional")})
            </span>
          </h2>
          <p className="text-xs text-(--text-muted) mt-0.5">
            {t("addonsSubtitle")}
          </p>
        </div>
        {selectedCount > 0 && (
          <span className="px-2.5 py-1 rounded-md bg-(--bg-subtle) font-mono-tabular text-xs font-semibold text-(--text-primary)">
            {t("addonsSelected", { count: selectedCount })}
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
                <div className="text-sm font-medium text-(--text-primary)">
                  {item.name}
                </div>
                {item.description && (
                  <div className="text-xs text-(--text-muted)">
                    {item.description}
                  </div>
                )}
                <div className="font-mono-tabular text-xs font-semibold text-(--text-secondary) pt-0.5">
                  {formatCurrencyRp(item.price, locale)}{" "}
                  <span className="font-normal text-(--text-muted)">
                    /{" "}
                    {item.pricingUnit === "PER_HOUR"
                      ? t("unitHour")
                      : t("unitSession")}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2.5 self-start sm:self-center shrink-0">
                <button
                  type="button"
                  aria-label={t("decreaseItem", { name: item.name })}
                  disabled={qty === 0}
                  onClick={() => onUpdateAddonQty(item, -1)}
                  className="inline-flex items-center justify-center min-w-11 min-h-11 rounded-md border border-(--border-subtle) bg-(--bg-surface) hover:bg-(--bg-subtle) disabled:opacity-35 text-(--text-primary) transition cursor-pointer disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--text-primary)"
                >
                  <Minus className="size-3.5" aria-hidden="true" />
                </button>
                <span className="w-6 text-center font-mono-tabular text-xs font-semibold text-(--text-primary)">
                  {qty}
                </span>
                <button
                  type="button"
                  aria-label={t("increaseItem", { name: item.name })}
                  disabled={qty >= item.maxQty}
                  onClick={() => onUpdateAddonQty(item, 1)}
                  className="inline-flex items-center justify-center min-w-11 min-h-11 rounded-md border border-(--border-subtle) bg-(--bg-surface) hover:bg-(--bg-subtle) disabled:opacity-35 text-(--text-primary) transition cursor-pointer disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--text-primary)"
                >
                  <Plus className="size-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
