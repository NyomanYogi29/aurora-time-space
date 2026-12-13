"use client";

import { Suspense, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  DataState,
  EmptyState,
  PaginationControls,
} from "@aurora/ui/components/data-state";
import { Skeleton } from "@aurora/ui/components/ui/skeleton";
import { SpaceCatalogCard } from "@/components/spaces/SpaceCatalogCard";
import { SpacesFilterSidebar } from "@/components/spaces/SpacesFilterSidebar";
import { useDebounce } from "@/hooks/useDebounce";
import { useSpaces } from "@/hooks/useSpaces";
import { useFilterStore } from "@/stores/useFilterStore";

function SpacesCatalogContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initializedRef = useRef(false);

  const {
    search,
    category,
    city,
    maxPrice,
    sort,
    page,
    setSearch,
    setCategory,
    setCity,
    setMaxPrice,
    setPage,
    resetFilters,
    syncFromSearchParams,
    toQueryString,
  } = useFilterStore();

  useEffect(() => {
    if (!initializedRef.current) {
      initializedRef.current = true;
      syncFromSearchParams(searchParams);
    }
  }, [searchParams, syncFromSearchParams]);

  const debouncedSearch = useDebounce(search, 300);

  useEffect(() => {
    if (!initializedRef.current) return;
    const qs = toQueryString();
    const nextUrl = qs ? `/spaces?${qs}` : "/spaces";
    router.replace(nextUrl, { scroll: false });
  }, [debouncedSearch, category, city, maxPrice, sort, page, toQueryString, router]);

  const effectiveFilters = {
    ...(debouncedSearch.trim() ? { search: debouncedSearch.trim() } : {}),
    ...(category ? { category } : {}),
    ...(city.trim() ? { city: city.trim() } : {}),
    ...(maxPrice !== null ? { maxPrice } : {}),
    sort,
    page,
    per_page: 9,
  };

  const { data: spaces, pagination, loading, error, refetch } =
    useSpaces(effectiveFilters);

  const handleReset = () => {
    resetFilters();
    router.replace("/spaces", { scroll: false });
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-(--border-subtle)">
        <div>
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-(--text-primary)">
            Katalog Ruangan &amp; Studio
          </h1>
          <p className="text-[13px] text-(--text-muted) mt-1">
            Filter berdasarkan kategori, kota, dan batas tarif per jam.
          </p>
        </div>
        {pagination ? (
          <span className="text-[13px] text-(--text-muted)">
            Total{" "}
            <strong className="text-(--text-primary)">
              {pagination.total}
            </strong>{" "}
            ruangan tersedia
          </span>
        ) : null}
      </div>

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        <SpacesFilterSidebar
          search={search}
          onSearchChange={setSearch}
          category={category ?? "ALL"}
          onCategoryChange={(val) => setCategory(val === "ALL" ? null : val)}
          city={city || "ALL"}
          onCityChange={(val) => setCity(val === "ALL" ? "" : val)}
          maxBudget={maxPrice ?? 500000}
          onMaxBudgetChange={(val) => setMaxPrice(val >= 500000 ? null : val)}
          onReset={handleReset}
        />

        <section className="flex-1 w-full">
          <DataState
            isLoading={loading}
            isError={Boolean(error)}
            error={error}
            data={spaces}
            isEmpty={(items) => items.length === 0}
            onRetry={() => void refetch()}
            loadingFallback={
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <Skeleton key={idx} className="h-80 w-full rounded-lg" />
                ))}
              </div>
            }
            emptyFallback={
              <EmptyState
                title="Tidak ada ruangan yang sesuai dengan filter Anda"
                description="Coba naikkan batas tarif per jam atau kembalikan filter ke pengaturan awal untuk melihat semua ruangan tersedia."
                action={
                  <button
                    type="button"
                    onClick={handleReset}
                    className="min-h-11 px-4 py-2 rounded-md bg-(--accent-primary) hover:bg-(--accent-hover) text-(--accent-contrast) text-xs font-semibold cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--text-primary)"
                  >
                    Reset Semua Filter
                  </button>
                }
              />
            }
          >
            {(items) => (
              <div className="space-y-6">
                <div className="flex items-center justify-between text-[13px] text-(--text-muted)">
                  <span>
                    Menampilkan{" "}
                    <strong className="text-(--text-primary)">
                      {items.length}
                    </strong>{" "}
                    ruangan
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                  {items.map((space) => (
                    <SpaceCatalogCard key={space.id} space={space} />
                  ))}
                </div>

                {pagination && pagination.total_pages > 1 ? (
                  <PaginationControls
                    page={pagination.current_page}
                    totalPages={pagination.total_pages}
                    totalItems={pagination.total}
                    limit={pagination.per_page}
                    onPageChange={setPage}
                  />
                ) : null}
              </div>
            )}
          </DataState>
        </section>
      </div>
    </div>
  );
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
      <SpacesCatalogContent />
    </Suspense>
  );
}
