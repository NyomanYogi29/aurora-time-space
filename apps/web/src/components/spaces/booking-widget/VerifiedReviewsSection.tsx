"use client";

import { useLocale, useTranslations } from "next-intl";
import type { SpaceReviewDto } from "@aurora/types";
import { Star } from "lucide-react";
import { formatLocalizedDate } from "@/lib/format";

interface VerifiedReviewsSectionProps {
  reviews: SpaceReviewDto[];
  averageRating: string;
}

export function VerifiedReviewsSection({
  reviews,
  averageRating,
}: VerifiedReviewsSectionProps) {
  const locale = useLocale();
  const t = useTranslations("spaces.detail");

  return (
    <section className="p-6 rounded-lg border border-(--border-subtle) bg-(--bg-surface) space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-(--border-subtle)">
        <div>
          <h2 className="text-base font-semibold text-(--text-primary)">
            {t("reviewsTitle")}
          </h2>
          <p className="text-xs text-(--text-muted) mt-0.5">
            {t("reviewsSubtitle")}
          </p>
        </div>
        <div className="flex items-center gap-2 font-mono-tabular">
          <span className="inline-flex items-center gap-1 text-lg font-bold text-(--text-primary)">
            <Star
              className="size-4 fill-current text-(--status-warning-text)"
              aria-hidden="true"
            />
            {averageRating}
          </span>
          <span className="text-xs text-(--text-muted)">
            {t("reviewsSummary", { count: reviews.length })}
          </span>
        </div>
      </div>

      {reviews.length === 0 ? (
        <p className="text-xs text-(--text-muted)">{t("noReviews")}</p>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => (
            <article
              key={review.id}
              className="p-4 rounded-md bg-(--bg-subtle) space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-(--text-primary)">
                    {review.author.name}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-(--status-success-bg) text-(--status-success-text) text-[10px] font-semibold">
                    {t("verifiedSession")}
                  </span>
                </div>
                <span className="text-[11px] text-(--text-muted)">
                  {formatLocalizedDate(review.createdAt, locale)}
                </span>
              </div>

              <div
                className="inline-flex items-center gap-0.5 text-(--status-warning-text)"
                aria-label={t("ratingAria", { rating: review.rating })}
              >
                {Array.from({ length: 5 }).map((_, idx) => (
                  <Star
                    key={idx}
                    className={`size-3.5 ${
                      idx < review.rating ? "fill-current" : "opacity-25"
                    }`}
                    aria-hidden="true"
                  />
                ))}
              </div>

              {review.comment && (
                <p className="text-sm text-(--text-secondary) leading-relaxed">
                  {review.comment}
                </p>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
