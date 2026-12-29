"use client";

import { useTranslations } from "next-intl";
import type { SpaceDetailDto } from "@aurora/types";

interface SpaceFacilitiesSectionProps {
  space: SpaceDetailDto;
}

export function SpaceFacilitiesSection({ space }: SpaceFacilitiesSectionProps) {
  const t = useTranslations("spaces.detail");

  return (
    <section className="p-6 rounded-lg border border-(--border-subtle) bg-(--bg-surface) space-y-4">
      <h2 className="text-base font-semibold text-(--text-primary)">
        {t("facilitiesTitle")}
      </h2>
      <p className="text-sm text-(--text-secondary) leading-relaxed max-w-prose">
        {space.description}
      </p>

      <div className="pt-4 border-t border-(--border-subtle)">
        <h3 className="text-xs font-medium text-(--text-muted) mb-3">
          {t("includedTitle")}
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
  );
}
