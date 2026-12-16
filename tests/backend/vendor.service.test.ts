import { describe, expect, it } from "bun:test";
import { BookingStatus, Role, SpaceCategory } from "../../packages/database/src";
import { ApiError } from "../../apps/backend/src/lib/errors";
import type { IVendorRepository } from "../../apps/backend/src/repository/IVendorRepository";
import {
  VendorService,
  type VendorCacheClient,
} from "../../apps/backend/src/service/vendor.service";

function createFakeVendorRepo(
  overrides: Partial<IVendorRepository> = {},
): IVendorRepository {
  return {
    getDashboardAggregates: async () => ({
      totalVenues: 0,
      totalSpaces: 0,
      approvedSpaces: 0,
      pendingSpaces: 0,
      activeBookings: 0,
      confirmedRevenue: 0,
      avgRating: 0,
    }),
    findVenuesByVendor: async () => [],
    findVenueById: async () => null,
    createVenue: async () => {
      throw new Error("Not implemented");
    },
    updateVenue: async () => {
      throw new Error("Not implemented");
    },
    deleteVenue: async () => {
      throw new Error("Not implemented");
    },
    findSpacesByVendor: async () => [],
    findSpaceByIdWithVendor: async () => null,
    findSpaceBySlug: async () => null,
    createSpace: async () => {
      throw new Error("Not implemented");
    },
    updateSpace: async () => {
      throw new Error("Not implemented");
    },
    deleteSpace: async () => {
      throw new Error("Not implemented");
    },
    createAddOn: async () => {
      throw new Error("Not implemented");
    },
    findAddOnByIdWithVendor: async () => null,
    updateAddOn: async () => {
      throw new Error("Not implemented");
    },
    deleteAddOn: async () => {
      throw new Error("Not implemented");
    },
    findMaintenanceSlotsByVendor: async () => [],
    findConfirmedBookingSlotsForDate: async () => [],
    createMaintenanceSlot: async () => {
      throw new Error("Not implemented");
    },
    findMaintenanceSlotByIdWithVendor: async () => null,
    deleteMaintenanceSlot: async () => {
      throw new Error("Not implemented");
    },
    findVendorBookings: async () => [],
    findBookingByCodeWithVendor: async () => null,
    markBookingCompleted: async () => ({ status: BookingStatus.COMPLETED }),
    ...overrides,
  };
}

const passThroughCache: VendorCacheClient = {
  key: (...parts) => parts.join(":"),
  remember: async (_key, _ttl, fetcher) => fetcher(),
};

const noopInvalidate = async () => {};

describe("VendorService", () => {
  it("rejects createSpace when total images exceed 3", async () => {
    const repo = createFakeVendorRepo({
      findVenueById: async () => ({
        id: "venue-1",
        vendorId: "vendor-1",
        name: "Aurora Hub",
        address: "Jl. Sudirman",
        city: "Jakarta",
        description: null,
        isVerified: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      }),
    });

    const service = new VendorService(
      repo,
      passThroughCache,
      noopInvalidate,
      noopInvalidate,
    );

    await expect(
      service.createSpace(
        { id: "vendor-1", role: Role.VENDOR },
        {
          venueId: "venue-1",
          name: "Room A",
          description: "Nice room",
          category: SpaceCategory.MEETING_ROOM,
          pricePerHour: 100000,
          capacity: 6,
          primaryImage: "https://example.com/1.jpg",
          images: [
            "https://example.com/2.jpg",
            "https://example.com/3.jpg",
            "https://example.com/4.jpg",
          ],
        },
      ),
    ).rejects.toThrow(ApiError);
  });

  it("verifies CONFIRMED ticket and marks booking COMPLETED", async () => {
    let completedBookingId: string | undefined;

    const repo = createFakeVendorRepo({
      findBookingByCodeWithVendor: async () => ({
        id: "booking-1",
        bookingCode: "AUR-1234",
        userId: "user-1",
        spaceId: "space-1",
        bookingDate: new Date("2026-12-20T00:00:00.000Z"),
        baseTotal: 100000,
        addOnTotal: 0,
        grandTotal: 100000,
        status: BookingStatus.CONFIRMED,
        lockedUntil: null,
        notes: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        space: {
          name: "Room A",
          venue: {
            name: "Aurora Hub",
            city: "Jakarta",
            address: "Jl. Sudirman",
            vendorId: "vendor-1",
          },
        },
        user: { name: "Yogi", email: "yogi@example.com" },
        slots: [{ id: "slot-1", bookingId: "booking-1", spaceId: "space-1", bookingDate: new Date(), startTime: "09:00", endTime: "10:00" }],
        payment: { paidAt: new Date("2026-12-19T10:00:00.000Z") },
      }),
      markBookingCompleted: async (id) => {
        completedBookingId = id;
        return { status: BookingStatus.COMPLETED };
      },
    });

    const service = new VendorService(
      repo,
      passThroughCache,
      noopInvalidate,
      noopInvalidate,
    );

    const ticket = await service.verifyTicket("aur-1234", {
      id: "vendor-1",
      role: Role.VENDOR,
    });

    expect(completedBookingId).toBe("booking-1");
    expect(ticket.status).toBe(BookingStatus.COMPLETED);
    expect(ticket.bookingCode).toBe("AUR-1234");
  });
});
