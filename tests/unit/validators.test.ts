import { describe, expect, it } from "bun:test";
import {
  createBookingSchema,
  createReviewSchema,
  listSpacesQuerySchema,
  midtransWebhookSchema,
} from "../../packages/types/src";

describe("shared Zod validators (@aurora/types)", () => {
  it("validates createBookingSchema", () => {
    const valid = createBookingSchema.safeParse({
      spaceId: "space_123",
      bookingDate: "2026-12-20",
      slots: [{ startTime: "09:00", endTime: "10:00" }],
      additionalItems: [{ additionalItemId: "addon_1", quantity: 2 }],
    });
    expect(valid.success).toBe(true);

    const invalidEmptySlots = createBookingSchema.safeParse({
      spaceId: "space_123",
      bookingDate: "2026-12-20",
      slots: [],
    });
    expect(invalidEmptySlots.success).toBe(false);

    const invalidDate = createBookingSchema.safeParse({
      spaceId: "space_123",
      bookingDate: "20/12/2026",
      slots: [{ startTime: "09:00", endTime: "10:00" }],
    });
    expect(invalidDate.success).toBe(false);
  });

  it("validates createReviewSchema rating bounds", () => {
    expect(
      createReviewSchema.safeParse({
        bookingId: "booking_1",
        rating: 5,
        comment: "Great studio!",
      }).success,
    ).toBe(true);

    expect(
      createReviewSchema.safeParse({
        bookingId: "booking_1",
        rating: 0,
      }).success,
    ).toBe(false);

    expect(
      createReviewSchema.safeParse({
        bookingId: "booking_1",
        rating: 6,
      }).success,
    ).toBe(false);
  });

  it("validates listSpacesQuerySchema coercions and bounds", () => {
    const parsed = listSpacesQuerySchema.safeParse({
      category: "MUSIC_STUDIO",
      minCapacity: "4",
      page: "2",
      per_page: "12",
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.minCapacity).toBe(4);
      expect(parsed.data.page).toBe(2);
    }

    expect(
      listSpacesQuerySchema.safeParse({ per_page: "100" }).success,
    ).toBe(false);
  });

  it("validates midtransWebhookSchema", () => {
    expect(
      midtransWebhookSchema.safeParse({
        order_id: "ATS-12345",
        status_code: "200",
        gross_amount: "150000.00",
        transaction_status: "settlement",
        signature_key: "abc123",
      }).success,
    ).toBe(true);

    expect(
      midtransWebhookSchema.safeParse({
        order_id: "ATS-12345",
      }).success,
    ).toBe(false);
  });
});
