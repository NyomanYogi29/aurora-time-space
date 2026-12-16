import type {
  AddOnPricingUnit,
  BookingStatus,
  PaymentStatus,
  Prisma,
  SpaceCategory,
} from "@aurora/database";
import type {
  CreateAddOnRequest,
  CreateMaintenanceSlotRequest,
  CreateSpaceRequest,
  CreateVenueRequest,
  SubmitVendorApplicationRequest,
  UpdateAddOnRequest,
  UpdateSpaceRequest,
  UpdateVenueRequest,
  VendorFacilityInput,
} from "@aurora/types";

export interface CreateVenueData extends CreateVenueRequest {
  vendorId: string;
}

export type UpdateVenueData = UpdateVenueRequest;

export interface CreateSpaceData
  extends Omit<
    CreateSpaceRequest,
    "category" | "openTime" | "closeTime" | "images" | "facilities"
  > {
  slug: string;
  category: SpaceCategory;
  openTime: string;
  closeTime: string;
  images: string[];
  facilities: VendorFacilityInput[];
}

export interface UpdateSpaceData
  extends Omit<UpdateSpaceRequest, "category"> {
  category?: SpaceCategory;
}

export interface CreateAddOnData
  extends Omit<CreateAddOnRequest, "pricingUnit" | "maxQty" | "isActive"> {
  pricingUnit: AddOnPricingUnit;
  maxQty: number;
  isActive: boolean;
}

export interface UpdateAddOnData
  extends Omit<UpdateAddOnRequest, "pricingUnit"> {
  pricingUnit?: AddOnPricingUnit;
}

export interface CreateMaintenanceSlotData
  extends Omit<CreateMaintenanceSlotRequest, "date"> {
  date: Date;
}

export interface CreateVendorApplicationData
  extends SubmitVendorApplicationRequest {
  userId: string;
}

export type VendorSpaceRecord = Prisma.SpaceGetPayload<{
  include: {
    venue: { select: { id: true; name: true; city: true; address: true } };
    images: true;
    facilities: true;
    additionalItems: true;
  };
}>;

export type VendorSpaceWithVendor = Prisma.SpaceGetPayload<{
  include: {
    venue: { select: { id: true; vendorId: true } };
  };
}>;

export type VendorAddOnWithVendor = Prisma.AdditionalItemGetPayload<{
  include: {
    space: {
      select: {
        id: true;
        venue: { select: { vendorId: true } };
      };
    };
  };
}>;

export type VendorMaintenanceSlotRecord = Prisma.MaintenanceSlotGetPayload<{
  include: {
    space: { select: { name: true } };
  };
}>;

export type VendorMaintenanceSlotWithVendor = Prisma.MaintenanceSlotGetPayload<{
  include: {
    space: {
      select: {
        venue: { select: { vendorId: true } };
      };
    };
  };
}>;

export type VendorBookingRecord = Prisma.BookingGetPayload<{
  include: {
    space: {
      select: {
        id: true;
        slug: true;
        name: true;
        primaryImage: true;
        venue: { select: { name: true; city: true; address: true } };
      };
    };
    user: { select: { id: true; name: true; email: true; phoneNumber: true } };
    slots: true;
    additionalItems: true;
    payment: {
      select: { status: true; paymentType: true; paidAt: true };
    };
  };
}>;

export type VendorBookingWithCodeRecord = Prisma.BookingGetPayload<{
  include: {
    space: {
      select: {
        name: true;
        venue: {
          select: { name: true; city: true; address: true; vendorId: true };
        };
      };
    };
    user: { select: { name: true; email: true } };
    slots: true;
    payment: { select: { paidAt: true } };
  };
}>;

export type CreatedVendorSpace = Prisma.SpaceGetPayload<{
  include: {
    images: true;
    facilities: true;
    additionalItems: true;
  };
}>;

export type UpdatedVendorSpace = CreatedVendorSpace;

export interface ConfirmedBookingSlotTime {
  startTime: string;
  endTime: string;
}

export interface VendorBookingItemDto {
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
  slots: Array<{ id: string; startTime: string; endTime: string }>;
  customer: {
    id: string;
    name: string;
    email: string;
    phoneNumber: string | null;
  };
  paymentStatus: PaymentStatus | null;
  paymentType: string | null;
  paidAt: string | null;
  createdAt: string;
}
