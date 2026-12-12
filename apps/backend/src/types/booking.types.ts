import type { AddOnPricingUnit } from "@aurora/database";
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
