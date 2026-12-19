import Link from "next/link";
import { clientEnv } from "@aurora/env/client";
import type { ApiSuccessResponse, SpaceSummaryDto } from "@aurora/types";
import { Skeleton } from "@aurora/ui/components/ui/skeleton";
import { SpaceCatalogCard } from "@/components/spaces/SpaceCatalogCard";

async function fetchFeaturedSpaces(): Promise<{
  spaces: SpaceSummaryDto[];
  total: number;
}> {
  try {
    const res = await fetch(
      `${clientEnv.NEXT_PUBLIC_API_URL}/api/spaces?sort=rating&per_page=6`,
      { cache: "no-store" },
    );
    if (!res.ok) return { spaces: [], total: 0 };
    const json = (await res.json()) as ApiSuccessResponse<SpaceSummaryDto[]>;
    return {
      spaces: json.data ?? [],
      total: json.meta?.pagination?.total ?? json.data?.length ?? 0,
    };
  } catch {
    return { spaces: [], total: 0 };
  }
}

export async function SpaceFeatured() {
  const { spaces, total } = await fetchFeaturedSpaces();

  return (
    <section className="space-y-5">
      <div className="flex items-end justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-[-0.015em] text-(--text-primary)">
            Ruangan Siap Dipesan
          </h2>
          <p className="text-[13px] text-(--text-muted) mt-1">
            Seluruh listing telah melalui verifikasi kelayakan fasilitas oleh
            admin platform.
          </p>
        </div>
        <Link
          href="/spaces"
          className="text-[13px] font-semibold text-(--accent-primary) hover:underline"
        >
          Semua Katalog ({total}) →
        </Link>
      </div>

      {spaces.length === 0 ? (
        <div className="rounded-lg border border-(--border-subtle) bg-(--bg-surface) p-8 text-center text-sm text-(--text-muted)">
          Belum ada ruangan yang tersedia saat ini.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {spaces.map((space) => (
            <SpaceCatalogCard key={space.id} space={space} />
          ))}
        </div>
      )}
    </section>
  );
}

export function SpaceFeaturedSkeleton() {
  return (
    <section className="space-y-5">
      <div className="flex items-end justify-between">
        <div className="space-y-2">
          <Skeleton className="h-6 w-48 rounded" />
          <Skeleton className="h-4 w-72 rounded" />
        </div>
        <Skeleton className="h-4 w-28 rounded" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {Array.from({ length: 3 }).map((_, idx) => (
          <Skeleton key={idx} className="h-80 w-full rounded-lg" />
        ))}
      </div>
    </section>
  );
}
