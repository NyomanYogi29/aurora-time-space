import { Suspense } from "react";
import type { Metadata } from "next";
import type { SpaceCategory } from "@aurora/types";
import { Skeleton } from "@aurora/ui/components/ui/skeleton";
import { CATEGORY_LABELS } from "@/lib/constants";
import SpacesCatalogClient from "./SpacesCatalogClient";

interface SpacesPageProps {
  searchParams: Promise<{
    category?: string;
    city?: string;
    search?: string;
  }>;
}

export async function generateMetadata({
  searchParams,
}: SpacesPageProps): Promise<Metadata> {
  const params = await searchParams;
  const rawCat = params.category as SpaceCategory | undefined;
  const categoryLabel =
    rawCat && rawCat in CATEGORY_LABELS ? CATEGORY_LABELS[rawCat] : null;
  const city = params.city?.trim() || null;
  const search = params.search?.trim() || null;

  const titleParts: string[] = [];
  if (categoryLabel) {
    titleParts.push(`Sewa ${categoryLabel}`);
  } else if (search) {
    titleParts.push(`Hasil Pencarian "${search}"`);
  } else {
    titleParts.push("Katalog Ruangan & Studio");
  }

  if (city) {
    titleParts.push(`di ${city}`);
  }

  const title = titleParts.join(" ");
  const description = categoryLabel
    ? `Bandingkan jadwal real-time dan tarif sewa ${categoryLabel}${city ? ` di ${city}` : ""} per jam di Aurora Time Space.`
    : `Temukan Meeting Room, Coworking Space, dan Studio Musik${city ? ` di ${city}` : ""} dengan jadwal real-time dan E-Ticket instan.`;

  return {
    title,
    description,
    openGraph: {
      title: `${title} | Aurora Time Space`,
      description,
      url: "/spaces",
    },
  };
}

export default function SpacesCatalogPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-6 py-8">
          <Skeleton className="h-8 w-64 rounded" />
        </div>
      }
    >
      <SpacesCatalogClient />
    </Suspense>
  );
}
