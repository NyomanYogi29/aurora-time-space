"use client";

import Image from "next/image";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import type { SpaceSummaryDto } from "@aurora/types";
import { Star } from "lucide-react";
import { formatCurrencyRp } from "@/lib/format";

interface SpaceCatalogCardProps {
  space: SpaceSummaryDto;
}

export function SpaceCatalogCard({ space }: SpaceCatalogCardProps) {
  const locale = useLocale();
  const t = useTranslations("spaces.card");
  const tCategory = useTranslations("enums.spaceCategory");

  return (
    <article className="rounded-lg border border-(--border-subtle) bg-(--bg-surface) overflow-hidden flex flex-col">
      <div className="h-44 relative bg-(--bg-subtle) border-b border-(--border-subtle)">
        <Image
          src={space.primaryImage}
          alt={space.name}
          fill
          sizes="(max-width: 768px) 100vw, 33vw"
          className="object-cover"
        />
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between text-xs text-(--text-muted)">
            <span>{tCategory(space.category)}</span>
            <span className="font-mono-tabular">
              {t("maxCapacity", { count: space.capacity })}
            </span>
          </div>

          <h3
            title={space.name}
            className="text-base font-semibold text-(--text-primary) mt-1 line-clamp-1"
          >
            {space.name}
          </h3>
          <p
            title={space.venue.name}
            className="text-[13px] text-(--text-muted) mt-0.5 line-clamp-1"
          >
            {space.venue.name} • {space.venue.city}
          </p>

          <div className="mt-3 flex items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-(--status-warning-bg) text-(--status-warning-text) font-mono-tabular font-semibold">
              <Star className="size-3 fill-current" aria-hidden="true" />
              {space.avgRating > 0 ? space.avgRating.toFixed(1) : t("newRating")}
            </span>
            <span className="text-(--text-muted)">
              {t("reviews", { count: space.reviewCount })}
            </span>
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-(--border-subtle) flex items-center justify-between">
          <div className="font-mono-tabular">
            <span className="text-sm font-bold text-(--text-primary)">
              {formatCurrencyRp(space.pricePerHour, locale)}
            </span>
            <span className="text-xs text-(--text-muted)">{t("perHour")}</span>
          </div>
          <Link
            href={`/spaces/${space.slug}`}
            className="min-h-11 inline-flex items-center px-3.5 py-2 rounded-md bg-(--accent-primary) hover:bg-(--accent-hover) text-(--accent-contrast) text-[13px] font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--text-primary)"
          >
            {t("viewDetail")}
          </Link>
        </div>
      </div>
    </article>
  );
}
