import Image from "next/image";
import Link from "next/link";
import { LandingHeroActions } from "@/components/LandingHeroActions";

export function Hero() {
  return (
    <section className="relative min-h-[460px] md:min-h-[540px] rounded-2xl overflow-hidden border border-(--border-subtle) flex items-center justify-center">
      <Image
        src="https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1400&q=80"
        alt="Interior Bima Executive Boardroom"
        fill
        priority
        sizes="(max-width: 1280px) 100vw, 1280px"
        className="object-cover"
      />

      {/* Dark scrim for crisp white typography over background photo */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/50 to-black/70"
      />

      <div className="relative z-10 max-w-3xl mx-auto px-6 py-16 md:py-24 flex flex-col items-center text-center gap-8">
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-[-0.02em] leading-[1.15] text-white drop-shadow-sm">
          Pesan Meeting Room, Coworking Space, dan Studio Musik dalam 2 Menit.
        </h1>

        <div className="inline-flex flex-wrap items-center justify-center gap-3 rounded-xl bg-black/45 backdrop-blur-md border border-white/15 p-2.5 shadow-lg">
          <Link
            href="/spaces"
            className="px-5 py-2.5 rounded-md bg-(--accent-primary) hover:bg-(--accent-hover) text-(--accent-contrast) text-sm font-semibold transition"
          >
            Cari Ruangan Sekarang
          </Link>
          <LandingHeroActions />
        </div>
      </div>
    </section>
  );
}
