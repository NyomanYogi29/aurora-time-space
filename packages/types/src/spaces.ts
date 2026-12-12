import type {
  AddOnPricingUnit,
  SpaceCategory,
  SpaceStatus,
} from "./common";

export type SpaceSortOption =
  | "popular"
  | "rating"
  | "price_asc"
  | "price_desc"
  | "newest";

export interface SpaceListQuery {
  search?: string;
  category?: SpaceCategory;
  city?: string;
  minCapacity?: number;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  facility?: string;
  sort?: SpaceSortOption;
  page?: number;
  per_page?: number;
}

export interface SpaceVenueSummaryDto {
  id: string;
  name: string;
  city: string;
  address: string;
  isVerified: boolean;
}

export interface SpaceImageDto {
  id: string;
  url: string;
  sortOrder: number;
}

export interface SpaceFacilityDto {
  id: string;
  name: string;
  icon: string | null;
  notes: string | null;
}

export interface SpaceAdditionalItemDto {
  id: string;
  name: string;
  description: string | null;
  price: number;
  pricingUnit: AddOnPricingUnit;
  maxQty: number;
  isActive: boolean;
}

export interface SpaceReviewDto {
  id: string;
  rating: number;
  comment: string | null;
  createdAt: string;
  author: {
    id: string;
    name: string;
    image: string | null;
  };
}

export interface SpaceSummaryDto {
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
  venue: SpaceVenueSummaryDto;
}

export interface SpaceDetailDto extends SpaceSummaryDto {
  images: SpaceImageDto[];
  facilities: SpaceFacilityDto[];
  additionalItems: SpaceAdditionalItemDto[];
  reviews: SpaceReviewDto[];
}

export type SlotStatus = "AVAILABLE" | "LOCKED" | "BOOKED" | "MAINTENANCE";

export interface SpaceSlotDto {
  startTime: string;
  endTime: string;
  status: SlotStatus;
}

export interface SpaceAvailabilityDto {
  spaceId: string;
  slug: string;
  date: string;
  openTime: string;
  closeTime: string;
  slots: SpaceSlotDto[];
}
