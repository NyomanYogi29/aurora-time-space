import { type SpaceCategory, type SpaceStatus } from './mockData';

export interface VendorVenueSubmission {
  id: string;
  spaceName: string;
  venueName: string;
  ownerName: string;
  city: string;
  category: SpaceCategory;
  pricePerHour: number;
  capacity: number;
  submittedAt: string;
  status: SpaceStatus;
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

export const INITIAL_VENUE_SUBMISSIONS: VendorVenueSubmission[] = [
  {
    id: 'sub-01',
    spaceName: 'Ubud Creative Glasshouse Studio',
    venueName: 'Ubud Art & Work Sanctuary',
    ownerName: 'I Wayan Sudarma',
    city: 'Gianyar',
    category: 'COWORKING_SPACE',
    pricePerHour: 85000,
    capacity: 10,
    submittedAt: '7 Des 2026',
    status: 'PENDING_REVIEW',
  },
  {
    id: 'sub-02',
    spaceName: 'Canggu Acoustic Jamming Room B',
    venueName: 'Echo Soundlab Canggu',
    ownerName: 'Ni Made Surya',
    city: 'Badung',
    category: 'MUSIC_STUDIO',
    pricePerHour: 110000,
    capacity: 7,
    submittedAt: '8 Des 2026',
    status: 'PENDING_REVIEW',
  },
  {
    id: 'sub-03',
    spaceName: 'Bima Executive Boardroom',
    venueName: 'Aurora Hub Renon',
    ownerName: 'PT Aurora Ruang Bali',
    city: 'Denpasar',
    category: 'MEETING_ROOM',
    pricePerHour: 150000,
    capacity: 12,
    submittedAt: '15 Nov 2026',
    status: 'APPROVED',
  },
];

export const INITIAL_VENDOR_CHECKINS: VendorCheckInItem[] = [
  {
    id: 'chk-01',
    bookingCode: 'ATS-2026-8841',
    customerName: 'Komang Adi Pratama',
    spaceName: 'Bima Executive Boardroom',
    date: '2026-12-08',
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
    date: '2026-12-08',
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
    date: '2026-12-08',
    timeSlot: '16:00 - 18:00 WITA',
    additionalItems: ['Sound Engineer & Multitrack Recording ×1'],
    totalPaid: 310000,
    checkedIn: false,
  },
];