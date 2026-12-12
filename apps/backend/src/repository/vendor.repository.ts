import {
  BookingStatus,
  prisma,
  SpaceStatus,
  type AddOnPricingUnit,
  type Prisma,
  type SpaceCategory,
} from "@aurora/database";

export const vendorRepository = {
  async getDashboardAggregates(vendorId: string) {
    const [
      totalVenues,
      spaces,
      activeBookings,
      revenueAgg,
    ] = await Promise.all([
      prisma.venue.count({ where: { vendorId } }),
      prisma.space.findMany({
        where: { venue: { vendorId } },
        select: {
          status: true,
          avgRating: true,
          reviewCount: true,
        },
      }),
      prisma.booking.count({
        where: {
          space: { venue: { vendorId } },
          status: { in: [BookingStatus.PENDING_PAYMENT, BookingStatus.CONFIRMED] },
        },
      }),
      prisma.booking.aggregate({
        where: {
          space: { venue: { vendorId } },
          status: { in: [BookingStatus.CONFIRMED, BookingStatus.COMPLETED] },
        },
        _sum: { grandTotal: true },
      }),
    ]);

    const totalSpaces = spaces.length;
    const approvedSpaces = spaces.filter(
      (s) => s.status === SpaceStatus.APPROVED,
    ).length;
    const pendingSpaces = spaces.filter(
      (s) => s.status === SpaceStatus.PENDING_REVIEW,
    ).length;

    const ratedSpaces = spaces.filter((s) => s.reviewCount > 0);
    const avgRating =
      ratedSpaces.length > 0
        ? Number(
            (
              ratedSpaces.reduce((acc, s) => acc + s.avgRating, 0) /
              ratedSpaces.length
            ).toFixed(2),
          )
        : 0;

    return {
      totalVenues,
      totalSpaces,
      approvedSpaces,
      pendingSpaces,
      activeBookings,
      confirmedRevenue: revenueAgg._sum.grandTotal ?? 0,
      avgRating,
    };
  },

  async findVenuesByVendor(vendorId: string) {
    return prisma.venue.findMany({
      where: { vendorId },
      orderBy: { createdAt: "desc" },
    });
  },

  async findVenueById(id: string) {
    return prisma.venue.findUnique({ where: { id } });
  },

  async createVenue(data: {
    vendorId: string;
    name: string;
    city: string;
    address: string;
    description?: string;
  }) {
    return prisma.venue.create({
      data: {
        vendorId: data.vendorId,
        name: data.name,
        city: data.city,
        address: data.address,
        description: data.description ?? null,
      },
    });
  },

  async updateVenue(
    id: string,
    data: {
      name?: string;
      city?: string;
      address?: string;
      description?: string;
    },
  ) {
    return prisma.venue.update({
      where: { id },
      data,
    });
  },

  async findSpacesByVendor(vendorId: string) {
    return prisma.space.findMany({
      where: { venue: { vendorId } },
      orderBy: { createdAt: "desc" },
      include: {
        venue: {
          select: { id: true, name: true, city: true, address: true },
        },
        images: { orderBy: { sortOrder: "asc" } },
        facilities: true,
        additionalItems: { orderBy: { createdAt: "asc" } },
      },
    });
  },

  async findSpaceByIdWithVendor(id: string) {
    return prisma.space.findUnique({
      where: { id },
      include: {
        venue: { select: { id: true, vendorId: true } },
      },
    });
  },

  async findSpaceBySlug(slug: string) {
    return prisma.space.findUnique({
      where: { slug },
      select: { id: true },
    });
  },

  async createSpace(data: {
    venueId: string;
    slug: string;
    name: string;
    description: string;
    category: SpaceCategory;
    pricePerHour: number;
    capacity: number;
    primaryImage: string;
    openTime: string;
    closeTime: string;
    images: string[];
    facilities: Array<{ name: string; icon?: string; notes?: string }>;
  }) {
    return prisma.space.create({
      data: {
        venueId: data.venueId,
        slug: data.slug,
        name: data.name,
        description: data.description,
        category: data.category,
        pricePerHour: data.pricePerHour,
        capacity: data.capacity,
        primaryImage: data.primaryImage,
        openTime: data.openTime,
        closeTime: data.closeTime,
        status: SpaceStatus.PENDING_REVIEW,
        images: {
          create: data.images.map((url, index) => ({
            url,
            sortOrder: index,
          })),
        },
        ...(data.facilities.length > 0
          ? {
              facilities: {
                create: data.facilities.map((f) => ({
                  name: f.name,
                  icon: f.icon ?? null,
                  notes: f.notes ?? null,
                })),
              },
            }
          : {}),
      },
      include: {
        venue: {
          select: { id: true, name: true, city: true, address: true },
        },
        images: { orderBy: { sortOrder: "asc" } },
        facilities: true,
        additionalItems: true,
      },
    });
  },

  async updateSpace(
    id: string,
    data: {
      name?: string;
      description?: string;
      category?: SpaceCategory;
      pricePerHour?: number;
      capacity?: number;
      primaryImage?: string;
      openTime?: string;
      closeTime?: string;
      images?: string[];
      facilities?: Array<{ name: string; icon?: string; notes?: string }>;
    },
  ) {
    return prisma.$transaction(async (tx) => {
      if (data.images !== undefined) {
        await tx.spaceImage.deleteMany({ where: { spaceId: id } });
        if (data.images.length > 0) {
          await tx.spaceImage.createMany({
            data: data.images.map((url, index) => ({
              spaceId: id,
              url,
              sortOrder: index,
            })),
          });
        }
      }

      if (data.facilities !== undefined) {
        await tx.facility.deleteMany({ where: { spaceId: id } });
        if (data.facilities.length > 0) {
          await tx.facility.createMany({
            data: data.facilities.map((f) => ({
              spaceId: id,
              name: f.name,
              icon: f.icon ?? null,
              notes: f.notes ?? null,
            })),
          });
        }
      }

      const updateData: Prisma.SpaceUpdateInput = {
        ...(data.name !== undefined ? { name: data.name } : {}),
        ...(data.description !== undefined
          ? { description: data.description }
          : {}),
        ...(data.category !== undefined ? { category: data.category } : {}),
        ...(data.pricePerHour !== undefined
          ? { pricePerHour: data.pricePerHour }
          : {}),
        ...(data.capacity !== undefined ? { capacity: data.capacity } : {}),
        ...(data.primaryImage !== undefined
          ? { primaryImage: data.primaryImage }
          : {}),
        ...(data.openTime !== undefined ? { openTime: data.openTime } : {}),
        ...(data.closeTime !== undefined ? { closeTime: data.closeTime } : {}),
      };

      return tx.space.update({
        where: { id },
        data: updateData,
        include: {
          venue: {
            select: { id: true, name: true, city: true, address: true },
          },
          images: { orderBy: { sortOrder: "asc" } },
          facilities: true,
          additionalItems: { orderBy: { createdAt: "asc" } },
        },
      });
    });
  },

  async deleteSpace(id: string) {
    return prisma.space.delete({ where: { id } });
  },

  async createAddOn(
    spaceId: string,
    data: {
      name: string;
      description?: string;
      price: number;
      pricingUnit: AddOnPricingUnit;
      maxQty: number;
      isActive: boolean;
    },
  ) {
    return prisma.additionalItem.create({
      data: {
        spaceId,
        name: data.name,
        description: data.description ?? null,
        price: data.price,
        pricingUnit: data.pricingUnit,
        maxQty: data.maxQty,
        isActive: data.isActive,
      },
    });
  },

  async findAddOnByIdWithVendor(id: string) {
    return prisma.additionalItem.findUnique({
      where: { id },
      include: {
        space: {
          select: {
            id: true,
            venue: { select: { vendorId: true } },
          },
        },
      },
    });
  },

  async updateAddOn(
    id: string,
    data: {
      name?: string;
      description?: string;
      price?: number;
      pricingUnit?: AddOnPricingUnit;
      maxQty?: number;
      isActive?: boolean;
    },
  ) {
    return prisma.additionalItem.update({
      where: { id },
      data,
    });
  },

  async deleteAddOn(id: string) {
    return prisma.additionalItem.delete({ where: { id } });
  },

  async findMaintenanceSlotsByVendor(vendorId: string, spaceId?: string) {
    return prisma.maintenanceSlot.findMany({
      where: {
        ...(spaceId ? { spaceId } : {}),
        space: { venue: { vendorId } },
      },
      orderBy: [{ date: "asc" }, { startTime: "asc" }],
      include: {
        space: { select: { name: true } },
      },
    });
  },

  async findConfirmedBookingSlotsForDate(spaceId: string, date: Date) {
    return prisma.bookingSlot.findMany({
      where: {
        spaceId,
        bookingDate: date,
        booking: {
          status: BookingStatus.CONFIRMED,
        },
      },
      select: { startTime: true, endTime: true },
    });
  },

  async createMaintenanceSlot(data: {
    spaceId: string;
    date: Date;
    startTime: string;
    endTime: string;
    reason?: string;
  }) {
    return prisma.maintenanceSlot.create({
      data: {
        spaceId: data.spaceId,
        date: data.date,
        startTime: data.startTime,
        endTime: data.endTime,
        reason: data.reason ?? null,
      },
      include: {
        space: { select: { name: true } },
      },
    });
  },

  async findMaintenanceSlotByIdWithVendor(id: string) {
    return prisma.maintenanceSlot.findUnique({
      where: { id },
      include: {
        space: {
          select: {
            venue: { select: { vendorId: true } },
          },
        },
      },
    });
  },

  async deleteMaintenanceSlot(id: string) {
    return prisma.maintenanceSlot.delete({ where: { id } });
  },

  async findVendorBookings(vendorId: string, status?: BookingStatus) {
    return prisma.booking.findMany({
      where: {
        space: { venue: { vendorId } },
        ...(status ? { status } : {}),
      },
      orderBy: { createdAt: "desc" },
      include: {
        space: {
          select: {
            id: true,
            slug: true,
            name: true,
            primaryImage: true,
            venue: { select: { name: true, city: true, address: true } },
          },
        },
        user: { select: { id: true, name: true, email: true, phoneNumber: true } },
        slots: { orderBy: { startTime: "asc" } },
        additionalItems: true,
        payment: {
          select: { status: true, paymentType: true, paidAt: true },
        },
      },
    });
  },

  async findBookingByCodeWithVendor(bookingCode: string) {
    return prisma.booking.findUnique({
      where: { bookingCode },
      include: {
        space: {
          select: {
            name: true,
            venue: { select: { name: true, city: true, address: true, vendorId: true } },
          },
        },
        user: { select: { name: true, email: true } },
        slots: { orderBy: { startTime: "asc" } },
        payment: { select: { paidAt: true } },
      },
    });
  },

  async markBookingCompleted(id: string) {
    return prisma.booking.update({
      where: { id },
      data: { status: BookingStatus.COMPLETED },
    });
  },
};
