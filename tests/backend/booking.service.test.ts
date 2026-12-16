import { describe, expect, it } from "bun:test";
import { BookingStatus } from "../../packages/database/src";
import { ApiError } from "../../apps/backend/src/lib/errors";
import type { IBookingRepository } from "../../apps/backend/src/repository/IBookingRepository";
import { BookingService } from "../../apps/backend/src/service/booking.service";
import type { BookingDetailRecord } from "../../apps/backend/src/types";

function makeBookingRecord(
  overrides: Partial<BookingDetailRecord> = {},
): BookingDetailRecord {
  return {
    id: "booking-1",
    bookingCode: "AUR-0001",
    userId: "user-1",
    spaceId: "space-1",
    bookingDate: new Date("2026-12-20T00:00:00.000Z"),
    baseTotal: 100000,
    addOnTotal: 0,
    grandTotal: 100000,
    status: BookingStatus.PENDING_PAYMENT,
    lockedUntil: new Date("2026-12-20T01:00:00.000Z"),
    notes: null,
    createdAt: new Date("2026-12-16T00:00:00.000Z"),
    updatedAt: new Date("2026-12-16T00:00:00.000Z"),
    space: {
      id: "space-1",
      slug: "aurora-room",
      name: "Aurora Room",
      primaryImage: "https://example.com/img.jpg",
      venue: {
        name: "Aurora Hub",
        city: "Jakarta",
        address: "Jl. Sudirman",
      },
    },
    user: { name: "Yogi", email: "yogi@example.com" },
    slots: [{ id: "slot-1", startTime: "09:00", endTime: "10:00" }],
    additionalItems: [],
    payment: null,
    review: null,
    ...overrides,
  };
}

function createFakeBookingRepo(
  overrides: Partial<IBookingRepository> = {},
): IBookingRepository {
  return {
    findApprovedSpaceForBooking: async () => null,
    findConflictingSlots: async () => ({
      bookingSlots: [],
      maintenanceSlots: [],
    }),
    createBooking: async () => makeBookingRecord(),
    findUserBookings: async () => [],
    findBookingById: async () => null,
    cancelBooking: async () =>
      makeBookingRecord({ status: BookingStatus.CANCELLED }),
    createReviewAndRecalculateSpace: async () => {
      throw new Error("Not implemented");
    },
    ...overrides,
  };
}

describe("BookingService (DI)", () => {
  it("throws 403 ApiError when accessing another user's booking", async () => {
    const repo = createFakeBookingRepo({
      findBookingById: async () => makeBookingRecord({ userId: "other-user" }),
    });

    const service = new BookingService(
      repo,
      undefined,
      async () => 0,
    );

    await expect(
      service.getMyBookingDetail("booking-1", "user-1"),
    ).rejects.toThrow(ApiError);
  });

  it("cancels PENDING_PAYMENT booking owned by user", async () => {
    let cancelledId: string | undefined;

    const repo = createFakeBookingRepo({
      findBookingById: async () =>
        makeBookingRecord({ status: BookingStatus.PENDING_PAYMENT }),
      cancelBooking: async (id) => {
        cancelledId = id;
        return makeBookingRecord({ status: BookingStatus.CANCELLED });
      },
    });

    const service = new BookingService(
      repo,
      undefined,
      async () => 0,
    );

    const result = await service.cancelMyBooking("booking-1", "user-1");

    expect(cancelledId).toBe("booking-1");
    expect(result.status).toBe(BookingStatus.CANCELLED);
  });

  it("rejects cancellation when booking is already CONFIRMED", async () => {
    const repo = createFakeBookingRepo({
      findBookingById: async () =>
        makeBookingRecord({ status: BookingStatus.CONFIRMED }),
    });

    const service = new BookingService(
      repo,
      undefined,
      async () => 0,
    );

    await expect(
      service.cancelMyBooking("booking-1", "user-1"),
    ).rejects.toThrow(ApiError);
  });
});
