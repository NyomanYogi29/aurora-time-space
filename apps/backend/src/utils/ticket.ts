import type { BookingStatus } from "@aurora/database";
import type { BookingSlotDto, ETicketDto } from "@aurora/types";
import { formatDateOnly } from "./date";

export interface ETicketSource {
  bookingCode: string;
  status: BookingStatus;
  bookingDate: Date;
  grandTotal: number;
  space: {
    name: string;
    venue: {
      name: string;
      address: string;
      city: string;
    };
  };
  slots: Array<Pick<BookingSlotDto, "id" | "startTime" | "endTime">>;
  user: {
    name: string;
    email: string;
  };
  payment?: {
    paidAt: Date | null;
  } | null;
}

/**
 * Maps a confirmed/completed booking record to an `ETicketDto`.
 */
export function buildETicketDto(
  booking: ETicketSource,
  overrides?: {
    status?: BookingStatus;
    paidAt?: Date | null;
  },
): ETicketDto {
  const paidAt =
    overrides?.paidAt !== undefined
      ? overrides.paidAt
      : (booking.payment?.paidAt ?? null);

  return {
    bookingCode: booking.bookingCode,
    status: overrides?.status ?? booking.status,
    spaceName: booking.space.name,
    venueName: booking.space.venue.name,
    address: booking.space.venue.address,
    city: booking.space.venue.city,
    bookingDate: formatDateOnly(booking.bookingDate),
    slots: booking.slots.map((slot) => ({
      id: slot.id,
      startTime: slot.startTime,
      endTime: slot.endTime,
    })),
    customerName: booking.user.name,
    customerEmail: booking.user.email,
    grandTotal: booking.grandTotal,
    paidAt: paidAt ? paidAt.toISOString() : null,
  };
}
