import { Star } from 'lucide-react';
import type { SpaceReview } from '@/data/mockData';

interface VerifiedReviewsSectionProps {
  reviews: SpaceReview[];
  averageRating: string;
}

export function VerifiedReviewsSection({
  reviews,
  averageRating,
}: VerifiedReviewsSectionProps) {
  return (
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
          <span className="inline-flex items-center gap-1 text-lg font-bold text-(--text-primary)">
            <Star className="size-4 fill-current text-(--status-warning-text)" aria-hidden="true" />
            {averageRating}
          </span>
          <span className="text-xs text-(--text-muted)">/ 5.0 ({reviews.length} ulasan)</span>
        </div>
      </div>

      {reviews.length === 0 ? (
        <p className="text-xs text-(--text-muted)">
          Belum ada ulasan untuk ruangan ini.
        </p>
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

              <div
                className="inline-flex items-center gap-0.5 text-(--status-warning-text)"
                aria-label={`Rating ${review.rating} dari 5`}
              >
                {Array.from({ length: 5 }).map((_, idx) => (
                  <Star
                    key={idx}
                    className={`size-3.5 ${
                      idx < review.rating ? 'fill-current' : 'text-(--text-muted)'
                    }`}
                    aria-hidden="true"
                  />
                ))}
              </div>

              <p className="text-[13px] text-(--text-secondary) leading-relaxed">
                {review.comment}
              </p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
