import {
  AddOnPricingUnit,
  BookingStatus,
  PaymentStatus,
} from "../../packages/database/src";
import { afterEach, describe, expect, it, spyOn } from "bun:test";
import { dbTransaction } from "../../apps/backend/src/lib/dbTransaction";
import * as redisLib from "../../apps/backend/src/lib/redis";
import { bookingRepository } from "../../apps/backend/src/repository/booking.repository";
import { bookingService } from "../../apps/backend/src/service/booking.service";
import { paymentService } from "../../apps/backend/src/service/payment.service";
import * as bookingExpiry from "../../apps/backend/src/utils/bookingExpiry";

describe("bookingService — slot lock, pricing & reviews", () => {
  const spies: Array<{ mockRestore: () => void }> = [];

  afterEach(() => {
    while (spies.length > 0) {
      spies.pop()?.mockRestore();
    }
  });

  const user = {
    id: "user_1",
    name: "Budi",
    email: "budi@example.com",
    phoneNumber: "08123456789",
  };

  function mockTransactionAndExpiry() {
    spies.push(
      spyOn(dbTransaction, "run").mockImplementation(
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        async (fn: any) => fn({} as never),
      ),
    );
    spies.push(
      spyOn(bookingExpiry, "expireStaleLockedBookings").mockResolvedValue(
        0 as never,
      ),
    );
  }

  it("calculates baseTotal, PER_HOUR & PER_BOOKING addOns, and grandTotal", async () => {
    mockTransactionAndExpiry();

    spies.push(
      spyOn(bookingRepository, "findApprovedSpaceForBooking").mockResolvedValue({
        id: "space_1",
        name: "Studio Harmoni",
        openTime: "09:00",
        closeTime: "18:00",
        pricePerHour: 100_000,
        additionalItems: [
          {
            id: "addon_hr",
            name: "Extra Mic",
            price: 25_000,
            pricingUnit: AddOnPricingUnit.PER_HOUR,
            maxQty: 3,
          },
          {
            id: "addon_bk",
            name: "Recording Mix",
            price: 50_000,
            pricingUnit: AddOnPricingUnit.PER_BOOKING,
            maxQty: 1,
          },
        ],
      } as never),
    );

    spies.push(
      spyOn(bookingRepository, "findConflictingSlots").mockResolvedValue({
        bookingSlots: [],
        maintenanceSlots: [],
      }),
    );

    const createBookingSpy = spyOn(
      bookingRepository,
      "createBooking",
    ).mockImplementation(async (data) => ({
      id: "booking_1",
      bookingCode: data.bookingCode,
      userId: data.userId,
      spaceId: data.spaceId,
      bookingDate: data.bookingDate,
      baseTotal: data.baseTotal,
      addOnTotal: data.addOnTotal,
      grandTotal: data.grandTotal,
      status: BookingStatus.LOCKED,
      lockedUntil: data.lockedUntil,
      notes: data.notes ?? null,
      createdAt: new Date("2026-12-15T10:00:00.000Z"),
      slots: data.slots,
      additionalItems: data.additionalItems,
      space: {
        id: "space_1",
        slug: "studio-harmoni",
        name: "Studio Harmoni",
        primaryImage: "https://example.com/img.jpg",
        venue: { name: "Aurora Hub", city: "Denpasar", address: "Jl. Raya" },
      },
      review: null,
    }) as never);
    spies.push(createBookingSpy);

    spies.push(
      spyOn(paymentService, "createMidtransTransaction").mockResolvedValue({
        status: PaymentStatus.PENDING,
        paymentUrl: "https://snap.test/pay",
        snapToken: "snap_token_1",
        paidAt: null,
      } as never),
    );

    const result = await bookingService.createBooking(user, {
      spaceId: "space_1",
      bookingDate: "2026-12-20",
      slots: [
        { startTime: "09:00", endTime: "10:00" },
        { startTime: "10:00", endTime: "11:00" },
      ],
      additionalItems: [
        { additionalItemId: "addon_hr", quantity: 2 }, // 25k * 2 * 2h = 100k
        { additionalItemId: "addon_bk", quantity: 1 }, // 50k * 1 = 50k
      ],
    });

    // 2h * 100k = 200k; addOn = 150k; grandTotal = 350k
    expect(result.baseTotal).toBe(200_000);
    expect(result.addOnTotal).toBe(150_000);
    expect(result.grandTotal).toBe(350_000);
    expect(createBookingSpy).toHaveBeenCalledTimes(1);
  });

  it("throws 409 SLOT_UNAVAILABLE when requested slot overlaps existing booking", async () => {
    mockTransactionAndExpiry();

    spies.push(
      spyOn(bookingRepository, "findApprovedSpaceForBooking").mockResolvedValue({
        id: "space_1",
        name: "Studio Harmoni",
        openTime: "09:00",
        closeTime: "18:00",
        pricePerHour: 100_000,
        additionalItems: [],
      } as never),
    );

    spies.push(
      spyOn(bookingRepository, "findConflictingSlots").mockResolvedValue({
        bookingSlots: [{ startTime: "09:00", endTime: "10:00" }],
        maintenanceSlots: [],
      }),
    );

    await expect(
      bookingService.createBooking(user, {
        spaceId: "space_1",
        bookingDate: "2026-12-20",
        slots: [{ startTime: "09:00", endTime: "10:00" }],
      }),
    ).rejects.toMatchObject({
      status: 409,
      code: "SLOT_UNAVAILABLE",
    });
  });

  it("enforces review guards and invalidates public space cache on createReview", async () => {
    spies.push(
      spyOn(bookingRepository, "findBookingById")
        .mockResolvedValueOnce({
          id: "b1",
          userId: "other_user",
          status: BookingStatus.CONFIRMED,
        } as never)
        .mockResolvedValueOnce({
          id: "b1",
          userId: "user_1",
          status: BookingStatus.PENDING_PAYMENT,
        } as never)
        .mockResolvedValueOnce({
          id: "b1",
          userId: "user_1",
          spaceId: "space_1",
          status: BookingStatus.CONFIRMED,
          review: null,
          space: { slug: "studio-harmoni" },
        } as never),
    );

    await expect(
      bookingService.createReview("user_1", { bookingId: "b1", rating: 5 }),
    ).rejects.toMatchObject({ status: 403, code: "FORBIDDEN" });

    await expect(
      bookingService.createReview("user_1", { bookingId: "b1", rating: 5 }),
    ).rejects.toMatchObject({ status: 400, code: "BOOKING_NOT_ELIGIBLE" });

    spies.push(
      spyOn(
        bookingRepository,
        "createReviewAndRecalculateSpace",
      ).mockResolvedValue({
        id: "rev_1",
        spaceId: "space_1",
        bookingId: "b1",
        userId: "user_1",
        rating: 5,
        comment: "Mantap!",
        createdAt: new Date("2026-12-15T12:00:00.000Z"),
      } as never),
    );

    const invalidateSpy = spyOn(
      redisLib,
      "invalidatePublicSpacesCache",
    ).mockResolvedValue(undefined);
    spies.push(invalidateSpy);

    const created = await bookingService.createReview("user_1", {
      bookingId: "b1",
      rating: 5,
      comment: "Mantap!",
    });

    expect(created.id).toBe("rev_1");
    expect(invalidateSpy).toHaveBeenCalledWith("studio-harmoni");
  });
});
