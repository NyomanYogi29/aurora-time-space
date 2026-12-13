import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { clientEnv } from "@aurora/env/client";
import type { ApiSuccessResponse, SpaceSummaryDto } from "@aurora/types";
import { Skeleton } from "@aurora/ui/components/ui/skeleton";
import { LandingHeroActions } from "@/components/LandingHeroActions";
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
      total: json.pagination?.total ?? json.data?.length ?? 0,
    };
  } catch {
    return { spaces: [], total: 0 };
  }
}

async function FeaturedSpacesSection() {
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

function FeaturedSpacesSkeleton() {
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

export default function LandingPage() {
  return (
    <main className="max-w-7xl mx-auto px-6 py-12 space-y-16">
      {/* HERO: Split-Screen 50/50 */}
      <section className="grid grid-cols-1 lg:grid-cols-12 rounded-lg border border-(--border-subtle) bg-(--bg-surface) overflow-hidden">
        <div className="lg:col-span-6 p-8 md:p-12 flex flex-col justify-between">
          <div className="space-y-4">
            <h1 className="text-2xl md:text-4xl font-bold tracking-[-0.02em] leading-tight text-(--text-primary)">
              Pesan Meeting Room, Coworking Space, dan Studio Musik dalam 2
              Menit.
            </h1>
            <p className="text-[15px] leading-relaxed text-(--text-secondary) max-w-prose">
              Bandingkan tarif per jam, periksa spesifikasi peralatan, kunci slot
              jadwal selama 15 menit agar tidak bentrok, dan terima E-Ticket
              otomatis di dashboard maupun WhatsApp.
            </p>
          </div>

          <div className="mt-8 pt-6 border-t border-(--border-subtle) flex flex-wrap items-center gap-3">
            <Link
              href="/spaces"
              className="px-5 py-2.5 rounded-md bg-(--accent-primary) hover:bg-(--accent-hover) text-(--accent-contrast) text-sm font-semibold transition"
            >
              Cari Ruangan Sekarang
            </Link>
            <LandingHeroActions />
          </div>
        </div>

        <div className="lg:col-span-6 relative min-h-80 bg-(--bg-subtle) border-t lg:border-t-0 lg:border-l border-(--border-subtle)">
          <Image
            src="https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1400&q=80"
            alt="Interior Bima Executive Boardroom"
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
        </div>
      </section>

      {/* SECTION 2: 3 Kategori Utama */}
      <section className="space-y-5">
        <div>
          <h2 className="text-xl font-semibold tracking-[-0.015em] text-(--text-primary)">
            Kategori Ruangan
          </h2>
          <p className="text-[13px] text-(--text-muted) mt-1">
            Pilih tipe ruangan sesuai kebutuhan kerja, rapat tim, atau latihan
            musik Anda.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              cat: "MEETING_ROOM",
              title: "Meeting Room",
              desc: "Ruang rapat tertutup dengan layar presentasi 4K, papan tulis kaca, dan koneksi HDMI.",
              price: "Rp 110.000",
            },
            {
              cat: "COWORKING_SPACE",
              title: "Coworking Space",
              desc: "Meja kerja ergonomis dengan Wi-Fi fiber simetris, stopkontak di tiap meja, dan ruang tenang.",
              price: "Rp 65.000",
            },
            {
              cat: "MUSIC_STUDIO",
              title: "Music Studio",
              desc: "Ruang akustik kedap suara lengkap dengan set drum, ampli gitar/bass, dan mixer audio.",
              price: "Rp 95.000",
            },
          ].map((item) => (
            <Link
              key={item.cat}
              href={`/spaces?category=${item.cat}`}
              className="group p-6 rounded-lg border border-(--border-subtle) bg-(--bg-surface) hover:border-(--text-primary) transition flex flex-col justify-between"
            >
              <div>
                <h3 className="text-base font-semibold text-(--text-primary)">
                  {item.title}
                </h3>
                <p className="text-sm text-(--text-secondary) mt-2 leading-relaxed max-w-prose">
                  {item.desc}
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-(--border-subtle) flex items-center justify-between text-[13px]">
                <span className="font-mono-tabular font-medium text-(--text-muted)">
                  Mulai {item.price}/jam
                </span>
                <span className="font-semibold text-(--text-primary) group-hover:text-(--accent-primary) transition">
                  Lihat Jadwal →
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* SECTION 3: Ruangan Terverifikasi */}
      <Suspense fallback={<FeaturedSpacesSkeleton />}>
        <FeaturedSpacesSection />
      </Suspense>
    </main>
  );
}
