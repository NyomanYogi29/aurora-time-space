export type SpaceCategory = "MEETING_ROOM" | "COWORKING_SPACE" | "MUSIC_STUDIO";
export type SpaceStatus = "PENDING_REVIEW" | "APPROVED" | "REJECTED";
export type BookingStatus =
  | "PENDING_PAYMENT"
  | "CONFIRMED"
  | "EXPIRED"
  | "CANCELLED"
  | "COMPLETED";

export interface Facility {
  id: string;
  name: string;
  icon: string;
  notes?: string;
}

export interface SpaceItem {
  id: string;
  slug: string;
  venueName: string;
  city: string;
  address: string;
  name: string;
  category: SpaceCategory;
  capacity: number;
  pricePerHour: number;
  status: SpaceStatus;
  primaryImage: string;
  gallery: string[];
  description: string;
  facilities: Facility[];
  bookedSlots: string[];
  lockedSlots: string[];
}

export const CATEGORY_LABELS: Record<SpaceCategory, string> = {
  MEETING_ROOM: "Meeting Room",
  COWORKING_SPACE: "Coworking Space",
  MUSIC_STUDIO: "Music Studio",
};

export const MOCK_SPACES: SpaceItem[] = [
  {
    id: "spc-1",
    slug: "bima-executive-boardroom",
    venueName: "Aurora Hub Renon",
    city: "Denpasar",
    address: "Jl. Raya Puputan No. 88, Renon, Denpasar",
    name: "Bima Executive Boardroom",
    category: "MEETING_ROOM",
    capacity: 16,
    pricePerHour: 150000,
    status: "APPROVED",
    primaryImage:
      "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1517502884422-41eaead166d4?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=800&q=80",
    ],
    description:
      'Ruang rapat eksekutif dengan meja konferensi 16 kursi, dual 65" 4K Display, dan sistem video konferensi terintegrasi.',
    facilities: [
      { id: "f1", name: "Wi-Fi 300 Mbps", icon: "wifi" },
      { id: "f2", name: 'Dual 65" 4K TV', icon: "tv" },
      { id: "f3", name: "Glass Whiteboard", icon: "presentation" },
      { id: "f4", name: "Free Coffee & Tea", icon: "coffee" },
    ],
    bookedSlots: ["14:00 - 15:00"],
    lockedSlots: ["13:00 - 14:00"],
  },
  {
    id: "spc-2",
    slug: "nakula-acoustic-music-studio",
    venueName: "Nakula Soundlab Bali",
    city: "Denpasar",
    address: "Jl. Teuku Umar Barat No. 45, Denpasar",
    name: "Nakula Acoustic & Recording Studio",
    category: "MUSIC_STUDIO",
    capacity: 8,
    pricePerHour: 95000,
    status: "APPROVED",
    primaryImage:
      "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=1200&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1511379938547-c1f69419868d?auto=format&fit=crop&w=800&q=80",
    ],
    description:
      "Studio latihan & rekaman kedap suara penuh dilengkapi drum akustik Pearl Export, ampli Marshall/Ampeg, dan mixer digital.",
    facilities: [
      {
        id: "f5",
        name: "Drum Akustik Pearl",
        icon: "disc",
        notes: "Pearl Export Series",
      },
      { id: "f6", name: "Ampli Gitar & Bass", icon: "speaker" },
      { id: "f7", name: "Full Acoustic Foam", icon: "volume-x" },
      { id: "f8", name: "4 Mic Shure SM58", icon: "mic" },
    ],
    bookedSlots: ["16:00 - 17:00", "17:00 - 18:00"],
    lockedSlots: [],
  },
  {
    id: "spc-3",
    slug: "sadewa-focus-coworking-suite",
    venueName: "Sadewa Creative Space",
    city: "Badung",
    address: "Jl. Raya Canggu No. 12, Badung",
    name: "Sadewa Focus Coworking & Team Desk",
    category: "COWORKING_SPACE",
    capacity: 12,
    pricePerHour: 65000,
    status: "APPROVED",
    primaryImage:
      "https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=1200&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=800&q=80",
    ],
    description:
      "Area coworking tenang dengan meja ergonomis, colokan listrik di setiap kursi, dan akses pantry kopi tanpa batas.",
    facilities: [
      { id: "f1", name: "Dedicated Fiber Wi-Fi", icon: "wifi" },
      { id: "f9", name: "Power Outlet Tiap Meja", icon: "plug" },
      { id: "f4", name: "Free Flow Coffee", icon: "coffee" },
      { id: "f10", name: "Quiet Zone AC", icon: "wind" },
    ],
    bookedSlots: ["10:00 - 11:00"],
    lockedSlots: [],
  },
  {
    id: "spc-4",
    slug: "arjuna-pitching-room",
    venueName: "Aurora Hub Renon",
    city: "Denpasar",
    address: "Jl. Raya Puputan No. 88, Renon, Denpasar",
    name: "Arjuna Client Pitching Room",
    category: "MEETING_ROOM",
    capacity: 8,
    pricePerHour: 110000,
    status: "PENDING_REVIEW",
    primaryImage:
      "https://images.unsplash.com/photo-1517502884422-41eaead166d4?auto=format&fit=crop&w=1200&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1517502884422-41eaead166d4?auto=format&fit=crop&w=1200&q=80",
    ],
    description:
      "Ruang meeting intim berkapasitas 8 orang ideal untuk presentasi klien dan wawancara.",
    facilities: [
      { id: "f1", name: "Wi-Fi 300 Mbps", icon: "wifi" },
      { id: "f2", name: 'Smart TV 55"', icon: "tv" },
    ],
    bookedSlots: [],
    lockedSlots: [],
  },
];

export const AI_AGENT_CONFIG = {
  name: "Rora",
  roleTitle: "Aurora Space Concierge",
  avatarInitial: "R",
  welcomeMessage:
    "Halo! Saya Rora, asisten AI Aurora Time Space. Sebutkan kategori ruang (Meeting Room, Coworking, atau Music Studio), budget per jam, dan jadwal yang Anda cari!",
};
