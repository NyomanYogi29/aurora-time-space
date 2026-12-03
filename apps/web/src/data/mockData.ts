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