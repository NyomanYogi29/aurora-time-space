import Image from "next/image";
import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { formatCurrencyRp } from "@/lib/format";

const SPACE_CATEGORY_CONFIG = [
  {
    cat: "MEETING_ROOM",
    src: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80",
    price: 110000,
  },
  {
    cat: "COWORKING_SPACE",
    src: "https://images.unsplash.com/photo-1527192491265-7e15c55b1ed2?auto=format&fit=crop&w=1200&q=80",
    price: 65000,
  },
  {
    cat: "MUSIC_STUDIO",
    src: "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=1200&q=80",
    price: 95000,
  },
] as const;

export async function SpaceCatalogs() {
  const [locale, t] = await Promise.all([
    getLocale(),
    getTranslations("landing.catalogs"),
  ]);

  return (
    <section className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold tracking-[-0.015em] text-(--text-primary)">
          {t("title")}
        </h2>
        <p className="text-[15px] font-medium text-(--text-muted) mt-1">
          {t("subtitle")}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {SPACE_CATEGORY_CONFIG.map((item) => (
          <Link
            key={item.cat}
            href={`/spaces?category=${item.cat}`}
            className="group flex flex-col rounded-none bg-transparent border-0"
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-none bg-(--bg-subtle)">
              <Image
                src={item.src}
                alt={t(`items.${item.cat}.alt`)}
                fill
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
            </div>

            <div className="mt-5 flex flex-col flex-1">
              <h3 className="text-[22px] font-bold tracking-[-0.015em] text-(--text-primary)">
                {t(`items.${item.cat}.title`)}
              </h3>
              <p className="text-[15px] font-medium text-(--text-secondary) mt-2 leading-relaxed max-w-prose">
                {t(`items.${item.cat}.desc`)}
              </p>

              <div className="mt-auto pt-5">
                <span className="block font-mono-tabular text-sm font-semibold text-(--text-muted)">
                  {t("startingFrom", {
                    price: formatCurrencyRp(item.price, locale),
                  })}
                </span>
                <div className="mt-3 pt-3 border-t border-(--border-subtle)">
                  <span className="inline-flex items-center gap-2 text-sm font-bold text-(--text-primary) group-hover:text-(--accent-primary) transition">
                    <span
                      aria-hidden="true"
                      className="size-1.5 rounded-full bg-(--accent-primary)"
                    />
                    {t("viewSchedule")}
                  </span>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
