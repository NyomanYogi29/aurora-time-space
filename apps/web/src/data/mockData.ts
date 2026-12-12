export type SpaceCategory = 'MEETING_ROOM' | 'COWORKING_SPACE' | 'MUSIC_STUDIO';
export type SpaceStatus = 'APPROVED' | 'PENDING_REVIEW' | 'REJECTED';
export type BookingStatus = 'PENDING_PAYMENT' | 'CONFIRMED' | 'EXPIRED' | 'COMPLETED';

export const CATEGORY_LABELS: Record<SpaceCategory, string> = {
  MEETING_ROOM: 'Meeting Room',
  COWORKING_SPACE: 'Coworking Space',
  MUSIC_STUDIO: 'Music Studio',
};

export interface SpaceFacility {
  id: string;
  name: string;
  icon?: string;
  notes?: string;
}

export interface AdditionalItem {
  id: string;
  name: string;
  unitLabel: string;
  price: number;
  billingType: 'PER_SESSION' | 'PER_HOUR';
  maxQty: number;
  notes?: string;
}

export interface SpaceReview {
  id: string;
  spaceSlug: string;
  bookingCode: string;
  authorName: string;
  rating: number;
  comment: string;
  createdAt: string;
  verifiedBooking: boolean;
}

export interface SpaceItem {
  id: string;
  slug: string;
  name: string;
  venueName: string;
  city: string;
  address: string;
  category: SpaceCategory;
  pricePerHour: number;
  capacity: number;
  description: string;
  primaryImage: string;
  gallery: string[];
  facilities: SpaceFacility[];
  bookedSlots: string[];
  lockedSlots: string[];
  status: SpaceStatus;
}

export const ADDITIONAL_ITEMS_BY_CATEGORY: Record<SpaceCategory, AdditionalItem[]> = {
  MEETING_ROOM: [
    {
      id: 'add-projector',
      name: 'Portable Full-HD Projector & Screen',
      unitLabel: 'per sesi',
      price: 75000,
      billingType: 'PER_SESSION',
      maxQty: 2,
      notes: 'Termasuk kabel HDMI & USB-C adapter',
    },
    {
      id: 'add-flipchart',
      name: 'Flipchart Stand & Spidol Warna',
      unitLabel: 'per sesi',
      price: 35000,
      billingType: 'PER_SESSION',
      maxQty: 3,
      notes: '1 set kertas 20 lembar',
    },
    {
      id: 'add-coffee',
      name: 'Coffee Break & Air Mineral',
      unitLabel: 'per pax / sesi',
      price: 25000,
      billingType: 'PER_SESSION',
      maxQty: 20,
      notes: 'Kopi, teh, dan 2 pilihan snack',
    },
  ],
  COWORKING_SPACE: [
    {
      id: 'add-monitor',
      name: 'External Monitor 24" IPS',
      unitLabel: 'per jam',
      price: 15000,
      billingType: 'PER_HOUR',
      maxQty: 4,
      notes: 'Resolusi 1080p + kabel HDMI',
    },
    {
      id: 'add-webcam',
      name: 'Webcam 1080p & Ring Light',
      unitLabel: 'per sesi',
      price: 30000,
      billingType: 'PER_SESSION',
      maxQty: 2,
      notes: 'Cocok untuk online meeting & presentasi',
    },
    {
      id: 'add-locker',
      name: 'Smart Locker Harian',
      unitLabel: 'per sesi',
      price: 20000,
      billingType: 'PER_SESSION',
      maxQty: 5,
    },
  ],
  MUSIC_STUDIO: [
    {
      id: 'add-condenser-mic',
      name: 'Condenser Vocal Mic + Pop Filter',
      unitLabel: 'per jam',
      price: 25000,
      billingType: 'PER_HOUR',
      maxQty: 4,
      notes: 'Audio-Technica AT2020 + stand',
    },
    {
      id: 'add-guitar-amp',
      name: 'Extra Guitar / Bass Amplifier',
      unitLabel: 'per jam',
      price: 35000,
      billingType: 'PER_HOUR',
      maxQty: 2,
      notes: 'Marshall / Fender combo amp',
    },
    {
      id: 'add-operator',
      name: 'Sound Engineer & Multitrack Recording',
      unitLabel: 'per jam',
      price: 60000,
      billingType: 'PER_HOUR',
      maxQty: 1,
      notes: 'Hasil file mentah WAV dikirim via Google Drive',
    },
  ],
};

export const MOCK_SPACES: SpaceItem[] = [
  {
    id: 'sp-1',
    slug: 'bima-executive-boardroom',
    name: 'Bima Executive Boardroom',
    venueName: 'Aurora Hub Renon',
    city: 'Denpasar',
    address: 'Jl. Raya Puputan No. 142, Renon, Denpasar',
    category: 'MEETING_ROOM',
    pricePerHour: 150000,
    capacity: 12,
    description:
      'Ruang rapat tertutup kedap suara dengan meja konferensi kayu solid, layar presentasi 4K 75 inci, papan tulis kaca, dan koneksi Wi-Fi fiber simetris 300 Mbps.',
    primaryImage:
      'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1517502884422-41eaead166d4?auto=format&fit=crop&w=1200&q=80',
    ],
    facilities: [
      { id: 'f1', name: 'Smart TV 4K 75"', notes: 'Kabel HDMI & USB-C tersedia' },
      { id: 'f2', name: 'Wi-Fi 300 Mbps', notes: 'Dedicated router ruang rapat' },
      { id: 'f3', name: 'Whiteboard Kaca', notes: 'Termasuk 4 spidol & penghapus' },
      { id: 'f4', name: 'AC Central', notes: 'Kontrol suhu mandiri' },
    ],
    bookedSlots: ['09:00 - 10:00', '14:00 - 15:00'],
    lockedSlots: ['13:00 - 14:00'],
    status: 'APPROVED',
  },
  {
    id: 'sp-2',
    slug: 'saraswati-quiet-coworking-pod',
    name: 'Saraswati Quiet Coworking Pod',
    venueName: 'Aurora Hub Renon',
    city: 'Denpasar',
    address: 'Jl. Raya Puputan No. 142, Renon, Denpasar',
    category: 'COWORKING_SPACE',
    pricePerHour: 65000,
    capacity: 6,
    description:
      'Area kerja fokus dengan kursi ergonomis, pencahayaan natural, stopkontak universal di setiap meja, serta akses ke area pantry.',
    primaryImage:
      'https://images.unsplash.com/photo-1527192491265-7e15c55b1ed2?auto=format&fit=crop&w=1200&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1527192491265-7e15c55b1ed2?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1200&q=80',
    ],
    facilities: [
      { id: 'f5', name: 'Wi-Fi 300 Mbps', notes: 'Backup dual ISP' },
      { id: 'f6', name: 'Kursi Ergonomis', notes: 'Lumbar support' },
      { id: 'f7', name: 'Stopkontak Tiap Meja', notes: 'AC + USB Fast Charging' },
    ],
    bookedSlots: ['11:00 - 12:00'],
    lockedSlots: [],
    status: 'APPROVED',
  },
  {
    id: 'sp-3',
    slug: 'nakula-acoustic-recording-studio',
    name: 'Nakula Acoustic & Recording Studio',
    venueName: 'Nakula Soundlab Bali',
    city: 'Badung',
    address: 'Jl. Nakula Barat No. 88, Legian, Kuta, Badung',
    category: 'MUSIC_STUDIO',
    pricePerHour: 95000,
    capacity: 8,
    description:
      'Studio latihan band dan rekaman demo dengan perlakuan akustik penuh, set drum akustik lengkap, ampli gitar tabung, ampli bass, dan mixer 16-channel.',
    primaryImage:
      'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=1200&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1519892300165-cb5542fb47c7?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1511379938547-c1f69419868d?auto=format&fit=crop&w=1200&q=80',
    ],
    facilities: [
      { id: 'f8', name: 'Set Drum Akustik', notes: 'Tama Imperialstar + Cymbal' },
      { id: 'f9', name: 'Ampli Gitar & Bass', notes: 'Marshall & Ampeg' },
      { id: 'f10', name: 'Mixer 16-Channel', notes: '3 Mic vokal tersedia' },
      { id: 'f11', name: 'Peredam Akustik', notes: 'Isolasi suara penuh' },
    ],
    bookedSlots: ['13:00 - 14:00', '16:00 - 17:00'],
    lockedSlots: ['15:00 - 16:00'],
    status: 'APPROVED',
  },
];

export const MOCK_REVIEWS: SpaceReview[] = [
  {
    id: 'rev-01',
    spaceSlug: 'bima-executive-boardroom',
    bookingCode: 'ATS-2026-8410',
    authorName: 'Dewa Ayu Kartika',
    rating: 5,
    comment:
      'Ruang rapat sangat kedap suara, Smart TV 4K langsung terhubung ke MacBook tanpa kendala. Paket coffee break tambahan juga disajikan tepat waktu.',
    createdAt: '24 Nov 2026',
    verifiedBooking: true,
  },
  {
    id: 'rev-02',
    spaceSlug: 'bima-executive-boardroom',
    bookingCode: 'ATS-2026-8522',
    authorName: 'Rizky Mahendra',
    rating: 5,
    comment:
      'Wi-Fi kencang stabil untuk video conference tim hybrid. Resepsionis sangat membantu saat check-in dengan kode booking.',
    createdAt: '28 Nov 2026',
    verifiedBooking: true,
  },
  {
    id: 'rev-03',
    spaceSlug: 'saraswati-quiet-coworking-pod',
    bookingCode: 'ATS-2026-8605',
    authorName: 'Putu Indah Lestari',
    rating: 5,
    comment:
      'Suasana tenang untuk kerja fokus seharian. Tambahan monitor eksternal 24 inci sangat membantu produktivitas.',
    createdAt: '1 Des 2026',
    verifiedBooking: true,
  },
  {
    id: 'rev-04',
    spaceSlug: 'nakula-acoustic-recording-studio',
    bookingCode: 'ATS-2026-8690',
    authorName: 'Komang Adi Saputra',
    rating: 5,
    comment:
      'Akustik ruangan rapi dan ampli Marshall terawat. Tambahan layanan sound engineer membuat hasil rekaman demo band kami jauh lebih jernih.',
    createdAt: '2 Des 2026',
    verifiedBooking: true,
  },
];