import Link from "next/link";

const SPACE_CATEGORIES = [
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
] as const;

export function SpaceCatalogs() {
  return (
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
        {SPACE_CATEGORIES.map((item) => (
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
  );
}
