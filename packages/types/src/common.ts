export type UserRole = "USER" | "VENDOR" | "ADMIN";

export type SpaceCategory =
  | "MEETING_ROOM"
  | "COWORKING_SPACE"
  | "MUSIC_STUDIO";

export type SpaceStatus = "PENDING_REVIEW" | "APPROVED" | "REJECTED";

export type AddOnPricingUnit = "PER_HOUR" | "PER_BOOKING";

export type BookingStatus =
  | "LOCKED"
  | "PENDING_PAYMENT"
  | "CONFIRMED"
  | "COMPLETED"
  | "CANCELLED"
  | "EXPIRED";

export type PaymentStatus = "PENDING" | "PAID" | "FAILED" | "EXPIRED";

export type ChatChannel = "WEB" | "WHATSAPP";

export type ChatMessageRole = "USER" | "ASSISTANT" | "TOOL";
