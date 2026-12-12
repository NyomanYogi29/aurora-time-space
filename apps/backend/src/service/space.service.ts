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
import { spaceRepository } from "../repository/space.repository";
import { expireStaleLockedBookings } from "../utils/bookingExpiry";
import {
  generateOperationalSlots,
  parseTimeToMinutes,
} from "../utils/timeSlots";

function parseDateOnlyUtc(dateStr: string): Date {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
  if (!match) {
    throw new ApiError(400, "Format tanggal harus YYYY-MM-DD", "INVALID_DATE");
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const parsed = new Date(Date.UTC(year, month - 1, day));

  if (
    parsed.getUTCFullYear() !== year ||
    parsed.getUTCMonth() + 1 !== month ||
    parsed.getUTCDate() !== day
  ) {
    throw new ApiError(400, "Tanggal tidak valid", "INVALID_DATE");
  }

  return parsed;
}

export const spaceService = {
  async listSpaces(query: SpaceListQuery): Promise<{
    items: SpaceSummaryDto[];
    pagination: Pagination;
  }> {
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

  async listApprovedSlugs(): Promise<
    Array<{ slug: string; updatedAt: string }>
  > {
    const slugs = await spaceRepository.findApprovedSlugs();
    return slugs.map((item) => ({
      slug: item.slug,
      updatedAt: item.updatedAt.toISOString(),
    }));
  },

  async getSpaceDetailBySlug(slug: string): Promise<SpaceDetailDto> {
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
