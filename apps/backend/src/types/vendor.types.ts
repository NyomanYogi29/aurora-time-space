import type { AddOnPricingUnit, SpaceCategory } from "@aurora/database";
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
