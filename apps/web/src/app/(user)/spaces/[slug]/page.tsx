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
  if (!space) return { title: "Ruangan Tidak Ditemukan" };

  const categoryLabel = CATEGORY_LABELS[space.category];
  const ratingText =
    space.avgRating > 0 ? ` • Rating ${space.avgRating.toFixed(1)}/5` : "";
  const title = `${space.name} (${categoryLabel})`;
  const description = `${space.description} ${categoryLabel} di ${space.venue.city}, kapasitas ${space.capacity} orang, tarif Rp ${space.pricePerHour.toLocaleString("id-ID")}/jam${ratingText}.`;

  return {
    title,
    description,
    alternates: {
      canonical: `/spaces/${space.slug}`,
    },
    openGraph: {
      title: `${title} | Aurora Time Space`,
      description,
      url: `/spaces/${space.slug}`,
      images: [
        {
          url: space.primaryImage,
          width: 1200,
          height: 630,
          alt: space.name,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | Aurora Time Space`,
      description,
      images: [space.primaryImage],
    },
  };
}

async function SpaceDetailContent({ params }: Props) {
  const { slug } = await params;
  const space = await fetchSpaceBySlug(slug);
  if (!space) notFound();

  const reviewCount = space.reviewCount || space.reviews.length;
  const avgRating =
    space.avgRating > 0
      ? space.avgRating.toFixed(1)
      : space.reviews.length > 0
        ? (
            space.reviews.reduce((acc, r) => acc + r.rating, 0) /
            space.reviews.length
          ).toFixed(1)
        : "5.0";

  const siteUrl = clientEnv.NEXT_PUBLIC_SITE_URL.replace(/\/+$/, "");
  const allImages = [
    space.primaryImage,
    ...space.images.map((img) => img.url).filter((u) => u !== space.primaryImage),
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: `${space.name} - ${space.venue.name}`,
    description: space.description,
    image: allImages,
    url: `${siteUrl}/spaces/${space.slug}`,
    address: {
      "@type": "PostalAddress",
      streetAddress: space.venue.address,
      addressLocality: space.venue.city,
      addressCountry: "ID",
    },
    priceRange: `Rp ${space.pricePerHour.toLocaleString("id-ID")} / jam`,
    offers: {
      "@type": "Offer",
      price: space.pricePerHour,
      priceCurrency: "IDR",
      availability: "https://schema.org/InStock",
      url: `${siteUrl}/spaces/${space.slug}`,
    },
    ...(reviewCount > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: Number(avgRating),
            reviewCount,
          },
        }
      : {}),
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
        reviewCount={reviewCount}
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
