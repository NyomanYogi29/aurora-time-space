import type { ImageItem } from "@aurora/types";
import Image from "next/image";
import Link from "next/link";

interface SpaceCategories {
  cat: string;
  img: ImageItem;
  title: string;
  desc: string;
  price: string;
}

const SPACE_CATEGORIES: [SpaceCategories, SpaceCategories, SpaceCategories] = [
  {
    cat: "MEETING_ROOM",
    img: {
      src: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80",
      alt: "Interior Meeting Room modern dengan layar presentasi",
      label: "Meeting Room",
    },
    title: "Meeting Room",
    desc: "Ruang rapat tertutup dengan layar presentasi 4K, papan tulis kaca, dan koneksi HDMI.",
    price: "Rp 110.000",
  },
  {
    cat: "COWORKING_SPACE",
    img: {
      src: "https://images.unsplash.com/photo-1527192491265-7e15c55b1ed2?auto=format&fit=crop&w=1200&q=80",
      alt: "Interior Coworking Space dengan meja kerja ergonomis",
      label: "Coworking Space",
    },
    title: "Coworking Space",
    desc: "Meja kerja ergonomis dengan Wi-Fi fiber simetris, stopkontak di tiap meja, dan ruang tenang.",
    price: "Rp 65.000",
  },
  {
    cat: "MUSIC_STUDIO",
    img: {
      src: "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=1200&q=80",
      alt: "Interior Music Studio akustik kedap suara",
      label: "Music Studio",
    },
    title: "Music Studio",
    desc: "Ruang akustik kedap suara lengkap dengan set drum, ampli gitar/bass, dan mixer audio.",
    price: "Rp 95.000",
  },
] as const;

export function SpaceCatalogs() {
  return (
    <section className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold tracking-[-0.015em] text-(--text-primary)">
          Kategori Ruangan
        </h2>
        <p className="text-[15px] font-medium text-(--text-muted) mt-1">
          Pilih tipe ruangan sesuai kebutuhan kerja, rapat tim, atau latihan
          musik Anda.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {SPACE_CATEGORIES.map((item) => (
          <Link
            key={item.cat}
            href={`/spaces?category=${item.cat}`}
            className="group flex flex-col rounded-none bg-transparent border-0"
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-none bg-(--bg-subtle)">
              {item.img.src ? (
                <Image
                  src={item.img.src}
                  alt={item.img.alt}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-xs font-medium text-(--text-muted)">
                  {item.img.label}
                </div>
              )}
            </div>

            <div className="mt-5 flex flex-col flex-1">
              <h3 className="text-[22px] font-bold tracking-[-0.015em] text-(--text-primary)">
                {item.title}
              </h3>
              <p className="text-[15px] font-medium text-(--text-secondary) mt-2 leading-relaxed max-w-prose">
                {item.desc}
              </p>

              <div className="mt-auto pt-5">
                <span className="block font-mono-tabular text-sm font-semibold text-(--text-muted)">
                  Mulai {item.price}/jam
                </span>
                <div className="mt-3 pt-3 border-t border-(--border-subtle)">
                  <span className="inline-flex items-center gap-2 text-sm font-bold text-(--text-primary) group-hover:text-(--accent-primary) transition">
                    <span
                      aria-hidden="true"
                      className="size-1.5 rounded-full bg-(--accent-primary)"
                    />
                    Lihat Jadwal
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
