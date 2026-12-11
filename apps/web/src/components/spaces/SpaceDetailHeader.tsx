import Link from 'next/link';
import { ArrowLeft, Star } from 'lucide-react';
import { CATEGORY_LABELS, type SpaceItem } from '@/data/mockData';

interface SpaceDetailHeaderProps {
  space: SpaceItem;
  avgRating: string;
  reviewCount: number;
}

export function SpaceDetailHeader({
  space,
  avgRating,
  reviewCount,
}: SpaceDetailHeaderProps) {
  return (
    <div className="space-y-4 pb-6 border-b border-(--border-subtle)">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/spaces"
          className="min-h-11 inline-flex items-center gap-1.5 text-[13px] font-medium text-(--text-secondary) hover:text-(--text-primary) transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--text-primary)"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          <span>Kembali ke Katalog Ruang</span>
        </Link>

        <nav className="flex items-center gap-2 text-xs text-(--text-muted)">
          <Link href="/" className="hover:text-(--text-primary)">
            Beranda
          </Link>
          <span>/</span>
          <Link href="/spaces" className="hover:text-(--text-primary)">
            Katalog Ruang
          </Link>
          <span>/</span>
          <span className="text-(--text-primary) font-medium line-clamp-1">{space.name}</span>
        </nav>
      </div>

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pt-2">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="px-2.5 py-0.5 rounded-md bg-(--bg-subtle) text-xs font-medium text-(--text-secondary)">
              {CATEGORY_LABELS[space.category]}
            </span>
            <span className="px-2.5 py-0.5 rounded-md bg-(--status-success-bg) text-(--status-success-text) text-xs font-semibold">
              Terverifikasi
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-(--status-warning-bg) text-(--status-warning-text) font-mono-tabular text-xs font-semibold">
              <Star className="size-3.5 fill-current" aria-hidden="true" />
              {avgRating} ({reviewCount} ulasan)
            </span>
            <span className="px-2 py-0.5 rounded border border-(--border-subtle) bg-(--bg-subtle) text-[11px] font-medium text-(--text-secondary)">
              [DATA SIMULASI]
            </span>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-[-0.02em] text-(--text-primary)">
            {space.name}
          </h1>
          <p className="text-[13px] text-(--text-muted) mt-1">
            {space.venueName} • {space.address} • Maks. {space.capacity} Orang
          </p>
        </div>

        <div className="md:text-right font-mono-tabular">
          <div className="text-xs text-(--text-muted)">Tarif Sewa</div>
          <div className="text-2xl font-bold text-(--text-primary)">
            Rp {space.pricePerHour.toLocaleString('id-ID')}
            <span className="text-xs font-normal text-(--text-muted)"> / jam</span>
          </div>
        </div>
      </div>
    </div>
  );
}
