import { BookingStatus } from "@aurora/database";
import type {
  Pagination,
  SlotStatus,
  SpaceAvailabilityDto,
  SpaceDetailDto,
  SpaceListQuery,
  SpaceSummaryDto,
} from "@aurora/types";
import { ApiError } from "../lib/errors";
import { cache, DEFAULT_CACHE_TTL_SECONDS } from "../lib/redis";
import { spaceRepository } from "../repository/space.repository";
import { expireStaleLockedBookings } from "../utils/bookingExpiry";
import { parseDateOnlyUtc } from "../utils/date";
import {
  generateOperationalSlots,
  parseTimeToMinutes,
} from "../utils/timeSlots";

function buildSpaceListCacheKey(query: SpaceListQuery): string {
  const normalized = Object.entries(query)
    .filter(([, value]) => value !== undefined && value !== "")
    .sort(([a], [b]) => a.localeCompare(b));
  return cache.key("spaces", "list", JSON.stringify(normalized));
}

export const spaceService = {
  async listSpaces(query: SpaceListQuery): Promise<{
    items: SpaceSummaryDto[];
    pagination: Pagination;
  }> {
    return cache.remember(
      buildSpaceListCacheKey(query),
      DEFAULT_CACHE_TTL_SECONDS,
      async () => {
        const { items, total, page, perPage } =
          await spaceRepository.findApprovedSpaces(query);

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

        const totalPages = Math.max(1, Math.ceil(total / perPage));

        return {
          items: mapped,
          pagination: {
            total,
            per_page: perPage,
            current_page: page,
            total_pages: totalPages,
          },
        };
      },
    );
  },

  async listApprovedSlugs(): Promise<
    Array<{ slug: string; updatedAt: string }>
  > {
    return cache.remember("spaces:slugs", DEFAULT_CACHE_TTL_SECONDS, async () => {
      const slugs = await spaceRepository.findApprovedSlugs();
      return slugs.map((item) => ({
        slug: item.slug,
        updatedAt: item.updatedAt.toISOString(),
      }));
    });
  },

  async getSpaceDetailBySlug(slug: string): Promise<SpaceDetailDto> {
    return cache.remember(
      cache.key("spaces", "detail", slug),
      DEFAULT_CACHE_TTL_SECONDS,
      async () => {
        const space = await spaceRepository.findApprovedSpaceBySlug(slug);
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
  },

  async getSpaceAvailability(
    slug: string,
    dateStr: string,
  ): Promise<SpaceAvailabilityDto> {
    const targetDate = parseDateOnlyUtc(dateStr);

    const space = await spaceRepository.findApprovedSpaceIdentityBySlug(slug);
    if (!space) {
      throw new ApiError(404, "Space not found", "SPACE_NOT_FOUND");
    }

    await expireStaleLockedBookings(space.id);

    const operationalSlots = generateOperationalSlots(
      space.openTime,
      space.closeTime,
    );
    const { bookingSlots, maintenanceSlots } =
      await spaceRepository.findAvailabilitySlots(space.id, targetDate);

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

    const overlaps = (
      aStart: number,
      aEnd: number,
      bStart: number,
      bEnd: number,
    ) => aStart < bEnd && aEnd > bStart;

    const slots = operationalSlots.map((slot) => {
      const { start, end } = toRange(slot.startTime, slot.endTime);
      let status: SlotStatus = "AVAILABLE";

      if (maintenanceRanges.some((m) => overlaps(start, end, m.start, m.end))) {
        status = "MAINTENANCE";
      } else {
        const overlappingBookings = bookingRanges.filter((b) =>
          overlaps(start, end, b.start, b.end),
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
  },
};
