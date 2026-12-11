import { Suspense } from 'react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CATEGORY_LABELS, MOCK_REVIEWS, MOCK_SPACES } from '@/data/mockData';
import SlotBookingWidget from './SlotBookingWidget';

interface Props {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return MOCK_SPACES.map((space) => ({
    slug: space.slug,
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const space = MOCK_SPACES.find((s) => s.slug === slug);
  if (!space) return { title: 'Ruangan Tidak Ditemukan - Aurora Time Space' };

  return {
    title: `${space.name} (${CATEGORY_LABELS[space.category]}) - Aurora Time Space`,
    description: `${space.description} Tarif Rp ${space.pricePerHour.toLocaleString('id-ID')}/jam di ${space.city}.`,
  };
}

async function SpaceDetailContent({ params }: Props) {
  const { slug } = await params;
  const space = MOCK_SPACES.find((s) => s.slug === slug);
  if (!space) notFound();

  const initialReviews = MOCK_REVIEWS.filter((r) => r.spaceSlug === space.slug);
  const avgRating =
    initialReviews.length > 0
      ? (initialReviews.reduce((acc, r) => acc + r.rating, 0) / initialReviews.length).toFixed(1)
      : '5.0';

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: `${space.name} - ${space.venueName}`,
    description: space.description,
    address: {
      '@type': 'PostalAddress',
      streetAddress: space.address,
      addressLocality: space.city,
      addressCountry: 'ID',
    },
    priceRange: `Rp ${space.pricePerHour.toLocaleString('id-ID')} / jam`,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Navigasi Kembali, Breadcrumb & Header */}
      <div className="space-y-4 pb-6 border-b border-(--border-subtle)">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/spaces"
            className="min-h-11 inline-flex items-center gap-1.5 text-[13px] font-medium text-(--text-secondary) hover:text-(--text-primary) transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--text-primary)"
          >
            <span>←</span>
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
              <span className="px-2.5 py-0.5 rounded-md bg-(--status-warning-bg) text-(--status-warning-text) font-mono-tabular text-xs font-semibold">
                ★ {avgRating} ({initialReviews.length} ulasan)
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

      {/* Bento Gallery */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        <div className="md:col-span-7 h-64 md:h-90 rounded-lg border border-(--border-subtle) overflow-hidden bg-(--bg-subtle) relative">
          <Image
            src={space.primaryImage}
            alt={space.name}
            fill
            sizes="(max-width: 768px) 100vw, 60vw"
            className="object-cover"
          />
        </div>
        <div className="md:col-span-5 flex flex-col gap-4">
          <div className="h-44 md:h-43 rounded-lg border border-(--border-subtle) overflow-hidden bg-(--bg-subtle) relative">
            <Image
              src={space.gallery[1] ?? space.primaryImage}
              alt={`${space.name} sudut 2`}
              fill
              sizes="(max-width: 768px) 100vw, 40vw"
              className="object-cover"
            />
          </div>
          <div className="h-44 md:h-43 rounded-lg border border-(--border-subtle) overflow-hidden bg-(--bg-subtle) relative">
            <Image
              src={space.gallery[2] ?? space.primaryImage}
              alt={`${space.name} sudut 3`}
              fill
              sizes="(max-width: 768px) 100vw, 40vw"
              className="object-cover"
            />
          </div>
        </div>
      </div>

      {/* Split Content & Slot Picker */}
      <SlotBookingWidget space={space} />
    </>
  );
}

function SpaceDetailSkeleton() {
  return (
    <div className="space-y-8 animate-pulse">
      <div className="space-y-3 pb-6 border-b border-(--border-subtle)">
        <div className="h-3 w-48 bg-(--bg-subtle) rounded" />
        <div className="h-8 w-80 bg-(--bg-subtle) rounded" />
        <div className="h-4 w-64 bg-(--bg-subtle) rounded" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        <div className="md:col-span-7 h-64 md:h-90 rounded-lg bg-(--bg-subtle)" />
        <div className="md:col-span-5 flex flex-col gap-4">
          <div className="h-44 md:h-43 rounded-lg bg-(--bg-subtle)" />
          <div className="h-44 md:h-43 rounded-lg bg-(--bg-subtle)" />
        </div>
      </div>
    </div>
  );
}

export default function SpaceDetailPage({ params }: Props) {
  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
      <Suspense fallback={<SpaceDetailSkeleton />}>
        <SpaceDetailContent params={params} />
      </Suspense>
    </div>
  );
}