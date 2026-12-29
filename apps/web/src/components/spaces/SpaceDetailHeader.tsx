"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import type { SpaceDetailDto } from "@aurora/types";
import { ArrowLeft, Star } from "lucide-react";
import { formatCurrencyRp } from "@/lib/format";

interface SpaceDetailHeaderProps {
  space: SpaceDetailDto;
  avgRating: string;
  reviewCount: number;
}

export function SpaceDetailHeader({
  space,
  avgRating,
  reviewCount,
}: SpaceDetailHeaderProps) {
  const locale = useLocale();
  const t = useTranslations("spaces.detail");
  const tCategory = useTranslations("enums.spaceCategory");

  return (
    <div className="space-y-4 pb-6 border-b border-(--border-subtle)">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/spaces"
          className="min-h-11 inline-flex items-center gap-1.5 text-[13px] font-medium text-(--text-secondary) hover:text-(--text-primary) transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--text-primary)"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          <span>{t("backToCatalog")}</span>
        </Link>

        <nav className="flex items-center gap-2 text-xs text-(--text-muted)">
          <Link href="/" className="hover:text-(--text-primary)">
            {t("home")}
          </Link>
          <span>/</span>
          <Link href="/spaces" className="hover:text-(--text-primary)">
            {t("catalog")}
          </Link>
          <span>/</span>
          <span className="text-(--text-primary) font-medium line-clamp-1">
            {space.name}
          </span>
        </nav>
      </div>

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pt-2">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="px-2.5 py-0.5 rounded-md bg-(--bg-subtle) text-xs font-medium text-(--text-secondary)">
              {tCategory(space.category)}
            </span>
            <span className="px-2.5 py-0.5 rounded-md bg-(--status-success-bg) text-(--status-success-text) text-xs font-semibold">
              {t("verified")}
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-(--status-warning-bg) text-(--status-warning-text) font-mono-tabular text-xs font-semibold">
              <Star className="size-3.5 fill-current" aria-hidden="true" />
              {avgRating} {t("reviewsCount", { count: reviewCount })}
            </span>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-[-0.02em] text-(--text-primary)">
            {space.name}
          </h1>
          <p className="text-[13px] text-(--text-muted) mt-1">
            {space.venue.name} • {space.venue.address} •{" "}
            {t("maxCapacity", { count: space.capacity })}
          </p>
        </div>

        <div className="md:text-right font-mono-tabular">
          <div className="text-xs text-(--text-muted)">{t("rentalRate")}</div>
          <div className="text-2xl font-bold text-(--text-primary)">
            {formatCurrencyRp(space.pricePerHour, locale)}
            <span className="text-xs font-normal text-(--text-muted)">
              {" "}
              {t("perHour")}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
