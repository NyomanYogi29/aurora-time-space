import type {
  BookingStatus,
  Prisma,
  SpaceCategory,
  SpaceStatus,
} from "@aurora/database";
import type { Pagination, SpaceSummaryDto } from "@aurora/types";

export interface SpaceVenueRecord {
  id: string;
  name: string;
  city: string;
  address: string;
  isVerified: boolean;
}

export interface ApprovedSpaceRecord {
  id: string;
  slug: string;
  name: string;
  description: string;
  category: SpaceCategory;
  pricePerHour: number;
  capacity: number;
  primaryImage: string;
  openTime: string;
  closeTime: string;
  status: SpaceStatus;
  avgRating: number;
  reviewCount: number;
  venue: SpaceVenueRecord;
}

export interface ApprovedSpacesResult {
  items: ApprovedSpaceRecord[];
  total: number;
  page: number;
  perPage: number;
}

export interface ApprovedSpaceSlugRecord {
  slug: string;
  updatedAt: Date;
}

export type ApprovedSpaceDetailRecord = Prisma.SpaceGetPayload<{
  include: {
    venue: {
      select: {
        id: true;
        name: true;
        city: true;
        address: true;
        isVerified: true;
      };
    };
    images: {
      select: { id: true; url: true; sortOrder: true };
    };
    facilities: {
      select: { id: true; name: true; icon: true; notes: true };
    };
    additionalItems: {
      select: {
        id: true;
        name: true;
        description: true;
        price: true;
        pricingUnit: true;
        maxQty: true;
        isActive: true;
      };
    };
    reviews: {
      select: {
        id: true;
        rating: true;
        comment: true;
        createdAt: true;
        user: {
          select: { id: true; name: true; image: true };
        };
      };
    };
  };
}>;

export interface ApprovedSpaceIdentity {
  id: string;
  slug: string;
  openTime: string;
  closeTime: string;
}

export interface SpaceAvailabilityBookingSlot {
  startTime: string;
  endTime: string;
  booking: {
    status: BookingStatus;
  };
}

export interface SpaceAvailabilityMaintenanceSlot {
  startTime: string;
  endTime: string;
}

export interface SpaceAvailabilitySlotsResult {
  bookingSlots: SpaceAvailabilityBookingSlot[];
  maintenanceSlots: SpaceAvailabilityMaintenanceSlot[];
}

export interface SpaceListResult {
  items: SpaceSummaryDto[];
  pagination: Pagination;
}

export interface SpaceSlugSummary {
  slug: string;
  updatedAt: string;
}
