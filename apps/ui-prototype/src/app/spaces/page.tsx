import Image from 'next/image';
import Link from 'next/link';
import { CATEGORY_LABELS, MOCK_SPACES } from '@/data/mockData';

export default function LandingPage() {
  const approvedSpaces = MOCK_SPACES.filter((s) => s.status === 'APPROVED');

  return (
    <div>
      {/* ASYMMETRIC SPLIT HERO SECTION */}
      <section className="max-w-7xl mx-auto px-6 pt-6 pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden shadow-sm border border-slate-200 min-h-130">
          {/* Left Charcoal Panel (4 Kolom) */}
          <div className="lg:col-span-4 bg-charcoal text-white p-8 md:p-10 flex flex-col justify-between">
            <div>
              <span className="inline-block text-[11px] font-bold uppercase tracking-widest text-terracotta mb-3">
                Marketplace Ruang &amp; Studio
              </span>
              <h1 className="text-2xl md:text-3xl font-extrabold uppercase leading-snug tracking-tight">
                Sewa Meeting Room, Coworking &amp; Studio Musik
              </h1>
              <p className="mt-4 text-xs md:text-sm text-slate-300 leading-relaxed">
                Bandingkan fasilitas &amp; budget per jam dari berbagai partner venue, kunci slot 15 menit anti-bentrok, atau konsultasi langsung dengan Rora AI.
              </p>
            </div>

            {/* Quick Category & WhatsApp Onboarding CTA */}
            <div className="mt-8 pt-6 border-t border-slate-700 space-y-3">
              <Link
                href="/spaces"
                className="block w-full text-center px-6 py-3 rounded-full bg-terracotta hover:bg-terracotta-hover text-white text-xs font-bold tracking-wide transition"
              >
                Eksplorasi Semua Ruangan
              </Link>
              <Link
                href="/register?redirect=whatsapp"
                className="block w-full text-center px-6 py-2.5 rounded-full border border-slate-600 hover:bg-charcoal-dark text-slate-200 text-xs font-semibold transition"
              >
                Tanya AI via WhatsApp →
              </Link>
            </div>
          </div>

          {/* Right Interior Showcase (8 Kolom) */}
          <div
            className="lg:col-span-8 relative bg-slate-200 min-h-85 flex items-end justify-between p-6 md:p-8 bg-cover bg-center"
            style={{
              backgroundImage:
                "url('https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1400&q=80')",
            }}
          >
            <div className="absolute inset-0 bg-linear-to-t from-charcoal/70 via-transparent to-transparent" />
            <div className="relative z-10 text-white max-w-md">
              <span className="text-[10px] font-bold uppercase tracking-widest text-terracotta">
                3 Kategori Pilihan
              </span>
              <h2 className="text-xl font-bold mt-0.5">
                Meeting Room • Coworking Space • Music Studio
              </h2>
              <p className="text-xs text-slate-200 mt-1">
                Transparansi tarif per jam, spesifikasi alat lengkap, dan kalender ketersediaan real-time.
              </p>
            </div>
            <Link
              href="/spaces/bima-executive-boardroom"
              className="relative z-10 px-5 py-2.5 rounded-full bg-terracotta hover:bg-terracotta-hover text-white text-xs font-bold shadow-lg transition"
            >
              Lihat Contoh Detail ↗
            </Link>
          </div>
        </div>
      </section>

      {/* 3 MAIN CATEGORIES + FEATURED SPACES BENTO */}
      <section className="bg-soft-gray py-14 px-6 border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto space-y-10">
          {/* 3 Category Cards */}
          <div>
            <h2 className="text-xl font-extrabold text-charcoal uppercase tracking-tight mb-4">
              Pilih Kategori Kebutuhan Anda
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {[
                {
                  cat: 'MEETING_ROOM',
                  title: 'Meeting Room',
                  desc: 'Ruang rapat profesional dengan proyektor/TV 4K, whiteboard, dan video conference.',
                  startPrice: 'Mulai Rp 110.000/jam',
                },
                {
                  cat: 'COWORKING_SPACE',
                  title: 'Coworking Space',
                  desc: 'Meja kerja fokus harian/per jam dengan Wi-Fi fiber kencang dan akses kopi.',
                  startPrice: 'Mulai Rp 65.000/jam',
                },
                {
                  cat: 'MUSIC_STUDIO',
                  title: 'Music Studio',
                  desc: 'Studio latihan & rekaman kedap suara dengan drum akustik, ampli, dan mixer.',
                  startPrice: 'Mulai Rp 95.000/jam',
                },
              ].map((item) => (
                <Link
                  key={item.cat}
                  href={`/spaces?category=${item.cat}`}
                  className="bg-white p-6 rounded-2xl border border-slate-200/90 hover:border-terracotta transition flex flex-col justify-between"
                >
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-terracotta">
                      Kategori Utama
                    </span>
                    <h3 className="text-lg font-extrabold text-charcoal mt-1">{item.title}</h3>
                    <p className="text-xs text-slate-500 mt-2 leading-relaxed">{item.desc}</p>
                  </div>
                  <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-charcoal">
                    <span>{item.startPrice}</span>
                    <span className="text-terracotta">Cari Ruang →</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Featured Approved Spaces */}
          <div>
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-extrabold text-charcoal uppercase tracking-tight">
                Ruangan Terverifikasi Unggulan
              </h2>
              <Link href="/spaces" className="text-xs font-bold text-terracotta hover:underline">
                Lihat Semua Katalog →
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {approvedSpaces.map((space) => (
                <article
                  key={space.id}
                  className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden hover:shadow-md transition flex flex-col"
                >
                  <div className="h-44 bg-slate-200 relative overflow-hidden">
                    <Image
                      src={space.primaryImage}
                      alt={space.name}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover"
                    />
                    <span className="absolute top-3 left-3 z-10 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase bg-charcoal/90 text-white">
                      {CATEGORY_LABELS[space.category]}
                    </span>
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="text-[11px] font-semibold text-slate-400">
                        {space.venueName} • {space.city}
                      </div>
                      <h3 className="text-base font-extrabold text-charcoal mt-0.5">{space.name}</h3>
                      <p className="text-xs text-slate-500 mt-1">Kapasitas {space.capacity} Orang</p>
                    </div>
                    <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between">
                      <div>
                        <span className="text-sm font-extrabold text-charcoal">
                          Rp {space.pricePerHour.toLocaleString('id-ID')}
                        </span>
                        <span className="text-[11px] text-slate-400"> / jam</span>
                      </div>
                      <Link
                        href={`/spaces/${space.slug}`}
                        className="px-4 py-2 rounded-full bg-terracotta hover:bg-terracotta-hover text-white text-xs font-bold transition"
                      >
                        Pilih Slot
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}