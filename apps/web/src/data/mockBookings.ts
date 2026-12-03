import { MOCK_SPACES, type SpaceItem } from './mockData';

export type BookingStatus = 'CONFIRMED' | 'PENDING_PAYMENT' | 'COMPLETED' | 'CANCELLED';

export interface BookingItem {
  id: string;
  bookingCode: string;
  space: SpaceItem;
  date: string;
  startTime: string;
  endTime: string;
  durationHours: number;
  totalPrice: number;
  status: BookingStatus;
  paymentMethod?: string;
  holdSecondsRemaining?: number;
  createdAt: string;
}

export const MOCK_CUSTOMER = {
  id: 'usr-001',
  name: 'Mada Pratama',
  email: 'mada@example.com',
  phone: '+62 812-3456-7890',
};

const firstSpace = MOCK_SPACES[0]!;
const secondSpace = MOCK_SPACES[1] ?? firstSpace;
const thirdSpace = MOCK_SPACES[2] ?? firstSpace;

export const MOCK_BOOKINGS: BookingItem[] = [
  {
    id: 'bk-101',
    bookingCode: 'ATS-2026-8841',
    space: firstSpace,
    date: 'Jumat, 4 Des 2026',
    startTime: '10:00',
    endTime: '12:00',
    durationHours: 2,
    totalPrice: firstSpace.pricePerHour * 2,
    status: 'CONFIRMED',
    paymentMethod: 'QRIS Instan',
    createdAt: '3 Des 2026, 14:20 WITA',
  },
  {
    id: 'bk-102',
    bookingCode: 'ATS-2026-8859',
    space: thirdSpace,
    date: 'Sabtu, 5 Des 2026',
    startTime: '15:00',
    endTime: '17:00',
    durationHours: 2,
    totalPrice: thirdSpace.pricePerHour * 2,
    status: 'PENDING_PAYMENT',
    holdSecondsRemaining: 745, // 12 menit 25 detik
    createdAt: '3 Des 2026, 22:10 WITA',
  },
  {
    id: 'bk-098',
    bookingCode: 'ATS-2026-8712',
    space: secondSpace,
    date: 'Senin, 30 Nov 2026',
    startTime: '09:00',
    endTime: '13:00',
    durationHours: 4,
    totalPrice: secondSpace.pricePerHour * 4,
    status: 'COMPLETED',
    paymentMethod: 'Virtual Account BCA',
    createdAt: '29 Nov 2026, 19:05 WITA',
  },
];