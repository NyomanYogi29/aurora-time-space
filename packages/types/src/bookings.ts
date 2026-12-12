import type {
  AddOnPricingUnit,
  BookingStatus,
  PaymentStatus,
} from "./common";

export interface BookingSlotInput {
  startTime: string;
  endTime: string;
}

export interface BookingAddOnInput {
  additionalItemId: string;
  quantity: number;
}

export interface CreateBookingRequest {
  spaceId: string;
  bookingDate: string;
  slots: BookingSlotInput[];
  additionalItems?: BookingAddOnInput[];
  notes?: string;
}

export interface BookingSlotDto {
  id: string;
  startTime: string;
  endTime: string;
}

export interface BookingAdditionalItemDto {
  id: string;
  additionalItemId: string;
  itemName: string;
  unitPrice: number;
  pricingUnit: AddOnPricingUnit;
  quantity: number;
  subtotal: number;
}

export interface ETicketDto {
  bookingCode: string;
  status: BookingStatus;
  spaceName: string;
  venueName: string;
  address: string;
  city: string;
  bookingDate: string;
  slots: BookingSlotDto[];
  customerName: string;
  customerEmail: string;
  grandTotal: number;
  paidAt: string | null;
}

export interface BookingDto {
  id: string;
  bookingCode: string;
  spaceId: string;
  spaceName: string;
  spaceSlug: string;
  venueName: string;
  city: string;
  primaryImage: string;
  bookingDate: string;
  baseTotal: number;
  addOnTotal: number;
  grandTotal: number;
  status: BookingStatus;
  lockedUntil: string | null;
  notes: string | null;
  slots: BookingSlotDto[];
  paymentStatus: PaymentStatus | null;
  paymentUrl: string | null;
  snapToken: string | null;
  createdAt: string;
}

export interface BookingDetailDto extends BookingDto {
  address: string;
  additionalItems: BookingAdditionalItemDto[];
  eTicket: ETicketDto | null;
  hasReview: boolean;
}

export interface CreateReviewRequest {
  bookingId: string;
  rating: number;
  comment?: string;
}

export interface ReviewDto {
  id: string;
  spaceId: string;
  bookingId: string;
  userId: string;
  rating: number;
  comment: string | null;
  createdAt: string;
}
