import {
  BookingStatus,
  prisma,
  Role,
  SpaceStatus,
  type Prisma,
} from "@aurora/database";
import type { UpdateAdminVenueRequest, UpdateAiConfigRequest } from "@aurora/types";
import type {
  AdminListSpacesFilter,
  AdminListTransactionsFilter,
  AdminListUsersFilter,
  AdminListVendorApplicationsFilter,
  AdminListVenuesFilter,
  AdminPaginationFilter,
} from "../types";

export const adminRepository = {
  async getDashboardStats() {
    const [
      totalUsers,
      totalVendors,
      pendingVendorApplications,
      pendingSpaces,
      approvedSpaces,
      totalBookings,
      gmvAgg,
      totalAiConversations,
      totalGuardrailBlocks,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { role: Role.VENDOR } }),
      prisma.vendorApplication.count({ where: { status: "PENDING" } }),
      prisma.space.count({ where: { status: SpaceStatus.PENDING_REVIEW } }),
      prisma.space.count({ where: { status: SpaceStatus.APPROVED } }),
      prisma.booking.count(),
      prisma.booking.aggregate({
        where: {
          status: { in: [BookingStatus.CONFIRMED, BookingStatus.COMPLETED] },
        },
        _sum: { grandTotal: true },
      }),
      prisma.aiConversation.count(),
      prisma.aiGuardrailLog.count(),
    ]);

    return {
      totalUsers,
      totalVendors,
      pendingVendorApplications,
      pendingSpaces,
      approvedSpaces,
      totalBookings,
      gmv: gmvAgg._sum.grandTotal ?? 0,
      totalAiConversations,
      totalGuardrailBlocks,
    };
  },

  async findSpaces(filter: AdminListSpacesFilter) {
    const page = Math.max(1, filter.page ?? 1);
    const perPage = Math.min(100, Math.max(1, filter.per_page ?? 20));
    const skip = (page - 1) * perPage;

    const where: Prisma.SpaceWhereInput = {
      ...(filter.status ? { status: filter.status } : {}),
      ...(filter.search?.trim()
        ? {
            OR: [
              { name: { contains: filter.search.trim(), mode: "insensitive" } },
              {
                venue: {
                  name: { contains: filter.search.trim(), mode: "insensitive" },
                },
              },
              {
                venue: {
                  city: { contains: filter.search.trim(), mode: "insensitive" },
                },
              },
            ],
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      prisma.space.findMany({
        where,
        orderBy: [{ status: "asc" }, { createdAt: "desc" }],
        skip,
        take: perPage,
        include: {
          venue: {
            select: {
              id: true,
              name: true,
              city: true,
              address: true,
              vendor: {
                select: { id: true, name: true, email: true },
              },
            },
          },
          images: { orderBy: { sortOrder: "asc" } },
        },
      }),
      prisma.space.count({ where }),
    ]);

    return { items, total, page, perPage };
  },

  async findSpaceById(id: string) {
    return prisma.space.findUnique({ where: { id }, select: { id: true } });
  },

  async moderateSpace(
    id: string,
    status: Extract<SpaceStatus, "APPROVED" | "REJECTED">,
  ) {
    return prisma.space.update({
      where: { id },
      data: { status },
      include: {
        venue: {
          select: { id: true, name: true, city: true, address: true },
        },
      },
    });
  },

  async findUsers(filter: AdminListUsersFilter) {
    const page = Math.max(1, filter.page ?? 1);
    const perPage = Math.min(100, Math.max(1, filter.per_page ?? 20));
    const skip = (page - 1) * perPage;

    const where: Prisma.UserWhereInput = {
      ...(filter.role ? { role: filter.role } : {}),
      ...(filter.search?.trim()
        ? {
            OR: [
              { name: { contains: filter.search.trim(), mode: "insensitive" } },
              { email: { contains: filter.search.trim(), mode: "insensitive" } },
            ],
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      prisma.user.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: perPage,
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          emailVerified: true,
          phoneNumber: true,
          whatsappVerified: true,
          createdAt: true,
        },
      }),
      prisma.user.count({ where }),
    ]);

    return { items, total, page, perPage };
  },

  async findUserById(id: string) {
    return prisma.user.findUnique({ where: { id }, select: { id: true } });
  },

  async updateUserRole(id: string, role: Role) {
    return prisma.user.update({
      where: { id },
      data: { role },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        emailVerified: true,
        phoneNumber: true,
        whatsappVerified: true,
        createdAt: true,
      },
    });
  },

  async findTransactions(filter: AdminListTransactionsFilter) {
    const page = Math.max(1, filter.page ?? 1);
    const perPage = Math.min(100, Math.max(1, filter.per_page ?? 20));
    const skip = (page - 1) * perPage;

    const where: Prisma.BookingWhereInput = {
      ...(filter.bookingStatus ? { status: filter.bookingStatus } : {}),
      ...(filter.paymentStatus
        ? { payment: { status: filter.paymentStatus } }
        : {}),
      ...(filter.search?.trim()
        ? {
            OR: [
              {
                bookingCode: {
                  contains: filter.search.trim(),
                  mode: "insensitive",
                },
              },
              {
                user: {
                  name: {
                    contains: filter.search.trim(),
                    mode: "insensitive",
                  },
                },
              },
              {
                user: {
                  email: {
                    contains: filter.search.trim(),
                    mode: "insensitive",
                  },
                },
              },
            ],
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      prisma.booking.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: perPage,
        include: {
          user: { select: { name: true, email: true } },
          space: {
            select: {
              name: true,
              venue: { select: { name: true } },
            },
          },
          payment: {
            select: { status: true, paymentType: true, paidAt: true },
          },
        },
      }),
      prisma.booking.count({ where }),
    ]);

    return { items, total, page, perPage };
  },

  async getActiveAiConfig() {
    return prisma.aiAgentConfig.findFirst({
      orderBy: { updatedAt: "desc" },
    });
  },

  async upsertAiConfig(data: UpdateAiConfigRequest) {
    const existing = await prisma.aiAgentConfig.findFirst({
      orderBy: { updatedAt: "desc" },
      select: { id: true },
    });

    if (existing) {
      return prisma.aiAgentConfig.update({
        where: { id: existing.id },
        data,
      });
    }

    return prisma.aiAgentConfig.create({
      data: {
        name: data.name ?? "Aura",
        avatarUrl: data.avatarUrl ?? null,
        persona:
          data.persona ??
          "Asisten penyewaan ruangan Aurora Time Space yang ramah dan akurat.",
        systemPrompt:
          data.systemPrompt ??
          "Kamu adalah Aura, asisten virtual resmi Aurora Time Space.",
        welcomeMessage:
          data.welcomeMessage ??
          "Halo! Saya Aura dari Aurora Time Space. Ada yang bisa dibantu?",
        modelName: data.modelName ?? "deepseek/deepseek-v4.1-flash-1017",
        reasoningEffort: data.reasoningEffort ?? "low",
        isActive: data.isActive ?? true,
      },
    });
  },

  async findAiConversations(filter: AdminPaginationFilter) {
    const page = Math.max(1, filter.page ?? 1);
    const perPage = Math.min(100, Math.max(1, filter.per_page ?? 20));
    const skip = (page - 1) * perPage;

    const [items, total] = await Promise.all([
      prisma.aiConversation.findMany({
        orderBy: { updatedAt: "desc" },
        skip,
        take: perPage,
        include: {
          user: { select: { id: true, name: true, email: true } },
          _count: { select: { messages: true } },
        },
      }),
      prisma.aiConversation.count(),
    ]);

    return { items, total, page, perPage };
  },

  async findAiGuardrailLogs(filter: AdminPaginationFilter) {
    const page = Math.max(1, filter.page ?? 1);
    const perPage = Math.min(100, Math.max(1, filter.per_page ?? 20));
    const skip = (page - 1) * perPage;

    const [items, total] = await Promise.all([
      prisma.aiGuardrailLog.findMany({
        orderBy: { createdAt: "desc" },
        skip,
        take: perPage,
        include: {
          user: { select: { email: true } },
        },
      }),
      prisma.aiGuardrailLog.count(),
    ]);

    return { items, total, page, perPage };
  },

  async findVenues(filter: AdminListVenuesFilter) {
    const page = Math.max(1, filter.page ?? 1);
    const perPage = Math.min(100, Math.max(1, filter.per_page ?? 20));
    const skip = (page - 1) * perPage;

    const where: Prisma.VenueWhereInput = {
      ...(typeof filter.isVerified === "boolean"
        ? { isVerified: filter.isVerified }
        : {}),
      ...(filter.search?.trim()
        ? {
            OR: [
              { name: { contains: filter.search.trim(), mode: "insensitive" } },
              { city: { contains: filter.search.trim(), mode: "insensitive" } },
              {
                address: {
                  contains: filter.search.trim(),
                  mode: "insensitive",
                },
              },
              {
                vendor: {
                  name: { contains: filter.search.trim(), mode: "insensitive" },
                },
              },
              {
                vendor: {
                  email: {
                    contains: filter.search.trim(),
                    mode: "insensitive",
                  },
                },
              },
            ],
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      prisma.venue.findMany({
        where,
        orderBy: [{ isVerified: "asc" }, { createdAt: "desc" }],
        skip,
        take: perPage,
        include: {
          vendor: { select: { id: true, name: true, email: true } },
          _count: { select: { spaces: true } },
        },
      }),
      prisma.venue.count({ where }),
    ]);

    return { items, total, page, perPage };
  },

  async findVenueById(id: string) {
    return prisma.venue.findUnique({ where: { id } });
  },

  async updateVenue(id: string, data: UpdateAdminVenueRequest) {
    return prisma.venue.update({
      where: { id },
      data,
      include: {
        vendor: { select: { id: true, name: true, email: true } },
        _count: { select: { spaces: true } },
      },
    });
  },

  async deleteVenue(id: string) {
    return prisma.venue.delete({ where: { id } });
  },

  async findVendorApplications(filter: AdminListVendorApplicationsFilter) {
    const page = Math.max(1, filter.page ?? 1);
    const perPage = Math.min(100, Math.max(1, filter.per_page ?? 20));
    const skip = (page - 1) * perPage;

    const where: Prisma.VendorApplicationWhereInput = {
      ...(filter.status ? { status: filter.status } : {}),
      ...(filter.search?.trim()
        ? {
            OR: [
              {
                businessName: {
                  contains: filter.search.trim(),
                  mode: "insensitive",
                },
              },
              {
                venueName: {
                  contains: filter.search.trim(),
                  mode: "insensitive",
                },
              },
              { city: { contains: filter.search.trim(), mode: "insensitive" } },
              {
                user: {
                  name: { contains: filter.search.trim(), mode: "insensitive" },
                },
              },
              {
                user: {
                  email: {
                    contains: filter.search.trim(),
                    mode: "insensitive",
                  },
                },
              },
            ],
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      prisma.vendorApplication.findMany({
        where,
        orderBy: [{ status: "asc" }, { createdAt: "desc" }],
        skip,
        take: perPage,
        include: {
          user: {
            select: { id: true, name: true, email: true, role: true },
          },
        },
      }),
      prisma.vendorApplication.count({ where }),
    ]);

    return { items, total, page, perPage };
  },

  async findVendorApplicationById(id: string) {
    return prisma.vendorApplication.findUnique({
      where: { id },
      include: {
        user: {
          select: { id: true, name: true, email: true, role: true },
        },
      },
    });
  },

  async reviewVendorApplication(params: {
    id: string;
    adminId: string;
    status: "APPROVED" | "REJECTED";
    rejectionReason?: string;
  }) {
    return prisma.$transaction(async (tx) => {
      const updated = await tx.vendorApplication.update({
        where: { id: params.id },
        data: {
          status: params.status,
          rejectionReason:
            params.status === "REJECTED"
              ? (params.rejectionReason ?? null)
              : null,
          reviewedById: params.adminId,
          reviewedAt: new Date(),
        },
        include: {
          user: {
            select: { id: true, name: true, email: true, role: true },
          },
        },
      });

      if (params.status === "APPROVED") {
        if (updated.user.role === Role.USER) {
          await tx.user.update({
            where: { id: updated.userId },
            data: { role: Role.VENDOR },
          });
          updated.user.role = Role.VENDOR;
        }

        const existingVenue = await tx.venue.findFirst({
          where: {
            vendorId: updated.userId,
            name: updated.venueName,
          },
          select: { id: true },
        });

        if (!existingVenue) {
          await tx.venue.create({
            data: {
              vendorId: updated.userId,
              name: updated.venueName,
              city: updated.city,
              address: updated.address,
              description: updated.description,
              isVerified: true,
            },
          });
        }
      }

      return updated;
    });
  },
};
