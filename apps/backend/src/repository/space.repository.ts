import {
  BookingStatus,
  SpaceCategory,
  SpaceStatus,
  type Prisma,
} from "@aurora/database";
import type { SpaceListQuery, SpaceSortOption } from "@aurora/types";
import type {
  ApprovedSpaceDetailRecord,
  ApprovedSpaceIdentity,
  ApprovedSpaceSlugRecord,
  ApprovedSpacesResult,
  SpaceAvailabilitySlotsResult,
} from "../types";
import { BaseRepository } from "./base.repository";
import type { ISpaceRepository } from "./ISpaceRepository";

function buildOrderBy(
  sort?: SpaceSortOption,
): Prisma.SpaceOrderByWithRelationInput[] {
  switch (sort) {
    case "rating":
      return [{ avgRating: "desc" }, { reviewCount: "desc" }];
    case "price_asc":
      return [{ pricePerHour: "asc" }];
    case "price_desc":
      return [{ pricePerHour: "desc" }];
    case "newest":
      return [{ createdAt: "desc" }];
    case "popular":
    default:
      return [{ reviewCount: "desc" }, { avgRating: "desc" }];
  }
}

/**
 * Prisma-backed repository for querying approved spaces and slot availability.
 */
export class SpaceRepository
  extends BaseRepository
  implements ISpaceRepository
{
  async findApprovedSpaces(
    query: SpaceListQuery,
  ): Promise<ApprovedSpacesResult> {
    const page = Math.max(1, query.page ?? 1);
    const perPage = Math.min(50, Math.max(1, query.per_page ?? 12));
    const skip = (page - 1) * perPage;

    const where: Prisma.SpaceWhereInput = {
      status: SpaceStatus.APPROVED,
    };

    if (query.search?.trim()) {
      const term = query.search.trim();
      where.OR = [
        { name: { contains: term, mode: "insensitive" } },
        { description: { contains: term, mode: "insensitive" } },
        { venue: { name: { contains: term, mode: "insensitive" } } },
        { venue: { city: { contains: term, mode: "insensitive" } } },
      ];
    }

    if (query.category) {
      where.category = query.category as SpaceCategory;
    }

    if (query.city?.trim()) {
      where.venue = {
        city: { contains: query.city.trim(), mode: "insensitive" },
      };
    }

    if (query.minCapacity !== undefined) {
      where.capacity = { gte: query.minCapacity };
    }

    if (query.minPrice !== undefined || query.maxPrice !== undefined) {
      where.pricePerHour = {
        ...(query.minPrice !== undefined ? { gte: query.minPrice } : {}),
        ...(query.maxPrice !== undefined ? { lte: query.maxPrice } : {}),
      };
    }

    if (query.minRating !== undefined) {
      where.avgRating = { gte: query.minRating };
    }

    if (query.facility?.trim()) {
      where.facilities = {
        some: {
          name: { contains: query.facility.trim(), mode: "insensitive" },
        },
      };
    }

    const [items, total] = await Promise.all([
      this.db.space.findMany({
        where,
        orderBy: buildOrderBy(query.sort),
        skip,
        take: perPage,
        include: {
          venue: {
            select: {
              id: true,
              name: true,
              city: true,
              address: true,
              isVerified: true,
            },
          },
        },
      }),
      this.db.space.count({ where }),
    ]);

    return { items, total, page, perPage };
  }

  async findApprovedSlugs(): Promise<ApprovedSpaceSlugRecord[]> {
    return this.db.space.findMany({
      where: { status: SpaceStatus.APPROVED },
      select: { slug: true, updatedAt: true },
      orderBy: { updatedAt: "desc" },
    });
  }

  async findApprovedSpaceBySlug(
    slug: string,
  ): Promise<ApprovedSpaceDetailRecord | null> {
    return this.db.space.findFirst({
      where: {
        slug,
        status: SpaceStatus.APPROVED,
      },
      include: {
        venue: {
          select: {
            id: true,
            name: true,
            city: true,
            address: true,
            isVerified: true,
          },
        },
        images: {
          orderBy: { sortOrder: "asc" },
          select: { id: true, url: true, sortOrder: true },
        },
        facilities: {
          select: { id: true, name: true, icon: true, notes: true },
        },
        additionalItems: {
          where: { isActive: true },
          orderBy: { createdAt: "asc" },
          select: {
            id: true,
            name: true,
            description: true,
            price: true,
            pricingUnit: true,
            maxQty: true,
            isActive: true,
          },
        },
        reviews: {
          orderBy: { createdAt: "desc" },
          take: 20,
          select: {
            id: true,
            rating: true,
            comment: true,
            createdAt: true,
            user: {
              select: {
                id: true,
                name: true,
                image: true,
              },
            },
          },
        },
      },
    });
  }

  async findApprovedSpaceIdentityBySlug(
    slug: string,
  ): Promise<ApprovedSpaceIdentity | null> {
    return this.db.space.findFirst({
      where: {
        slug,
        status: SpaceStatus.APPROVED,
      },
      select: {
        id: true,
        slug: true,
        openTime: true,
        closeTime: true,
      },
    });
  }

  async findAvailabilitySlots(
    spaceId: string,
    date: Date,
  ): Promise<SpaceAvailabilitySlotsResult> {
    const now = new Date();

    const [bookingSlots, maintenanceSlots] = await Promise.all([
      this.db.bookingSlot.findMany({
        where: {
          spaceId,
          bookingDate: date,
          booking: {
            OR: [
              {
                status: {
                  in: [BookingStatus.CONFIRMED, BookingStatus.COMPLETED],
                },
              },
              {
                status: {
                  in: [BookingStatus.LOCKED, BookingStatus.PENDING_PAYMENT],
                },
                lockedUntil: { gt: now },
              },
            ],
          },
        },
        select: {
          startTime: true,
          endTime: true,
          booking: {
            select: { status: true },
          },
        },
      }),
      this.db.maintenanceSlot.findMany({
        where: {
          spaceId,
          date,
        },
        select: {
          startTime: true,
          endTime: true,
        },
      }),
    ]);

    return { bookingSlots, maintenanceSlots };
  }
}

export const spaceRepository: ISpaceRepository = new SpaceRepository();
