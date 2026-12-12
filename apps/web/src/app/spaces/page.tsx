'use client';

import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { EmptyState } from '@aurora/ui/components/data-state';
import { Skeleton } from '@aurora/ui/components/ui/skeleton';
import { SpaceCatalogCard } from '@/components/spaces/SpaceCatalogCard';
import { SpacesFilterSidebar } from '@/components/spaces/SpacesFilterSidebar';
import { MOCK_SPACES, type SpaceCategory } from '@/data/mockData';

const VALID_CATEGORIES: SpaceCategory[] = [
  'MEETING_ROOM',
  'COWORKING_SPACE',
  'MUSIC_STUDIO',
];

function resolveCategory(param: SpaceCategory | null): 'ALL' | SpaceCategory {
  return param && VALID_CATEGORIES.includes(param) ? param : 'ALL';
}

function SpacesCatalogContent() {
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get('category') as SpaceCategory | null;

  const [search, setSearch] = useState('');
  const [prevCategoryParam, setPrevCategoryParam] = useState(categoryParam);
  const [category, setCategory] = useState<'ALL' | SpaceCategory>(() =>
    resolveCategory(categoryParam),
  );
  const [city, setCity] = useState('ALL');
  const [maxBudget, setMaxBudget] = useState<number>(500000);

  if (categoryParam !== prevCategoryParam) {
    setPrevCategoryParam(categoryParam);
    setCategory(resolveCategory(categoryParam));
  }

  const resetFilters = () => {
    setSearch('');
    setCategory('ALL');
    setCity('ALL');
    setMaxBudget(500000);
  };

  const filteredSpaces = MOCK_SPACES.filter((space) => {
    if (space.status !== 'APPROVED') return false;
    const matchSearch =
      space.name.toLowerCase().includes(search.toLowerCase()) ||
      space.venueName.toLowerCase().includes(search.toLowerCase());
    const matchCat = category === 'ALL' || space.category === category;
    const matchCity = city === 'ALL' || space.city === city;
    const matchBudget = space.pricePerHour <= maxBudget;
    return matchSearch && matchCat && matchCity && matchBudget;
  });

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-(--border-subtle)">
        <div>
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-(--text-primary)">
            Katalog Ruangan &amp; Studio
          </h1>
          <p className="text-[13px] text-(--text-muted) mt-1">
            Filter berdasarkan kategori, kota, dan batas tarif per jam.
          </p>
        </div>
        <span className="inline-flex items-center self-start md:self-auto px-2.5 py-1 rounded border border-(--border-subtle) bg-(--bg-subtle) text-[11px] font-medium text-(--text-secondary)">
          [DATA SIMULASI] Belum terhubung ke API
        </span>
      </div>

      {/* Layout Baku: Left Sidebar 260px + Fluid Main Grid */}
      <div className="flex flex-col lg:flex-row gap-8 items-start">
        <SpacesFilterSidebar
          search={search}
          onSearchChange={setSearch}
          category={category}
          onCategoryChange={setCategory}
          city={city}
          onCityChange={setCity}
          maxBudget={maxBudget}
          onMaxBudgetChange={setMaxBudget}
          onReset={resetFilters}
        />

        {/* Main Content Area */}
        <section className="flex-1 w-full">
          {filteredSpaces.length === 0 ? (
            <EmptyState
              title="Tidak ada ruangan yang sesuai dengan filter Anda"
              description="Coba naikkan batas tarif per jam atau kembalikan filter ke pengaturan awal untuk melihat semua ruangan tersedia."
              action={
                <button
                  type="button"
                  onClick={resetFilters}
                  className="min-h-11 px-4 py-2 rounded-md bg-(--accent-primary) hover:bg-(--accent-hover) text-(--text-primary) text-xs font-semibold cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--text-primary)"
                >
                  Reset Semua Filter
                </button>
              }
            />
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-[13px] text-(--text-muted)">
                <span>
                  Menampilkan <strong className="text-(--text-primary)">{filteredSpaces.length}</strong> ruangan
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {filteredSpaces.map((space) => (
                  <SpaceCatalogCard key={space.id} space={space} />
                ))}
              </div>
            </div>
          )}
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
