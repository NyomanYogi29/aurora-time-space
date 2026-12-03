import Image from "next/image";
import Link from "next/link";
import { CATEGORY_LABELS, MOCK_SPACES } from "@/data/mockData";

export default function LandingPage() {
  const approvedSpaces = MOCK_SPACES.filter((s) => s.status === "APPROVED");

  return (
    <main className="max-w-7xl mx-auto px-6 py-12 space-y-16">
      {/* HERO: Split-Screen 50/50 Geometris */}
      <section className="grid grid-cols-1 lg:grid-cols-12 rounded-lg border border-(--border-subtle) bg-(--bg-surface) overflow-hidden">
        <div className="lg:col-span-6 p-8 md:p-12 flex flex-col justify-between">
          <div className="space-y-4">
            <span className="inline-block px-2.5 py-1 rounded-md bg-(--bg-subtle) text-xs font-medium text-(--text-muted)">
              Denpasar &amp; Badung • Booking Per Jam
            </span>
            <h1 className="text-2xl md:text-4xl font-bold tracking-[-0.02em] leading-tight text-(--text-primary)">
              Pesan Meeting Room, Coworking Space, dan Studio Musik dalam 2
              Menit.
            </h1>
            <p className="text-[15px] leading-relaxed text-(--text-secondary) max-w-prose">
              Bandingkan tarif per jam, periksa spesifikasi peralatan, kunci
              slot jadwal selama 15 menit agar tidak bentrok, dan terima
              E-Ticket otomatis di dashboard maupun WhatsApp.
            </p>
          </div>

          <div className="mt-8 pt-6 border-t border-(--border-subtle) flex flex-wrap items-center gap-3">
            <Link
              href="/spaces"
              className="px-5 py-2.5 rounded-md bg-(--accent-primary) hover:bg-(--accent-hover) text-(--accent-contrast) text-sm font-semibold transition"
            >
              Cari Ruangan Sekarang
            </Link>
            <Link
              href="/register?redirect=whatsapp"
              className="px-5 py-2.5 rounded-md border border-(--border-subtle) bg-(--bg-surface) hover:bg-(--bg-subtle) text-sm font-medium text-(--text-primary) transition"
            >
              Konsultasi via WhatsApp
            </Link>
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
            Semua Katalog ({approvedSpaces.length}) →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {approvedSpaces.map((space) => (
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
                  <div className="flex items-center justify-between gap-2 text-xs text-(--text-muted)">
                    <span>{CATEGORY_LABELS[space.category]}</span>
                    <span className="font-mono-tabular">
                      Maks. {space.capacity} org
                    </span>
                  </div>
                  <h3 className="text-base font-semibold text-(--text-primary) mt-1 line-clamp-1">
                    {space.name}
                  </h3>
                  <p className="text-[13px] text-(--text-muted) mt-0.5 line-clamp-1">
                    {space.venueName} • {space.city}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-(--border-subtle) flex items-center justify-between">
                  <div className="font-mono-tabular">
                    <span className="text-sm font-bold text-(--text-primary)">
                      Rp {space.pricePerHour.toLocaleString("id-ID")}
                    </span>
                    <span className="text-xs text-(--text-muted)">/jam</span>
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
          ))}
        </div>
      </section>
    </main>
  );
}
