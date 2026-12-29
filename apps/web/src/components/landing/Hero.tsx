"use client";

import Image from "next/image";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useChatStore } from "@/stores/useChatStore";
import type { ImageItem } from "@aurora/types";

const HERO_IMAGE_URLS = [
  "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1400&q=80",
  "https://images.unsplash.com/photo-1606836576983-8b458e75221d?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
  "https://images.unsplash.com/photo-1760780567530-389d8a3fba75?q=80&w=2204&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
] as const;

function HeroImageCard({
  image,
  className,
  priority = false,
}: {
  image: ImageItem;
  className: string;
  priority?: boolean;
}) {
  return (
    <div
      className={`overflow-hidden rounded-xl border border-black/10 bg-(--bg-surface)/80 ${className}`}
    >
      {image.src ? (
        <Image
          src={image.src}
          alt={image.alt}
          fill
          priority={priority}
          sizes="(max-width: 1024px) 50vw, 420px"
          className="object-cover"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-(--bg-subtle) text-xs font-medium text-(--text-muted)">
          {image.label}
        </div>
      )}
    </div>
  );
}

export function Hero() {
  const t = useTranslations("landing.hero");
  const openChat = useChatStore((s) => s.openChat);

  const heroImages: [ImageItem, ImageItem, ImageItem] = [
    {
      src: HERO_IMAGE_URLS[0],
      alt: t("imageAlt1"),
      label: t("slotLabel1"),
    },
    {
      src: HERO_IMAGE_URLS[1],
      alt: t("imageAlt2"),
      label: t("slotLabel2"),
    },
    {
      src: HERO_IMAGE_URLS[2],
      alt: t("imageAlt3"),
      label: t("slotLabel3"),
    },
  ];

  return (
    <section className="relative overflow-hidden pt-16">
      {/* Desktop: radial orange aura flowing from top-left viewport corner */}
      <div
        aria-hidden="true"
        className="hidden md:block pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 78% 120% at 0% 0%, color-mix(in srgb, var(--accent-primary) 90%, #ff7a45) 0%, color-mix(in srgb, var(--accent-primary) 45%, transparent) 42%, transparent 78%)",
        }}
      />

      {/* Mobile: full-bleed background image starting behind Header with dark scrim */}
      <div aria-hidden="true" className="md:hidden absolute inset-0">
        <Image
          src={heroImages[0].src}
          alt={heroImages[0].alt}
          fill
          priority
          sizes="(max-width: 767px) 100vw, 1px"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/50 to-black/70" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 min-h-[500px] sm:min-h-[540px] md:min-h-0 flex items-center md:block py-20 md:py-20 lg:py-24">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-12 items-center w-full">
          <div className="md:col-span-6 flex flex-col items-start text-left gap-8">
            <h1 className="max-w-xs sm:max-w-md md:max-w-none text-[32px] sm:text-[40px] lg:text-[52px] font-extrabold tracking-[-0.02em] leading-[1.15] text-white md:text-(--text-primary)">
              {t("title")}
            </h1>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/spaces"
                className="px-5 py-2.5 rounded-md bg-(--text-primary) hover:bg-(--text-secondary) text-white text-[15px] font-bold transition"
              >
                {t("exploreCta")}
              </Link>
              <button
                type="button"
                onClick={openChat}
                className="px-5 py-2.5 rounded-md border border-(--border-subtle) bg-(--bg-surface) hover:bg-(--bg-subtle) text-[15px] font-semibold text-(--text-primary) transition cursor-pointer"
              >
                {t("askAiCta")}
              </button>
            </div>
          </div>

          <div className="hidden md:block md:col-span-6">
            <div className="relative h-[340px] lg:h-[420px] w-full">
              <HeroImageCard
                image={heroImages[0]}
                priority
                className="absolute top-0 left-0 w-[70%] aspect-[4/3] z-10"
              />
              <HeroImageCard
                image={heroImages[1]}
                className="absolute top-[28%] -right-6 lg:-right-8 w-[56%] aspect-[4/3] z-20"
              />
              <HeroImageCard
                image={heroImages[2]}
                className="absolute -bottom-6 lg:-bottom-8 left-[6%] w-[62%] aspect-[16/10] z-0"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
