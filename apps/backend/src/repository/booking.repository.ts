import {
  BookingStatus,
  PaymentStatus,
  SpaceStatus,
  type Prisma,
} from "@aurora/database";
import type {
  ApprovedSpaceForBookingRecord,
  BookingDetailRecord,
  ConflictingSlotsResult,
  CreateBookingData,
  CreateReviewData,
  DbClient,
} from "../types";
import { BaseRepository } from "./base.repository";
import type { IBookingRepository } from "./IBookingRepository";

const bookingDetailInclude = {
  space: {
    select: {
      id: true,
      slug: true,
      name: true,
      primaryImage: true,
      venue: {
        select: {
          name: true,
          city: true,
          address: true,
        },
      },
    },
  },
  user: {
    select: {
      name: true,
      email: true,
    },
  },
  slots: {
    orderBy: { startTime: "asc" as const },
    select: {
      id: true,
      startTime: true,
      endTime: true,
    },
  },
  additionalItems: {
    select: {
      id: true,
      additionalItemId: true,
      itemName: true,
      unitPrice: true,
      pricingUnit: true,
      quantity: true,
      subtotal: true,
    },
  },
  payment: {
    select: {
      status: true,
      paymentUrl: true,
      snapToken: true,
      paidAt: true,
    },
  },
  review: {
    select: { id: true },
  },
} satisfies Prisma.BookingInclude;

/**
 * Prisma-backed repository for booking and review operations.
 */
export class BookingRepository
  extends BaseRepository
  implements IBookingRepository
{
  async findApprovedSpaceForBooking(
    spaceId: string,
    db: DbClient = this.db,
  ): Promise<ApprovedSpaceForBookingRecord | null> {
    return db.space.findFirst({
      where: {
        id: spaceId,
        status: SpaceStatus.APPROVED,
      },
      include: {
        venue: {
          select: {
            name: true,
            city: true,
            address: true,
          },
        },
        additionalItems: {
          where: { isActive: true },
        },
      },
    });
  }

  async findConflictingSlots(
    spaceId: string,
    bookingDate: Date,
    db: DbClient = this.db,
  ): Promise<ConflictingSlotsResult> {
    const now = new Date();

    const [bookingSlots, maintenanceSlots] = await Promise.all([
      db.bookingSlot.findMany({
        where: {
          spaceId,
          bookingDate,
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
        },
      }),
      db.maintenanceSlot.findMany({
        where: {
          spaceId,
          date: bookingDate,
        },
        select: {
          startTime: true,
          endTime: true,
        },
      }),
    ]);

    return { bookingSlots, maintenanceSlots };
  }

  async createBooking(
    data: CreateBookingData,
    db: DbClient = this.db,
  ): Promise<BookingDetailRecord> {
    return db.booking.create({
      data: {
        bookingCode: data.bookingCode,
        userId: data.userId,
        spaceId: data.spaceId,
        bookingDate: data.bookingDate,
        baseTotal: data.baseTotal,
        addOnTotal: data.addOnTotal,
        grandTotal: data.grandTotal,
        status: BookingStatus.PENDING_PAYMENT,
        lockedUntil: data.lockedUntil,
        notes: data.notes ?? null,
        slots: {
          create: data.slots.map((slot) => ({
            spaceId: data.spaceId,
            bookingDate: data.bookingDate,
            startTime: slot.startTime,
            endTime: slot.endTime,
          })),
        },
        ...(data.additionalItems.length > 0
          ? {
              additionalItems: {
                create: data.additionalItems,
              },
            }
          : {}),
      },
      include: bookingDetailInclude,
    });
  }

  async findUserBookings(
    userId: string,
    status?: BookingStatus,
  ): Promise<BookingDetailRecord[]> {
    return this.db.booking.findMany({
      where: {
        userId,
        ...(status ? { status } : {}),
      },
      orderBy: { createdAt: "desc" },
      include: bookingDetailInclude,
    });
  }

  async findBookingById(
    bookingId: string,
    db: DbClient = this.db,
  ): Promise<BookingDetailRecord | null> {
    return db.booking.findUnique({
      where: { id: bookingId },
      include: bookingDetailInclude,
    });
  }

  async cancelBooking(bookingId: string): Promise<BookingDetailRecord> {
    return this.db.$transaction(async (tx) => {
      await tx.payment.updateMany({
        where: {
          bookingId,
          status: PaymentStatus.PENDING,
        },
        data: { status: PaymentStatus.FAILED },
      });

      return tx.booking.update({
        where: { id: bookingId },
        data: { status: BookingStatus.CANCELLED },
        include: bookingDetailInclude,
      });
    });
  }

  async createReviewAndRecalculateSpace(data: CreateReviewData) {
    return this.db.$transaction(async (tx) => {
      const review = await tx.review.create({
        data: {
          spaceId: data.spaceId,
          userId: data.userId,
          bookingId: data.bookingId,
          rating: data.rating,
          comment: data.comment ?? null,
        },
      });

      const stats = await tx.review.aggregate({
        where: { spaceId: data.spaceId },
        _avg: { rating: true },
        _count: { rating: true },
      });

      await tx.space.update({
        where: { id: data.spaceId },
        data: {
          avgRating: Number((stats._avg.rating ?? 0).toFixed(2)),
          reviewCount: stats._count.rating,
        },
      });

      return review;
    });
  }
}

export const bookingRepository: IBookingRepository = new BookingRepository();
