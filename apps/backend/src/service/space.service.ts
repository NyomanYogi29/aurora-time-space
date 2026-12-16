import { BookingStatus } from "@aurora/database";
import type {
  SlotStatus,
  SpaceAvailabilityDto,
  SpaceDetailDto,
  SpaceListQuery,
  SpaceSummaryDto,
} from "@aurora/types";
import { ApiError } from "../lib/errors";
import { cache, DEFAULT_CACHE_TTL_SECONDS } from "../lib/redis";
import type { ISpaceRepository } from "../repository/ISpaceRepository";
import { spaceRepository } from "../repository/space.repository";
import type { SpaceListResult, SpaceSlugSummary } from "../types";
import { expireStaleLockedBookings } from "../utils/bookingExpiry";
import { parseDateOnlyUtc } from "../utils/date";
import { buildPagination } from "../utils/pagination";
import {
  generateOperationalSlots,
  parseTimeToMinutes,
  slotsOverlap,
} from "../utils/timeSlots";
import type { ISpaceService } from "./ISpaceService";

function buildSpaceListCacheKey(query: SpaceListQuery): string {
  const normalized = Object.entries(query)
    .filter(([, value]) => value !== undefined && value !== "")
    .sort(([a], [b]) => a.localeCompare(b));
  return cache.key("spaces", "list", JSON.stringify(normalized));
}

export type SpaceCacheClient = Pick<typeof cache, "remember" | "key">;

/**
 * Service handling public space listing, details, and slot availability.
 */
export class SpaceService implements ISpaceService {
  constructor(
    private readonly spaceRepo: ISpaceRepository = spaceRepository,
    private readonly cacheClient: SpaceCacheClient = cache,
    private readonly expireStaleBookings: (
      spaceId?: string,
    ) => Promise<number> = expireStaleLockedBookings,
  ) {}

  async listSpaces(query: SpaceListQuery): Promise<SpaceListResult> {
    return this.cacheClient.remember(
      buildSpaceListCacheKey(query),
      DEFAULT_CACHE_TTL_SECONDS,
      async () => {
        const { items, total, page, perPage } =
          await this.spaceRepo.findApprovedSpaces(query);

        const mapped: SpaceSummaryDto[] = items.map((space) => ({
          id: space.id,
          slug: space.slug,
          name: space.name,
          description: space.description,
          category: space.category,
          pricePerHour: space.pricePerHour,
          capacity: space.capacity,
          primaryImage: space.primaryImage,
          openTime: space.openTime,
          closeTime: space.closeTime,
          status: space.status,
          avgRating: space.avgRating,
          reviewCount: space.reviewCount,
          venue: space.venue,
        }));

        return {
          items: mapped,
          pagination: buildPagination(total, page, perPage),
        };
      },
    );
  }

  async listApprovedSlugs(): Promise<SpaceSlugSummary[]> {
    return this.cacheClient.remember(
      "spaces:slugs",
      DEFAULT_CACHE_TTL_SECONDS,
      async () => {
        const slugs = await this.spaceRepo.findApprovedSlugs();
        return slugs.map((item) => ({
          slug: item.slug,
          updatedAt: item.updatedAt.toISOString(),
        }));
      },
    );
  }

  async getSpaceDetailBySlug(slug: string): Promise<SpaceDetailDto> {
    return this.cacheClient.remember(
      this.cacheClient.key("spaces", "detail", slug),
      DEFAULT_CACHE_TTL_SECONDS,
      async () => {
        const space = await this.spaceRepo.findApprovedSpaceBySlug(slug);
        if (!space) {
          throw new ApiError(404, "Space not found", "SPACE_NOT_FOUND");
        }

        return {
          id: space.id,
          slug: space.slug,
          name: space.name,
          description: space.description,
          category: space.category,
          pricePerHour: space.pricePerHour,
          capacity: space.capacity,
          primaryImage: space.primaryImage,
          openTime: space.openTime,
          closeTime: space.closeTime,
          status: space.status,
          avgRating: space.avgRating,
          reviewCount: space.reviewCount,
          venue: space.venue,
          images: space.images,
          facilities: space.facilities,
          additionalItems: space.additionalItems,
          reviews: space.reviews.map((review) => ({
            id: review.id,
            rating: review.rating,
            comment: review.comment,
            createdAt: review.createdAt.toISOString(),
            author: review.user,
          })),
        };
      },
    );
  }

  async getSpaceAvailability(
    slug: string,
    dateStr: string,
  ): Promise<SpaceAvailabilityDto> {
    const targetDate = parseDateOnlyUtc(dateStr);

    const space = await this.spaceRepo.findApprovedSpaceIdentityBySlug(slug);
    if (!space) {
      throw new ApiError(404, "Space not found", "SPACE_NOT_FOUND");
    }

    await this.expireStaleBookings(space.id);

    const operationalSlots = generateOperationalSlots(
      space.openTime,
      space.closeTime,
    );
    const { bookingSlots, maintenanceSlots } =
      await this.spaceRepo.findAvailabilitySlots(space.id, targetDate);

    const toRange = (startTime: string, endTime: string) => ({
      start: parseTimeToMinutes(startTime) ?? 0,
      end: parseTimeToMinutes(endTime) ?? 0,
    });

    const maintenanceRanges = maintenanceSlots.map((slot) =>
      toRange(slot.startTime, slot.endTime),
    );

    const bookingRanges = bookingSlots.map((slot) => ({
      ...toRange(slot.startTime, slot.endTime),
      isBooked:
        slot.booking.status === BookingStatus.CONFIRMED ||
        slot.booking.status === BookingStatus.COMPLETED,
    }));

    const slots = operationalSlots.map((slot) => {
      const { start, end } = toRange(slot.startTime, slot.endTime);
      let status: SlotStatus = "AVAILABLE";

      if (
        maintenanceRanges.some((m) => slotsOverlap(start, end, m.start, m.end))
      ) {
        status = "MAINTENANCE";
      } else {
        const overlappingBookings = bookingRanges.filter((b) =>
          slotsOverlap(start, end, b.start, b.end),
        );
        if (overlappingBookings.some((b) => b.isBooked)) {
          status = "BOOKED";
        } else if (overlappingBookings.length > 0) {
          status = "LOCKED";
        }
      }

      return {
        startTime: slot.startTime,
        endTime: slot.endTime,
        status,
      };
    });

    return {
      spaceId: space.id,
      slug: space.slug,
      date: dateStr,
      openTime: space.openTime,
      closeTime: space.closeTime,
      slots,
    };
  }
}

export const spaceService: ISpaceService = new SpaceService();
