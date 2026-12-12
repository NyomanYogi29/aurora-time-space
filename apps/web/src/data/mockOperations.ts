import {
  ADDITIONAL_ITEMS_BY_CATEGORY,
  type AdditionalItem,
  type BookingStatus,
  type SpaceCategory,
  type SpaceStatus,
} from './mockData';

export interface VendorVenueSubmission {
  id: string;
  slug?: string;
  spaceName: string;
  venueName: string;
  ownerName: string;
  city: string;
  category: SpaceCategory;
  pricePerHour: number;
  capacity: number;
  submittedAt: string;
  status: SpaceStatus;
  images?: string[];
  addons?: AdditionalItem[];
}

export interface VendorCheckInItem {
  id: string;
  bookingCode: string;
  customerName: string;
  spaceName: string;
  date: string;
  timeSlot: string;
  additionalItems: string[];
  totalPaid: number;
  checkedIn: boolean;
}

export interface VendorBookingRecord {
  id: string;
  bookingCode: string;
  customerName: string;
  customerEmail: string;
  spaceName: string;
  category: SpaceCategory;
  date: string;
  timeSlot: string;
  durationHours: number;
  additionalItems: string[];
  roomSubtotal: number;
  addonsSubtotal: number;
  totalPrice: number;
  status: BookingStatus | 'CANCELLED';
}

export type PlatformUserRole = 'CUSTOMER' | 'VENDOR' | 'ADMIN';
export type AccountStatus = 'ACTIVE' | 'PENDING_VERIFICATION' | 'SUSPENDED';

export interface PlatformUserItem {
  id: string;
  name: string;
  email: string;
  role: PlatformUserRole;
  venueOrCompany?: string;
  city: string;
  joinedAt: string;
  totalActivityCount: number;
  status: AccountStatus;
}

export const VENDOR_ALL_SLOTS = [
  '09:00 - 10:00',
  '10:00 - 11:00',
  '11:00 - 12:00',
  '13:00 - 14:00',
  '14:00 - 15:00',
  '15:00 - 16:00',
  '16:00 - 17:00',
  '17:00 - 18:00',
];

export const INITIAL_VENUE_SUBMISSIONS: VendorVenueSubmission[] = [
  {
    id: 'sub-01',
    slug: 'ubud-creative-glasshouse-studio',
    spaceName: 'Ubud Creative Glasshouse Studio',
    venueName: 'Ubud Art & Work Sanctuary',
    ownerName: 'I Wayan Sudarma',
    city: 'Gianyar',
    category: 'COWORKING_SPACE',
    pricePerHour: 85000,
    capacity: 10,
    submittedAt: '7 Des 2026',
    status: 'PENDING_REVIEW',
    addons: [...ADDITIONAL_ITEMS_BY_CATEGORY.COWORKING_SPACE],
  },
  {
    id: 'sub-02',
    slug: 'canggu-acoustic-jamming-room-b',
    spaceName: 'Canggu Acoustic Jamming Room B',
    venueName: 'Echo Soundlab Canggu',
    ownerName: 'Ni Made Surya',
    city: 'Badung',
    category: 'MUSIC_STUDIO',
    pricePerHour: 110000,
    capacity: 7,
    submittedAt: '8 Des 2026',
    status: 'PENDING_REVIEW',
    addons: [...ADDITIONAL_ITEMS_BY_CATEGORY.MUSIC_STUDIO],
  },
  {
    id: 'sub-03',
    slug: 'bima-executive-boardroom',
    spaceName: 'Bima Executive Boardroom',
    venueName: 'Aurora Hub Renon',
    ownerName: 'PT Aurora Ruang Bali',
    city: 'Denpasar',
    category: 'MEETING_ROOM',
    pricePerHour: 150000,
    capacity: 12,
    submittedAt: '15 Nov 2026',
    status: 'APPROVED',
    addons: [...ADDITIONAL_ITEMS_BY_CATEGORY.MEETING_ROOM],
  },
  {
    id: 'sub-04',
    slug: 'saraswati-quiet-coworking-pod',
    spaceName: 'Saraswati Quiet Coworking Pod',
    venueName: 'Aurora Hub Renon',
    ownerName: 'PT Aurora Ruang Bali',
    city: 'Denpasar',
    category: 'COWORKING_SPACE',
    pricePerHour: 65000,
    capacity: 6,
    submittedAt: '15 Nov 2026',
    status: 'APPROVED',
    addons: [...ADDITIONAL_ITEMS_BY_CATEGORY.COWORKING_SPACE],
  },
];

export const INITIAL_VENDOR_CHECKINS: VendorCheckInItem[] = [
  {
    id: 'chk-01',
    bookingCode: 'ATS-2026-8841',
    customerName: 'Komang Adi Pratama',
    spaceName: 'Bima Executive Boardroom',
    date: '2026-12-09',
    timeSlot: '10:00 - 12:00 WITA',
    additionalItems: ['Portable Full-HD Projector ×1', 'Coffee Break ×6'],
    totalPaid: 525000,
    checkedIn: false,
  },
  {
    id: 'chk-02',
    bookingCode: 'ATS-2026-8849',
    customerName: 'Putu Indah Lestari',
    spaceName: 'Saraswati Quiet Coworking Pod',
    date: '2026-12-09',
    timeSlot: '13:00 - 16:00 WITA',
    additionalItems: ['External Monitor 24" IPS ×1'],
    totalPaid: 240000,
    checkedIn: true,
  },
  {
    id: 'chk-03',
    bookingCode: 'ATS-2026-8854',
    customerName: 'Gede Krisna Wijaya',
    spaceName: 'Nakula Acoustic & Recording Studio',
    date: '2026-12-09',
    timeSlot: '16:00 - 18:00 WITA',
    additionalItems: ['Sound Engineer & Multitrack Recording ×1'],
    totalPaid: 310000,
    checkedIn: false,
  },
];

export const INITIAL_VENDOR_BOOKINGS: VendorBookingRecord[] = [
  {
    id: 'vb-01',
    bookingCode: 'ATS-2026-8841',
    customerName: 'Komang Adi Pratama',
    customerEmail: 'komang.adi@example.com',
    spaceName: 'Bima Executive Boardroom',
    category: 'MEETING_ROOM',
    date: '2026-12-09',
    timeSlot: '10:00 - 12:00',
    durationHours: 2,
    additionalItems: ['Portable Full-HD Projector ×1', 'Coffee Break ×6'],
    roomSubtotal: 300000,
    addonsSubtotal: 225000,
    totalPrice: 525000,
    status: 'CONFIRMED',
  },
  {
    id: 'vb-02',
    bookingCode: 'ATS-2026-8849',
    customerName: 'Putu Indah Lestari',
    customerEmail: 'indah.lestari@example.com',
    spaceName: 'Saraswati Quiet Coworking Pod',
    category: 'COWORKING_SPACE',
    date: '2026-12-09',
    timeSlot: '13:00 - 16:00',
    durationHours: 3,
    additionalItems: ['External Monitor 24" IPS ×1'],
    roomSubtotal: 195000,
    addonsSubtotal: 45000,
    totalPrice: 240000,
    status: 'CONFIRMED',
  },
  {
    id: 'vb-03',
    bookingCode: 'ATS-2026-8862',
    customerName: 'Made Bagus Santika',
    customerEmail: 'bagus.santika@example.com',
    spaceName: 'Bima Executive Boardroom',
    category: 'MEETING_ROOM',
    date: '2026-12-10',
    timeSlot: '14:00 - 16:00',
    durationHours: 2,
    additionalItems: ['Flipchart Stand & Spidol Warna ×1'],
    roomSubtotal: 300000,
    addonsSubtotal: 35000,
    totalPrice: 335000,
    status: 'PENDING_PAYMENT',
  },
  {
    id: 'vb-04',
    bookingCode: 'ATS-2026-8712',
    customerName: 'Dewa Ayu Kartika',
    customerEmail: 'ayu.kartika@example.com',
    spaceName: 'Bima Executive Boardroom',
    category: 'MEETING_ROOM',
    date: '2026-11-24',
    timeSlot: '09:00 - 12:00',
    durationHours: 3,
    additionalItems: ['Coffee Break ×8'],
    roomSubtotal: 450000,
    addonsSubtotal: 200000,
    totalPrice: 650000,
    status: 'COMPLETED',
  },
  {
    id: 'vb-05',
    bookingCode: 'ATS-2026-8650',
    customerName: 'Rizky Mahendra',
    customerEmail: 'rizky.m@example.com',
    spaceName: 'Saraswati Quiet Coworking Pod',
    category: 'COWORKING_SPACE',
    date: '2026-11-20',
    timeSlot: '10:00 - 12:00',
    durationHours: 2,
    additionalItems: [],
    roomSubtotal: 130000,
    addonsSubtotal: 0,
    totalPrice: 130000,
    status: 'CANCELLED',
  },
];

export const INITIAL_PLATFORM_USERS: PlatformUserItem[] = [
  {
    id: 'usr-01',
    name: 'Komang Adi Pratama',
    email: 'komang.adi@example.com',
    role: 'CUSTOMER',
    city: 'Denpasar',
    joinedAt: '10 Okt 2026',
    totalActivityCount: 6,
    status: 'ACTIVE',
  },
  {
    id: 'usr-02',
    name: 'Putu Indah Lestari',
    email: 'indah.lestari@example.com',
    role: 'CUSTOMER',
    city: 'Badung',
    joinedAt: '18 Okt 2026',
    totalActivityCount: 4,
    status: 'ACTIVE',
  },
  {
    id: 'usr-03',
    name: 'PT Aurora Ruang Bali',
    email: 'ops@aurorahub.id',
    role: 'VENDOR',
    venueOrCompany: 'Aurora Hub Renon',
    city: 'Denpasar',
    joinedAt: '1 Nov 2026',
    totalActivityCount: 3,
    status: 'ACTIVE',
  },
  {
    id: 'usr-04',
    name: 'I Wayan Sudarma',
    email: 'wayan.sudarma@ubudsanctuary.id',
    role: 'VENDOR',
    venueOrCompany: 'Ubud Art & Work Sanctuary',
    city: 'Gianyar',
    joinedAt: '7 Des 2026',
    totalActivityCount: 1,
    status: 'PENDING_VERIFICATION',
  },
  {
    id: 'usr-05',
    name: 'Ni Made Surya',
    email: 'surya@echosoundlab.id',
    role: 'VENDOR',
    venueOrCompany: 'Echo Soundlab Canggu',
    city: 'Badung',
    joinedAt: '8 Des 2026',
    totalActivityCount: 1,
    status: 'PENDING_VERIFICATION',
  },
  {
    id: 'usr-06',
    name: 'Mada Admin Utama',
    email: 'admin@auroratimespace.id',
    role: 'ADMIN',
    venueOrCompany: 'Aurora Core Team',
    city: 'Denpasar',
    joinedAt: '1 Sep 2026',
    totalActivityCount: 24,
    status: 'ACTIVE',
  },
];