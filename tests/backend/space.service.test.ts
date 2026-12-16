import { describe, expect, it } from "bun:test";
import {
  BookingStatus,
  SpaceCategory,
  SpaceStatus,
} from "../../packages/database/src";
import { ApiError } from "../../apps/backend/src/lib/errors";
import type { ISpaceRepository } from "../../apps/backend/src/repository/ISpaceRepository";
import {
  SpaceService,
  type SpaceCacheClient,
} from "../../apps/backend/src/service/space.service";
import type {
  ApprovedSpaceDetailRecord,
  ApprovedSpaceIdentity,
  ApprovedSpaceSlugRecord,
  ApprovedSpacesResult,
  SpaceAvailabilitySlotsResult,
} from "../../apps/backend/src/types";

function createFakeRepo(
  overrides: Partial<ISpaceRepository> = {},
): ISpaceRepository {
  return {
    findApprovedSpaces: async (): Promise<ApprovedSpacesResult> => ({
      items: [],
      total: 0,
      page: 1,
      perPage: 12,
    }),
    findApprovedSlugs: async (): Promise<ApprovedSpaceSlugRecord[]> => [],
    findApprovedSpaceBySlug: async (): Promise<ApprovedSpaceDetailRecord | null> =>
      null,
    findApprovedSpaceIdentityBySlug: async (): Promise<ApprovedSpaceIdentity | null> =>
      null,
    findAvailabilitySlots: async (): Promise<SpaceAvailabilitySlotsResult> => ({
      bookingSlots: [],
      maintenanceSlots: [],
    }),
    ...overrides,
  };
}

const passThroughCache: SpaceCacheClient = {
  key: (...parts) => parts.join(":"),
  remember: async (_key, _ttl, fetcher) => fetcher(),
};

describe("SpaceService", () => {
  it("maps space list and calculates total_pages correctly", async () => {
    const repo = createFakeRepo({
      findApprovedSpaces: async () => ({
        items: [
          {
            id: "space-1",
            slug: "aurora-room",
            name: "Aurora Room",
            description: "Cozy meeting room",
            category: SpaceCategory.MEETING_ROOM,
            pricePerHour: 150000,
            capacity: 8,
            primaryImage: "https://example.com/img.jpg",
            openTime: "09:00",
            closeTime: "12:00",
            status: SpaceStatus.APPROVED,
            avgRating: 4.8,
            reviewCount: 12,
            venue: {
              id: "venue-1",
              name: "Aurora Hub",
              city: "Jakarta",
              address: "Jl. Sudirman",
              isVerified: true,
            },
          },
        ],
        total: 25,
        page: 2,
        perPage: 10,
      }),
    });

    const service = new SpaceService(repo, passThroughCache);
    const result = await service.listSpaces({ page: 2, per_page: 10 });

    expect(result.items).toHaveLength(1);
    expect(result.items[0]?.slug).toBe("aurora-room");
    expect(result.pagination).toEqual({
      total: 25,
      per_page: 10,
      current_page: 2,
      total_pages: 3,
    });
  });

  it("throws 404 ApiError when space detail is not found", async () => {
    const service = new SpaceService(createFakeRepo(), passThroughCache);

    await expect(
      service.getSpaceDetailBySlug("missing-slug"),
    ).rejects.toThrow(ApiError);
  });

  it("computes AVAILABLE, MAINTENANCE, BOOKED, and LOCKED slots", async () => {
    let expiredSpaceId: string | undefined;

    const repo = createFakeRepo({
      findApprovedSpaceIdentityBySlug: async () => ({
        id: "space-1",
        slug: "aurora-room",
        openTime: "09:00",
        closeTime: "13:00",
      }),
      findAvailabilitySlots: async () => ({
        maintenanceSlots: [{ startTime: "09:00", endTime: "10:00" }],
        bookingSlots: [
          {
            startTime: "10:00",
            endTime: "11:00",
            booking: { status: BookingStatus.CONFIRMED },
          },
          {
            startTime: "11:00",
            endTime: "12:00",
            booking: { status: BookingStatus.LOCKED },
          },
        ],
      }),
    });

    const service = new SpaceService(repo, passThroughCache, async (spaceId) => {
      expiredSpaceId = spaceId;
      return 0;
    });

    const availability = await service.getSpaceAvailability(
      "aurora-room",
      "2026-12-20",
    );

    expect(expiredSpaceId).toBe("space-1");
    expect(availability.slots).toEqual([
      { startTime: "09:00", endTime: "10:00", status: "MAINTENANCE" },
      { startTime: "10:00", endTime: "11:00", status: "BOOKED" },
      { startTime: "11:00", endTime: "12:00", status: "LOCKED" },
      { startTime: "12:00", endTime: "13:00", status: "AVAILABLE" },
    ]);
  });
});
