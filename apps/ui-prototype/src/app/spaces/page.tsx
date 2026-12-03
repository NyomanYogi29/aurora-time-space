"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  CATEGORY_LABELS,
  MOCK_SPACES,
  type SpaceCategory,
  type SpaceItem,
} from "@/data/mockData";

type DemoState = "IDEAL" | "LOADING" | "EMPTY" | "OVERFLOW" | "ERROR";

export default function SpacesCatalogPage() {
  const [demoState, setDemoState] = useState<DemoState>("IDEAL");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<"ALL" | SpaceCategory>("ALL");
  const [city, setCity] = useState("ALL");
  const [maxBudget, setMaxBudget] = useState<number>(500000);

  const resetFilters = () => {
    setSearch("");
    setCategory("ALL");
    setCity("ALL");
    setMaxBudget(500000);
    setDemoState("IDEAL");
  };

  const overflowSpaces: SpaceItem[] = MOCK_SPACES.filter(
    (s) => s.status === "APPROVED",
  ).map((s, idx) => ({
    ...s,
    id: `ov-${idx}`,
    name: `${s.name} — Ruang Rapat & Kolaborasi Tim Eksekutif Lantai 3 Sayap Utara`,
    venueName: `${s.venueName} International Business & Creative Center Denpasar`,
    facilities: [
      ...s.facilities,
      { id: "ex1", name: "Smart TV 75 Inch", icon: "tv" },
      { id: "ex2", name: "Coffee & Tea Refill", icon: "coffee" },
      { id: "ex3", name: "Parkir VIP Gratis", icon: "car" },
    ],
  }));

  const sourceList = demoState === "OVERFLOW" ? overflowSpaces : MOCK_SPACES;

  const filteredSpaces =
    demoState === "EMPTY"
      ? []
      : sourceList.filter((space) => {
          if (space.status !== "APPROVED") return false;
          const matchSearch =
            space.name.toLowerCase().includes(search.toLowerCase()) ||
            space.venueName.toLowerCase().includes(search.toLowerCase());
          const matchCat = category === "ALL" || space.category === category;
          const matchCity = city === "ALL" || space.city === city;
          const matchBudget = space.pricePerHour <= maxBudget;
          return matchSearch && matchCat && matchCity && matchBudget;
        });

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
      {/* Header + 5-State Preview Switcher */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-(--border-subtle)">
        <div>
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-(--text-primary)">
            Katalog Ruangan &amp; Studio
          </h1>
          <p className="text-[13px] text-(--text-muted) mt-1">
            Filter berdasarkan kategori, kota, dan batas tarif per jam.
          </p>
        </div>

        {/* Kontrol Eksperimen 5 Data States */}
        <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-lg border border-(--border-subtle) bg-(--bg-surface) text-xs">
          <span className="px-2 font-medium text-(--text-muted)">
            Uji State:
          </span>
          {(
            ["IDEAL", "LOADING", "EMPTY", "OVERFLOW", "ERROR"] as DemoState[]
          ).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setDemoState(st)}
              className={`px-2.5 py-1 rounded-md font-medium transition cursor-pointer ${
                demoState === st
                  ? "bg-(--text-primary) text-white"
                  : "text-(--text-secondary) hover:bg-(--bg-subtle)"
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Layout Baku: Left Sidebar 260px (lg:w-65) + Fluid Main Grid */}
      <div className="flex flex-col lg:flex-row gap-8 items-start">
        <aside className="w-full lg:w-65 shrink-0 p-5 rounded-lg border border-(--border-subtle) bg-(--bg-surface) space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-(--border-subtle)">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-(--text-primary)">
              Filter Pencarian
            </h2>
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-medium text-(--accent-primary) hover:underline cursor-pointer"
            >
              Reset
            </button>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-(--text-primary)">
              Cari Nama / Gedung
            </label>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Contoh: Nakula, Bima..."
              className="w-full px-3 py-2 text-[13px] rounded-lg border border-(--border-subtle) bg-(--bg-canvas) focus:outline-none focus:border-(--text-primary)"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-medium text-(--text-primary)">
              Kategori
            </label>
            <div className="space-y-1.5 text-[13px] text-(--text-secondary)">
              {(
                [
                  "ALL",
                  "MEETING_ROOM",
                  "COWORKING_SPACE",
                  "MUSIC_STUDIO",
                ] as const
              ).map((cat) => (
                <label
                  key={cat}
                  className="flex items-center gap-2 cursor-pointer"
                >
                  <input
                    type="radio"
                    name="category"
                    checked={category === cat}
                    onChange={() => setCategory(cat)}
                    className="accent-(--accent-primary)"
                  />
                  <span>
                    {cat === "ALL" ? "Semua Kategori" : CATEGORY_LABELS[cat]}
                  </span>
                </label>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-(--text-primary)">
              Kota
            </label>
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full px-3 py-2 text-[13px] rounded-lg border border-(--border-subtle) bg-(--bg-canvas)"
            >
              <option value="ALL">Semua Kota</option>
              <option value="Denpasar">Denpasar</option>
              <option value="Badung">Badung</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-(--text-primary)">
                Maks. Tarif/Jam
              </span>
              <span className="font-mono-tabular font-semibold text-(--text-primary)">
                Rp {maxBudget.toLocaleString("id-ID")}
              </span>
            </div>
            <input
              type="range"
              min={50000}
              max={500000}
              step={15000}
              value={maxBudget}
              onChange={(e) => setMaxBudget(Number(e.target.value))}
              className="w-full accent-(--accent-primary)"
            />
          </div>
        </aside>

        {/* Main Content Area (5 Data States) */}
        <section className="flex-1 w-full">
          {/* 1. LOADING STATE */}
          {demoState === "LOADING" && (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  className="rounded-lg border border-(--border-subtle) bg-(--bg-surface) overflow-hidden"
                >
                  <div className="h-44 bg-(--bg-subtle) animate-pulse" />
                  <div className="p-5 space-y-3">
                    <div className="h-3 w-24 bg-(--bg-subtle) rounded animate-pulse" />
                    <div className="h-5 w-3/4 bg-(--bg-subtle) rounded animate-pulse" />
                    <div className="h-3 w-1/2 bg-(--bg-subtle) rounded animate-pulse" />
                    <div className="pt-4 border-t border-(--border-subtle) flex justify-between">
                      <div className="h-5 w-24 bg-(--bg-subtle) rounded animate-pulse" />
                      <div className="h-8 w-20 bg-(--bg-subtle) rounded-md animate-pulse" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 2. ERROR STATE */}
          {demoState === "ERROR" && (
            <div className="p-8 rounded-lg border border-red-200 bg-(--status-danger-bg) text-(--status-danger-text) space-y-3">
              <h3 className="text-base font-semibold">
                Gagal Memuat Daftar Ruangan (HTTP 503)
              </h3>
              <p className="text-sm max-w-prose">
                Koneksi ke server jadwal terputus saat mengambil ketersediaan
                ruangan. Periksa koneksi internet Anda lalu muat ulang data.
              </p>
              <button
                type="button"
                onClick={() => setDemoState("IDEAL")}
                className="px-4 py-2 rounded-md bg-(--text-primary) text-white text-xs font-semibold cursor-pointer"
              >
                Muat Ulang Data
              </button>
            </div>
          )}

          {/* 3. EMPTY STATE */}
          {demoState !== "LOADING" &&
            demoState !== "ERROR" &&
            filteredSpaces.length === 0 && (
              <div className="p-12 rounded-lg border border-(--border-subtle) bg-(--bg-surface) text-center space-y-3">
                <h3 className="text-base font-semibold text-(--text-primary)">
                  Tidak ada ruangan yang sesuai dengan filter Anda
                </h3>
                <p className="text-sm text-(--text-muted) max-w-md mx-auto">
                  Coba naikkan batas tarif per jam atau kembalikan filter ke
                  pengaturan awal untuk melihat semua ruangan tersedia.
                </p>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="px-4 py-2 rounded-md bg-(--accent-primary) text-(--accent-contrast) text-xs font-semibold cursor-pointer"
                  >
                    Reset Semua Filter
                  </button>
                </div>
              </div>
            )}

          {/* 4 & 5. IDEAL & PARTIAL/OVERFLOW STATE */}
          {demoState !== "LOADING" &&
            demoState !== "ERROR" &&
            filteredSpaces.length > 0 && (
              <div className="space-y-4">
                <div className="flex items-center justify-between text-[13px] text-(--text-muted)">
                  <span>
                    Menampilkan{" "}
                    <strong className="text-(--text-primary)">
                      {filteredSpaces.length}
                    </strong>{" "}
                    ruangan
                  </span>
                  <span className="font-mono-tabular">Halaman 1 dari 1</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                  {filteredSpaces.map((space) => {
                    const visibleFacs = space.facilities.slice(0, 3);
                    const extraFacCount =
                      space.facilities.length - visibleFacs.length;

                    return (
                      <article
                        key={space.id}
                        className="rounded-lg border border-(--border-subtle) bg-(--bg-surface) overflow-hidden flex flex-col"
                      >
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
                              <span className="font-mono-tabular">
                                Maks. {space.capacity} org
                              </span>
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
                                Rp {space.pricePerHour.toLocaleString("id-ID")}
                              </span>
                              <span className="text-xs text-(--text-muted)">
                                /jam
                              </span>
                            </div>
                            <Link
                              href={`/spaces/${space.slug}`}
                              className="px-3.5 py-1.5 rounded-md bg-(--accent-primary) hover:bg-(--accent-hover) text-(--accent-contrast) text-[13px] font-semibold transition"
                            >
                              Pilih Slot
                            </Link>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            )}
        </section>
      </div>
    </div>
  );
}
