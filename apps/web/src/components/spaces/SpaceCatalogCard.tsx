import Image from 'next/image';
import Link from 'next/link';
import { CATEGORY_LABELS, type SpaceItem } from '@/data/mockData';

interface SpaceCatalogCardProps {
  space: SpaceItem;
}

export function SpaceCatalogCard({ space }: SpaceCatalogCardProps) {
  const visibleFacs = space.facilities.slice(0, 3);
  const extraFacCount = space.facilities.length - visibleFacs.length;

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
            <span>{CATEGORY_LABELS[space.category]}</span>
            <span className="font-mono-tabular">Maks. {space.capacity} org</span>
          </div>

          <h3
            title={space.name}
            className="text-base font-semibold text-(--text-primary) mt-1 line-clamp-1"
          >
            {space.name}
          </h3>
          <p
            title={space.venueName}
            className="text-[13px] text-(--text-muted) mt-0.5 line-clamp-1"
          >
            {space.venueName} • {space.city}
          </p>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {visibleFacs.map((f) => (
              <span
                key={f.id}
                className="px-2 py-0.5 rounded-md bg-(--bg-subtle) text-[11px] font-medium text-(--text-secondary)"
              >
                {f.name}
              </span>
            ))}
            {extraFacCount > 0 && (
              <span className="px-2 py-0.5 rounded-md bg-(--bg-subtle) font-mono-tabular text-[11px] font-semibold text-(--text-primary)">
                +{extraFacCount}
              </span>
            )}
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-(--border-subtle) flex items-center justify-between">
          <div className="font-mono-tabular">
            <span className="text-sm font-bold text-(--text-primary)">
              Rp {space.pricePerHour.toLocaleString('id-ID')}
            </span>
            <span className="text-xs text-(--text-muted)">/jam</span>
          </div>
          <Link
            href={`/spaces/${space.slug}`}
            className="min-h-11 inline-flex items-center px-3.5 py-2 rounded-md bg-(--accent-primary) hover:bg-(--accent-hover) text-(--text-primary) text-[13px] font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--text-primary)"
          >
            Lihat Detail
          </Link>
        </div>
      </div>
    </article>
  );
}
