import { randomBytes } from "node:crypto";
import { BookingStatus, Role } from "@aurora/database";
import type {
  CreateAddOnRequest,
  CreateMaintenanceSlotRequest,
  CreateSpaceRequest,
  CreateVenueRequest,
  ETicketDto,
  MaintenanceSlotDto,
  UpdateAddOnRequest,
  UpdateSpaceRequest,
  UpdateVenueRequest,
  VendorDashboardStatsDto,
  VenueDto,
} from "@aurora/types";
import { ApiError } from "../lib/errors";
import {
  cache,
  DEFAULT_CACHE_TTL_SECONDS,
  invalidatePublicSpacesCache,
  invalidateVendorCache,
} from "../lib/redis";
import { vendorRepository } from "../repository/vendor.repository";
import { parseDateOnlyUtc } from "../utils/date";
import { parseTimeToMinutes } from "../utils/timeSlots";

const MAX_SPACE_IMAGES = 3;

interface Actor {
  id: string;
  role: string;
}

function assertOwnership(ownerId: string, actor: Actor) {
  if (actor.role !== Role.ADMIN && ownerId !== actor.id) {
    throw new ApiError(403, "Forbidden", "FORBIDDEN");
  }
}

function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-") || "space"
  );
}

async function generateUniqueSpaceSlug(name: string): Promise<string> {
  const base = slugify(name);
  const existing = await vendorRepository.findSpaceBySlug(base);
  if (!existing) return base;

  const suffix = randomBytes(2).toString("hex");
  return `${base}-${suffix}`;
}

function normalizeSpaceImages(
  primaryImage?: string,
  images?: string[],
): string[] {
  const list = [...(images ?? [])].filter((url) => url.trim().length > 0);
  if (primaryImage && !list.includes(primaryImage)) {
    list.unshift(primaryImage);
  }
  if (list.length > MAX_SPACE_IMAGES) {
    throw new ApiError(
      400,
      `Maksimal ${MAX_SPACE_IMAGES} gambar per ruangan`,
      "MAX_IMAGES_EXCEEDED",
    );
  }
  return list;
}

export const vendorService = {
  async getDashboard(vendorId: string): Promise<VendorDashboardStatsDto> {
    return cache.remember(
      cache.key("vendor", vendorId, "dashboard"),
      DEFAULT_CACHE_TTL_SECONDS,
      () => vendorRepository.getDashboardAggregates(vendorId),
    );
  },

  async listVenues(vendorId: string): Promise<VenueDto[]> {
    return cache.remember(
      cache.key("vendor", vendorId, "venues"),
      DEFAULT_CACHE_TTL_SECONDS,
      async () => {
        const venues = await vendorRepository.findVenuesByVendor(vendorId);
        return venues.map((v) => ({
          id: v.id,
          vendorId: v.vendorId,
          name: v.name,
          city: v.city,
          address: v.address,
          description: v.description,
          isVerified: v.isVerified,
          createdAt: v.createdAt.toISOString(),
        }));
      },
    );
  },

  async createVenue(
    vendorId: string,
    input: CreateVenueRequest,
  ): Promise<VenueDto> {
    const venue = await vendorRepository.createVenue({
      vendorId,
      ...input,
    });
    await invalidateVendorCache(vendorId);
    return {
      id: venue.id,
      vendorId: venue.vendorId,
      name: venue.name,
      city: venue.city,
      address: venue.address,
      description: venue.description,
      isVerified: venue.isVerified,
      createdAt: venue.createdAt.toISOString(),
    };
  },

  async updateVenue(
    id: string,
    actor: Actor,
    input: UpdateVenueRequest,
  ): Promise<VenueDto> {
    const existing = await vendorRepository.findVenueById(id);
    if (!existing) {
      throw new ApiError(404, "Venue not found", "VENUE_NOT_FOUND");
    }
    assertOwnership(existing.vendorId, actor);

    const updated = await vendorRepository.updateVenue(id, input);
    await Promise.all([
      invalidateVendorCache(existing.vendorId),
      invalidatePublicSpacesCache(),
    ]);
    return {
      id: updated.id,
      vendorId: updated.vendorId,
      name: updated.name,
      city: updated.city,
      address: updated.address,
      description: updated.description,
      isVerified: updated.isVerified,
      createdAt: updated.createdAt.toISOString(),
    };
  },

  async deleteVenue(id: string, actor: Actor) {
    const existing = await vendorRepository.findVenueById(id);
    if (!existing) {
      throw new ApiError(404, "Venue not found", "VENUE_NOT_FOUND");
    }
    assertOwnership(existing.vendorId, actor);

    await vendorRepository.deleteVenue(id);
    await Promise.all([
      invalidateVendorCache(existing.vendorId),
      invalidatePublicSpacesCache(),
    ]);
    return { deleted: true };
  },

  async listSpaces(vendorId: string) {
    return cache.remember(
      cache.key("vendor", vendorId, "spaces"),
      DEFAULT_CACHE_TTL_SECONDS,
      () => vendorRepository.findSpacesByVendor(vendorId),
    );
  },

  async createSpace(actor: Actor, input: CreateSpaceRequest) {
    const venue = await vendorRepository.findVenueById(input.venueId);
    if (!venue) {
      throw new ApiError(404, "Venue not found", "VENUE_NOT_FOUND");
    }
    assertOwnership(venue.vendorId, actor);

    const images = normalizeSpaceImages(input.primaryImage, input.images);
    const primaryImage = images[0] ?? input.primaryImage;
    const slug = await generateUniqueSpaceSlug(input.name);

    const created = await vendorRepository.createSpace({
      venueId: input.venueId,
      slug,
      name: input.name,
      description: input.description,
      category: input.category,
      pricePerHour: input.pricePerHour,
      capacity: input.capacity,
      primaryImage,
      openTime: input.openTime ?? "09:00",
      closeTime: input.closeTime ?? "18:00",
      images,
      facilities: input.facilities ?? [],
    });
    await invalidateVendorCache(venue.vendorId);
    return created;
  },

  async updateSpace(id: string, actor: Actor, input: UpdateSpaceRequest) {
    const existing = await vendorRepository.findSpaceByIdWithVendor(id);
    if (!existing) {
      throw new ApiError(404, "Space not found", "SPACE_NOT_FOUND");
    }
    assertOwnership(existing.venue.vendorId, actor);

    let normalizedImages: string[] | undefined;
    let primaryImage = input.primaryImage;

    if (input.images !== undefined) {
      normalizedImages = normalizeSpaceImages(input.primaryImage, input.images);
      if (normalizedImages.length > 0 && !primaryImage) {
        primaryImage = normalizedImages[0];
      }
    }

    const updated = await vendorRepository.updateSpace(id, {
      name: input.name,
      description: input.description,
      category: input.category,
      pricePerHour: input.pricePerHour,
      capacity: input.capacity,
      primaryImage,
      openTime: input.openTime,
      closeTime: input.closeTime,
      images: normalizedImages,
      facilities: input.facilities,
    });
    await Promise.all([
      invalidateVendorCache(existing.venue.vendorId),
      invalidatePublicSpacesCache(existing.slug),
    ]);
    return updated;
  },

  async deleteSpace(id: string, actor: Actor) {
    const existing = await vendorRepository.findSpaceByIdWithVendor(id);
    if (!existing) {
      throw new ApiError(404, "Space not found", "SPACE_NOT_FOUND");
    }
    assertOwnership(existing.venue.vendorId, actor);

    await vendorRepository.deleteSpace(id);
    await Promise.all([
      invalidateVendorCache(existing.venue.vendorId),
      invalidatePublicSpacesCache(existing.slug),
    ]);
    return { id };
  },

  async createAddOn(
    spaceId: string,
    actor: Actor,
    input: CreateAddOnRequest,
  ) {
    const space = await vendorRepository.findSpaceByIdWithVendor(spaceId);
    if (!space) {
      throw new ApiError(404, "Space not found", "SPACE_NOT_FOUND");
    }
    assertOwnership(space.venue.vendorId, actor);

    const created = await vendorRepository.createAddOn(spaceId, {
      name: input.name,
      description: input.description,
      price: input.price,
      pricingUnit: input.pricingUnit,
      maxQty: input.maxQty ?? 1,
      isActive: input.isActive ?? true,
    });
    await Promise.all([
      invalidateVendorCache(space.venue.vendorId),
      invalidatePublicSpacesCache(space.slug),
    ]);
    return created;
  },

  async updateAddOn(id: string, actor: Actor, input: UpdateAddOnRequest) {
    const existing = await vendorRepository.findAddOnByIdWithVendor(id);
    if (!existing) {
      throw new ApiError(404, "Add-on not found", "ADDON_NOT_FOUND");
    }
    assertOwnership(existing.space.venue.vendorId, actor);

    const updated = await vendorRepository.updateAddOn(id, input);
    await Promise.all([
      invalidateVendorCache(existing.space.venue.vendorId),
      invalidatePublicSpacesCache(),
    ]);
    return updated;
  },

  async deleteAddOn(id: string, actor: Actor) {
    const existing = await vendorRepository.findAddOnByIdWithVendor(id);
    if (!existing) {
      throw new ApiError(404, "Add-on not found", "ADDON_NOT_FOUND");
    }
    assertOwnership(existing.space.venue.vendorId, actor);

    await vendorRepository.deleteAddOn(id);
    await Promise.all([
      invalidateVendorCache(existing.space.venue.vendorId),
      invalidatePublicSpacesCache(),
    ]);
    return { id };
  },

  async listMaintenanceSlots(
    vendorId: string,
    spaceId?: string,
  ): Promise<MaintenanceSlotDto[]> {
    const rows = await vendorRepository.findMaintenanceSlotsByVendor(
      vendorId,
      spaceId,
    );
    return rows.map((row) => ({
      id: row.id,
      spaceId: row.spaceId,
      spaceName: row.space.name,
      date: row.date.toISOString().slice(0, 10),
      startTime: row.startTime,
      endTime: row.endTime,
      reason: row.reason,
      createdAt: row.createdAt.toISOString(),
    }));
  },

  async createMaintenanceSlot(
    actor: Actor,
    input: CreateMaintenanceSlotRequest,
  ): Promise<MaintenanceSlotDto> {
    const space = await vendorRepository.findSpaceByIdWithVendor(input.spaceId);
    if (!space) {
      throw new ApiError(404, "Space not found", "SPACE_NOT_FOUND");
    }
    assertOwnership(space.venue.vendorId, actor);

    const startMin = parseTimeToMinutes(input.startTime);
    const endMin = parseTimeToMinutes(input.endTime);
    if (startMin === null || endMin === null || endMin <= startMin) {
      throw new ApiError(
        400,
        "Rentang waktu maintenance tidak valid",
        "INVALID_TIME_RANGE",
      );
    }

    const targetDate = parseDateOnlyUtc(input.date);
    const confirmedSlots =
      await vendorRepository.findConfirmedBookingSlotsForDate(
        input.spaceId,
        targetDate,
      );

    const hasConflict = confirmedSlots.some((slot) => {
      const slotStart = parseTimeToMinutes(slot.startTime) ?? 0;
      const slotEnd = parseTimeToMinutes(slot.endTime) ?? 0;
      return startMin < slotEnd && endMin > slotStart;
    });

    if (hasConflict) {
      throw new ApiError(
        409,
        "Jadwal maintenance bertabrakan dengan booking CONFIRMED",
        "MAINTENANCE_CONFLICT",
      );
    }

    const created = await vendorRepository.createMaintenanceSlot({
      spaceId: input.spaceId,
      date: targetDate,
      startTime: input.startTime,
      endTime: input.endTime,
      reason: input.reason,
    });

    return {
      id: created.id,
      spaceId: created.spaceId,
      spaceName: created.space.name,
      date: created.date.toISOString().slice(0, 10),
      startTime: created.startTime,
      endTime: created.endTime,
      reason: created.reason,
      createdAt: created.createdAt.toISOString(),
    };
  },

  async deleteMaintenanceSlot(id: string, actor: Actor) {
    const existing = await vendorRepository.findMaintenanceSlotByIdWithVendor(
      id,
    );
    if (!existing) {
      throw new ApiError(
        404,
        "Maintenance slot not found",
        "MAINTENANCE_NOT_FOUND",
      );
    }
    assertOwnership(existing.space.venue.vendorId, actor);

    await vendorRepository.deleteMaintenanceSlot(id);
    return { id };
  },

  async listBookings(vendorId: string, status?: BookingStatus) {
    const bookings = await vendorRepository.findVendorBookings(vendorId, status);
    return bookings.map((b) => ({
      id: b.id,
      bookingCode: b.bookingCode,
      spaceId: b.spaceId,
      spaceName: b.space.name,
      spaceSlug: b.space.slug,
      venueName: b.space.venue.name,
      city: b.space.venue.city,
      primaryImage: b.space.primaryImage,
      bookingDate: b.bookingDate.toISOString().slice(0, 10),
      baseTotal: b.baseTotal,
      addOnTotal: b.addOnTotal,
      grandTotal: b.grandTotal,
      status: b.status,
      lockedUntil: b.lockedUntil ? b.lockedUntil.toISOString() : null,
      notes: b.notes,
      slots: b.slots.map((s) => ({
        id: s.id,
        startTime: s.startTime,
        endTime: s.endTime,
      })),
      customer: b.user,
      paymentStatus: b.payment?.status ?? null,
      paymentType: b.payment?.paymentType ?? null,
      paidAt: b.payment?.paidAt ? b.payment.paidAt.toISOString() : null,
      createdAt: b.createdAt.toISOString(),
    }));
  },

  async verifyTicket(bookingCode: string, actor: Actor): Promise<ETicketDto> {
    const booking = await vendorRepository.findBookingByCodeWithVendor(
      bookingCode.trim().toUpperCase(),
    );
    if (!booking) {
      throw new ApiError(404, "E-Ticket tidak ditemukan", "TICKET_NOT_FOUND");
    }

    assertOwnership(booking.space.venue.vendorId, actor);

    if (booking.status === BookingStatus.COMPLETED) {
      throw new ApiError(
        409,
        "E-Ticket sudah digunakan untuk check-in",
        "ALREADY_CHECKED_IN",
      );
    }

    if (booking.status !== BookingStatus.CONFIRMED) {
      throw new ApiError(
        400,
        `E-Ticket tidak valid untuk check-in (status saat ini: ${booking.status})`,
        "INVALID_TICKET_STATUS",
      );
    }

    const updated = await vendorRepository.markBookingCompleted(booking.id);

    return {
      bookingCode: booking.bookingCode,
      status: updated.status,
      spaceName: booking.space.name,
      venueName: booking.space.venue.name,
      address: booking.space.venue.address,
      city: booking.space.venue.city,
      bookingDate: booking.bookingDate.toISOString().slice(0, 10),
      slots: booking.slots.map((s) => ({
        id: s.id,
        startTime: s.startTime,
        endTime: s.endTime,
      })),
      customerName: booking.user.name,
      customerEmail: booking.user.email,
      grandTotal: booking.grandTotal,
      paidAt: booking.payment?.paidAt
        ? booking.payment.paidAt.toISOString()
        : null,
    };
  },
};
