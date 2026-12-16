import { AddOnPricingUnit, BookingStatus, prisma } from "@aurora/database";
import type {
  BookingDetailDto,
  BookingDto,
  CreateBookingRequest,
  CreateReviewRequest,
  ETicketDto,
  ReviewDto,
} from "@aurora/types";
import { dbTransaction } from "../lib/dbTransaction";
import { ApiError } from "../lib/errors";
import { invalidatePublicSpacesCache } from "../lib/redis";
import type { IBookingRepository } from "../repository/IBookingRepository";
import { bookingRepository } from "../repository/booking.repository";
import type {
  BookingCustomer,
  BookingDetailRecord,
  PreparedBookingAddOn,
} from "../types";
import { expireStaleLockedBookings } from "../utils/bookingExpiry";
import { formatDateOnly, parseDateOnlyUtc } from "../utils/date";
import { buildETicketDto } from "../utils/ticket";
import {
  generateBookingCode,
  parseTimeToMinutes,
  slotsOverlap,
  validateRequestedSlots,
} from "../utils/timeSlots";
import type { IBookingService } from "./IBookingService";
import type { IPaymentService } from "./IPaymentService";
import { paymentService } from "./payment.service";

const BOOKING_LOCK_MINUTES = 15;

type BookingRecord = BookingDetailRecord;

function mapBookingDto(record: BookingRecord): BookingDto {
  return {
    id: record.id,
    bookingCode: record.bookingCode,
    spaceId: record.spaceId,
    spaceName: record.space.name,
    spaceSlug: record.space.slug,
    venueName: record.space.venue.name,
    city: record.space.venue.city,
    primaryImage: record.space.primaryImage,
    bookingDate: formatDateOnly(record.bookingDate),
    baseTotal: record.baseTotal,
    addOnTotal: record.addOnTotal,
    grandTotal: record.grandTotal,
    status: record.status,
    lockedUntil: record.lockedUntil ? record.lockedUntil.toISOString() : null,
    notes: record.notes,
    slots: record.slots,
    paymentStatus: record.payment?.status ?? null,
    paymentUrl: record.payment?.paymentUrl ?? null,
    snapToken: record.payment?.snapToken ?? null,
    createdAt: record.createdAt.toISOString(),
  };
}

function buildETicket(record: BookingRecord): ETicketDto | null {
  if (
    record.status !== BookingStatus.CONFIRMED &&
    record.status !== BookingStatus.COMPLETED
  ) {
    return null;
  }

  return buildETicketDto(record);
}

function mapBookingDetailDto(record: BookingRecord): BookingDetailDto {
  return {
    ...mapBookingDto(record),
    address: record.space.venue.address,
    additionalItems: record.additionalItems,
    eTicket: buildETicket(record),
    hasReview: Boolean(record.review),
  };
}

/**
 * Service handling booking lifecycle, slot locking, cancellation, and reviews.
 */
export class BookingService implements IBookingService {
  constructor(
    private readonly bookingRepo: IBookingRepository = bookingRepository,
    private readonly transaction: typeof dbTransaction = dbTransaction,
    private readonly expireStaleBookings: typeof expireStaleLockedBookings = (
      spaceId,
      db,
    ) => expireStaleLockedBookings(spaceId, db),
    private readonly payments: IPaymentService = paymentService,
    private readonly invalidateSpacesCache: (
      slug?: string,
    ) => Promise<void> = (slug) => invalidatePublicSpacesCache(slug),
  ) {}

  async createBooking(
    user: BookingCustomer,
    input: CreateBookingRequest,
  ): Promise<BookingDetailDto> {
    const bookingDate = parseDateOnlyUtc(input.bookingDate);

    const created = await this.transaction.run(async (tx) => {
      // 1. Expire stale locked bookings
      await this.expireStaleBookings(input.spaceId, tx);

      // 2. Load approved space & validate requested slots
      const space = await this.bookingRepo.findApprovedSpaceForBooking(
        input.spaceId,
        tx,
      );
      if (!space) {
        throw new ApiError(404, "Space not found", "SPACE_NOT_FOUND");
      }

      const slotValidation = validateRequestedSlots(
        input.slots,
        space.openTime,
        space.closeTime,
      );
      if (!slotValidation.valid) {
        throw new ApiError(
          400,
          slotValidation.error ?? "Slot waktu tidak valid",
          "INVALID_SLOTS",
        );
      }

      const requestedSlots = slotValidation.normalizedSlots;

      // 3. Check conflicts against active BookingSlot & MaintenanceSlot
      const { bookingSlots, maintenanceSlots } =
        await this.bookingRepo.findConflictingSlots(
          space.id,
          bookingDate,
          tx,
        );

      const occupiedRanges = [
        ...bookingSlots.map((s) => ({
          start: parseTimeToMinutes(s.startTime) ?? 0,
          end: parseTimeToMinutes(s.endTime) ?? 0,
        })),
        ...maintenanceSlots.map((s) => ({
          start: parseTimeToMinutes(s.startTime) ?? 0,
          end: parseTimeToMinutes(s.endTime) ?? 0,
        })),
      ];

      for (const reqSlot of requestedSlots) {
        const reqStart = parseTimeToMinutes(reqSlot.startTime) ?? 0;
        const reqEnd = parseTimeToMinutes(reqSlot.endTime) ?? 0;

        if (
          occupiedRanges.some((occ) =>
            slotsOverlap(reqStart, reqEnd, occ.start, occ.end),
          )
        ) {
          throw new ApiError(
            409,
            `Slot ${reqSlot.startTime} - ${reqSlot.endTime} sudah terpesan atau dalam maintenance`,
            "SLOT_UNAVAILABLE",
          );
        }
      }

      // 4. Calculate totals on server
      const slotCount = requestedSlots.length;
      const baseTotal = slotCount * space.pricePerHour;

      const addOnMap = new Map(
        space.additionalItems.map((item) => [item.id, item]),
      );

      let addOnTotal = 0;
      const preparedAddOns: PreparedBookingAddOn[] = [];

      for (const reqAddOn of input.additionalItems ?? []) {
        const item = addOnMap.get(reqAddOn.additionalItemId);
        if (!item) {
          throw new ApiError(
            400,
            `Additional item ${reqAddOn.additionalItemId} tidak ditemukan atau tidak aktif`,
            "INVALID_ADDON",
          );
        }

        if (reqAddOn.quantity < 1 || reqAddOn.quantity > item.maxQty) {
          throw new ApiError(
            400,
            `Jumlah ${item.name} harus antara 1 dan ${item.maxQty}`,
            "INVALID_ADDON_QTY",
          );
        }

        const subtotal =
          item.pricingUnit === AddOnPricingUnit.PER_HOUR
            ? item.price * reqAddOn.quantity * slotCount
            : item.price * reqAddOn.quantity;

        addOnTotal += subtotal;
        preparedAddOns.push({
          additionalItemId: item.id,
          itemName: item.name,
          unitPrice: item.price,
          pricingUnit: item.pricingUnit,
          quantity: reqAddOn.quantity,
          subtotal,
        });
      }

      const grandTotal = baseTotal + addOnTotal;
      const bookingCode = generateBookingCode();
      const lockedUntil = new Date(
        Date.now() + BOOKING_LOCK_MINUTES * 60 * 1000,
      );

      // 5. Create Booking, BookingSlot[], BookingAdditionalItem[]
      const booking = await this.bookingRepo.createBooking(
        {
          bookingCode,
          userId: user.id,
          spaceId: space.id,
          bookingDate,
          baseTotal,
          addOnTotal,
          grandTotal,
          lockedUntil,
          notes: input.notes,
          slots: requestedSlots,
          additionalItems: preparedAddOns,
        },
        tx,
      );

      // 6. Create Midtrans transaction & Payment record
      const payment = await this.payments.createMidtransTransaction(
        {
          bookingId: booking.id,
          bookingCode: booking.bookingCode,
          grandTotal: booking.grandTotal,
          spaceName: space.name,
          slotCount,
          pricePerHour: space.pricePerHour,
          additionalItems: preparedAddOns,
          customer: {
            name: user.name,
            email: user.email,
            phoneNumber: user.phoneNumber,
          },
        },
        tx,
      );

      return {
        ...booking,
        payment: {
          status: payment.status,
          paymentUrl: payment.paymentUrl,
          snapToken: payment.snapToken,
          paidAt: payment.paidAt,
        },
      };
    });

    return mapBookingDetailDto(created);
  }

  async listMyBookings(
    userId: string,
    status?: BookingStatus,
  ): Promise<BookingDto[]> {
    await this.expireStaleBookings();
    const bookings = await this.bookingRepo.findUserBookings(userId, status);
    return bookings.map(mapBookingDto);
  }

  async getMyBookingDetail(
    bookingId: string,
    userId: string,
  ): Promise<BookingDetailDto> {
    await this.expireStaleBookings();
    const booking = await this.bookingRepo.findBookingById(bookingId);
    if (!booking) {
      throw new ApiError(404, "Booking not found", "BOOKING_NOT_FOUND");
    }

    if (booking.userId !== userId) {
      throw new ApiError(403, "Forbidden", "FORBIDDEN");
    }

    return mapBookingDetailDto(booking);
  }

  async cancelMyBooking(
    bookingId: string,
    userId: string,
  ): Promise<BookingDetailDto> {
    const booking = await this.bookingRepo.findBookingById(bookingId);
    if (!booking) {
      throw new ApiError(404, "Booking not found", "BOOKING_NOT_FOUND");
    }

    if (booking.userId !== userId) {
      throw new ApiError(403, "Forbidden", "FORBIDDEN");
    }

    if (
      booking.status !== BookingStatus.LOCKED &&
      booking.status !== BookingStatus.PENDING_PAYMENT
    ) {
      throw new ApiError(
        400,
        "Hanya booking dengan status LOCKED atau PENDING_PAYMENT yang dapat dibatalkan",
        "BOOKING_CANNOT_CANCEL",
      );
    }

    const cancelled = await this.bookingRepo.cancelBooking(bookingId);
    return mapBookingDetailDto(cancelled);
  }

  async createReview(
    userId: string,
    input: CreateReviewRequest,
  ): Promise<ReviewDto> {
    const booking = await this.bookingRepo.findBookingById(input.bookingId);
    if (!booking) {
      throw new ApiError(404, "Booking not found", "BOOKING_NOT_FOUND");
    }

    if (booking.userId !== userId) {
      throw new ApiError(403, "Forbidden", "FORBIDDEN");
    }

    if (
      booking.status !== BookingStatus.CONFIRMED &&
      booking.status !== BookingStatus.COMPLETED
    ) {
      throw new ApiError(
        400,
        "Ulasan hanya dapat diberikan untuk booking yang sudah terkonfirmasi atau selesai",
        "BOOKING_NOT_ELIGIBLE",
      );
    }

    if (booking.review) {
      throw new ApiError(
        409,
        "Booking ini sudah memiliki ulasan",
        "ALREADY_REVIEWED",
      );
    }

    const review = await this.bookingRepo.createReviewAndRecalculateSpace({
      spaceId: booking.spaceId,
      userId,
      bookingId: booking.id,
      rating: input.rating,
      comment: input.comment,
    });

    await this.invalidateSpacesCache(booking.space?.slug);

    return {
      id: review.id,
      spaceId: review.spaceId,
      bookingId: review.bookingId,
      userId: review.userId,
      rating: review.rating,
      comment: review.comment,
      createdAt: review.createdAt.toISOString(),
    };
  }
}

export const bookingService: IBookingService = new BookingService();
