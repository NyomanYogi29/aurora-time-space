import type { AddOnPricingUnit, Prisma } from "@aurora/database";
import type { CreateBookingRequest, CreateReviewRequest } from "@aurora/types";

export interface PreparedBookingAddOn {
  additionalItemId: string;
  itemName: string;
  unitPrice: number;
  pricingUnit: AddOnPricingUnit;
  quantity: number;
  subtotal: number;
}

export interface CreateBookingData
  extends Omit<CreateBookingRequest, "bookingDate" | "additionalItems"> {
  bookingCode: string;
  userId: string;
  bookingDate: Date;
  baseTotal: number;
  addOnTotal: number;
  grandTotal: number;
  lockedUntil: Date;
  additionalItems: PreparedBookingAddOn[];
}

export interface CreateReviewData extends CreateReviewRequest {
  spaceId: string;
  userId: string;
}

export interface BookingCustomer {
  id: string;
  name: string;
  email: string;
  phoneNumber?: string | null;
}

export type ApprovedSpaceForBookingRecord = Prisma.SpaceGetPayload<{
  include: {
    venue: {
      select: {
        name: true;
        city: true;
        address: true;
      };
    };
    additionalItems: true;
  };
}>;

export interface ConflictingSlotsResult {
  bookingSlots: Array<{ startTime: string; endTime: string }>;
  maintenanceSlots: Array<{ startTime: string; endTime: string }>;
}

export type BookingDetailRecord = Prisma.BookingGetPayload<{
  include: {
    space: {
      select: {
        id: true;
        slug: true;
        name: true;
        primaryImage: true;
        venue: {
          select: {
            name: true;
            city: true;
            address: true;
          };
        };
      };
    };
    user: {
      select: {
        name: true;
        email: true;
      };
    };
    slots: {
      select: {
        id: true;
        startTime: true;
        endTime: true;
      };
    };
    additionalItems: {
      select: {
        id: true;
        additionalItemId: true;
        itemName: true;
        unitPrice: true;
        pricingUnit: true;
        quantity: true;
        subtotal: true;
      };
    };
    payment: {
      select: {
        status: true;
        paymentUrl: true;
        snapToken: true;
        paidAt: true;
      };
    };
    review: {
      select: { id: true };
    };
  };
}>;
