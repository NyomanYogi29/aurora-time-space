import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CATEGORY_LABELS, MOCK_SPACES } from '@/data/mockData';
import SlotBookingWidget from './SlotBookingWidget';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const space = MOCK_SPACES.find((s) => s.slug === slug);
  if (!space) return { title: 'Ruangan Tidak Ditemukan — Aurora Time Space' };

  return {
    title: `${space.name} (${CATEGORY_LABELS[space.category]}) — Aurora Time Space`,
    description: `${space.description} Tarif Rp ${space.pricePerHour.toLocaleString('id-ID')}/jam di ${space.city}.`,
  };
}

export default async function SpaceDetailPage({ params }: Props) {
  const { slug } = await params;
  const space = MOCK_SPACES.find((s) => s.slug === slug);
  if (!space) notFound();

  return (
    <div className="bg-soft-gray min-h-screen">
      {/* Top White Header & Bento Gallery */}
      <section className="bg-white border-b border-slate-200 pt-6 pb-10 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-xs text-slate-500 flex items-center gap-2 mb-3">
            <Link href="/" className="hover:text-charcoal">Beranda</Link>
            <span>/</span>
            <Link href="/spaces" className="hover:text-charcoal">Eksplorasi Ruang</Link>
            <span>/</span>
            <span className="text-terracotta font-semibold">{space.name}</span>
          </div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2.5 mb-2">
                <span className="px-3 py-1 rounded-full bg-charcoal text-white text-[10px] font-bold uppercase tracking-wider">
                  {CATEGORY_LABELS[space.category]}
                </span>
                <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
                  ● Terverifikasi
                </span>
              </div>
              <h1 className="text-2xl md:text-3xl font-extrabold text-charcoal tracking-tight">
                {space.name}
              </h1>
              <p className="text-xs md:text-sm text-slate-500 mt-1">
                {space.venueName} • {space.address} • Maks. {space.capacity} Orang
              </p>
            </div>

            <div className="text-left md:text-right">
              <div className="text-xs text-slate-400">Tarif Sewa</div>
              <div className="text-2xl font-extrabold text-charcoal">
                Rp {space.pricePerHour.toLocaleString('id-ID')}{' '}
                <span className="text-xs font-normal text-slate-500">/ jam</span>
              </div>
            </div>
          </div>

          {/* Gallery Bento (Tinggi terkunci 360px agar tidak meluber) */}
          <div className="mt-6 grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-7 h-64 md:h-[360px] rounded-2xl overflow-hidden bg-slate-200 relative">
              <img
                src={space.primaryImage}
                alt={space.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="md:col-span-5 flex flex-col gap-4">
              <div className="h-44 md:h-[172px] rounded-2xl overflow-hidden bg-slate-200">
                <img
                  src={space.gallery[1] ?? space.primaryImage}
                  alt="Galeri 2"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="h-44 md:h-[172px] rounded-2xl overflow-hidden bg-slate-200">
                <img
                  src={space.gallery[2] ?? space.primaryImage}
                  alt="Galeri 3"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Split Content: Deskripsi/Fasilitas & Interactive Slot Picker */}
      <main className="max-w-7xl mx-auto px-6 py-10">
        <SlotBookingWidget space={space} />
      </main>
    </div>
  );
}