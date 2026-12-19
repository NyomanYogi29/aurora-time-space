import {
  BookingStatus,
  Role,
  SpaceStatus,
  type Prisma,
} from "@aurora/database";
import type {
  UpdateAdminVenueRequest,
  UpdateAiConfigRequest,
} from "@aurora/types";
import type {
  AdminListSpacesFilter,
  AdminListTransactionsFilter,
  AdminListUsersFilter,
  AdminListVendorApplicationsFilter,
  AdminListVenuesFilter,
  AdminPaginationFilter,
} from "../types";

import { BaseRepository } from "./base.repository";

/**
 * Prisma-backed repository for admin moderation, analytics, users, venues, and AI configuration.
 */
export class AdminRepository extends BaseRepository {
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
      this.db.user.count(),
      this.db.user.count({ where: { role: Role.VENDOR } }),
      this.db.vendorApplication.count({ where: { status: "PENDING" } }),
      this.db.space.count({ where: { status: SpaceStatus.PENDING_REVIEW } }),
      this.db.space.count({ where: { status: SpaceStatus.APPROVED } }),
      this.db.booking.count(),
      this.db.booking.aggregate({
        where: {
          status: { in: [BookingStatus.CONFIRMED, BookingStatus.COMPLETED] },
        },
        _sum: { grandTotal: true },
      }),
      this.db.aiConversation.count(),
      this.db.aiGuardrailLog.count(),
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
  }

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
      this.db.space.findMany({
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
      this.db.space.count({ where }),
    ]);

    return { items, total, page, perPage };
  }

  async findSpaceById(id: string) {
    return this.db.space.findUnique({ where: { id }, select: { id: true } });
  }

  async moderateSpace(
    id: string,
    status: Extract<SpaceStatus, "APPROVED" | "REJECTED">,
  ) {
    return this.db.space.update({
      where: { id },
      data: { status },
      include: {
        venue: {
          select: { id: true, name: true, city: true, address: true },
        },
      },
    });
  }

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
              {
                email: { contains: filter.search.trim(), mode: "insensitive" },
              },
            ],
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      this.db.user.findMany({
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
      this.db.user.count({ where }),
    ]);

    return { items, total, page, perPage };
  }

  async findUserById(id: string) {
    return this.db.user.findUnique({ where: { id }, select: { id: true } });
  }

  async updateUserRole(id: string, role: Role) {
    return this.db.user.update({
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
  }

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
      this.db.booking.findMany({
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
      this.db.booking.count({ where }),
    ]);

    return { items, total, page, perPage };
  }

  async getActiveAiConfig() {
    return this.db.aiAgentConfig.findFirst({
      orderBy: { updatedAt: "desc" },
    });
  }

  async upsertAiConfig(data: UpdateAiConfigRequest) {
    const existing = await this.db.aiAgentConfig.findFirst({
      orderBy: { updatedAt: "desc" },
      select: { id: true },
    });

    if (existing) {
      return this.db.aiAgentConfig.update({
        where: { id: existing.id },
        data,
      });
    }

    return this.db.aiAgentConfig.create({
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
  }

  async findAiConversations(filter: AdminPaginationFilter) {
    const page = Math.max(1, filter.page ?? 1);
    const perPage = Math.min(100, Math.max(1, filter.per_page ?? 20));
    const skip = (page - 1) * perPage;

    const [items, total] = await Promise.all([
      this.db.aiConversation.findMany({
        orderBy: { updatedAt: "desc" },
        skip,
        take: perPage,
        include: {
          user: { select: { id: true, name: true, email: true } },
          _count: { select: { messages: true } },
        },
      }),
      this.db.aiConversation.count(),
    ]);

    return { items, total, page, perPage };
  }

  async findAiGuardrailLogs(filter: AdminPaginationFilter) {
    const page = Math.max(1, filter.page ?? 1);
    const perPage = Math.min(100, Math.max(1, filter.per_page ?? 20));
    const skip = (page - 1) * perPage;

    const [items, total] = await Promise.all([
      this.db.aiGuardrailLog.findMany({
        orderBy: { createdAt: "desc" },
        skip,
        take: perPage,
        include: {
          user: { select: { email: true } },
        },
      }),
      this.db.aiGuardrailLog.count(),
    ]);

    return { items, total, page, perPage };
  }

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
      this.db.venue.findMany({
        where,
        orderBy: [{ isVerified: "asc" }, { createdAt: "desc" }],
        skip,
        take: perPage,
        include: {
          vendor: { select: { id: true, name: true, email: true } },
          _count: { select: { spaces: true } },
        },
      }),
      this.db.venue.count({ where }),
    ]);

    return { items, total, page, perPage };
  }

  async findVenueById(id: string) {
    return this.db.venue.findUnique({ where: { id } });
  }

  async updateVenue(id: string, data: UpdateAdminVenueRequest) {
    return this.db.venue.update({
      where: { id },
      data,
      include: {
        vendor: { select: { id: true, name: true, email: true } },
        _count: { select: { spaces: true } },
      },
    });
  }

  async deleteVenue(id: string) {
    return this.db.venue.delete({ where: { id } });
  }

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
      this.db.vendorApplication.findMany({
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
      this.db.vendorApplication.count({ where }),
    ]);

    return { items, total, page, perPage };
  }

  async findVendorApplicationById(id: string) {
    return this.db.vendorApplication.findUnique({
      where: { id },
      include: {
        user: {
          select: { id: true, name: true, email: true, role: true },
        },
      },
    });
  }

  async reviewVendorApplication(params: {
    id: string;
    adminId: string;
    status: "APPROVED" | "REJECTED";
    rejectionReason?: string;
  }) {
    return this.db.$transaction(async (tx) => {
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
  }
}

export const adminRepository = new AdminRepository();
