import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { clientEnv } from "@aurora/env/client";
import type { ApiSuccessResponse, SpaceDetailDto } from "@aurora/types";
import { Skeleton } from "@aurora/ui/components/ui/skeleton";
import { SpaceDetailHeader } from "@/components/spaces/SpaceDetailHeader";
import { SpaceGallery } from "@/components/spaces/SpaceGallery";
import { CATEGORY_LABELS } from "@/lib/constants";
import SlotBookingWidget from "./SlotBookingWidget";

interface Props {
  params: Promise<{ slug: string }>;
}

async function fetchSpaceBySlug(slug: string): Promise<SpaceDetailDto | null> {
  try {
    const res = await fetch(
      `${clientEnv.NEXT_PUBLIC_API_URL}/api/spaces/${encodeURIComponent(slug)}`,
      { cache: "no-store" },
    );
    if (!res.ok) return null;
    const json = (await res.json()) as ApiSuccessResponse<SpaceDetailDto>;
    return json.data ?? null;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const space = await fetchSpaceBySlug(slug);
  if (!space) return { title: "Ruangan Tidak Ditemukan - Aurora Time Space" };

  return {
    title: `${space.name} (${CATEGORY_LABELS[space.category]}) - Aurora Time Space`,
    description: `${space.description} Tarif Rp ${space.pricePerHour.toLocaleString("id-ID")}/jam di ${space.venue.city}.`,
  };
}

async function SpaceDetailContent({ params }: Props) {
  const { slug } = await params;
  const space = await fetchSpaceBySlug(slug);
  if (!space) notFound();

  const avgRating =
    space.avgRating > 0
      ? space.avgRating.toFixed(1)
      : space.reviews.length > 0
        ? (
            space.reviews.reduce((acc, r) => acc + r.rating, 0) /
            space.reviews.length
          ).toFixed(1)
        : "5.0";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: `${space.name} - ${space.venue.name}`,
    description: space.description,
    address: {
      "@type": "PostalAddress",
      streetAddress: space.venue.address,
      addressLocality: space.venue.city,
      addressCountry: "ID",
    },
    priceRange: `Rp ${space.pricePerHour.toLocaleString("id-ID")} / jam`,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <SpaceDetailHeader
        space={space}
        avgRating={avgRating}
        reviewCount={space.reviewCount || space.reviews.length}
      />

      <SpaceGallery space={space} />

      <SlotBookingWidget space={space} />
    </>
  );
}

function SpaceDetailSkeleton() {
  return (
    <div className="space-y-8">
      <div className="space-y-3 pb-6 border-b border-(--border-subtle)">
        <Skeleton className="h-3 w-48 rounded" />
        <Skeleton className="h-8 w-80 rounded" />
        <Skeleton className="h-4 w-64 rounded" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        <Skeleton className="md:col-span-7 h-64 md:h-90 rounded-lg" />
        <div className="md:col-span-5 flex flex-col gap-4">
          <Skeleton className="h-44 md:h-43 rounded-lg" />
          <Skeleton className="h-44 md:h-43 rounded-lg" />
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
