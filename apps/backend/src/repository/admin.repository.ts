import {
  BookingStatus,
  prisma,
  Role,
  SpaceStatus,
  type Prisma,
} from "@aurora/database";
import type { UpdateAiConfigRequest } from "@aurora/types";
import type {
  AdminListSpacesFilter,
  AdminListTransactionsFilter,
  AdminListUsersFilter,
  AdminPaginationFilter,
} from "../types";

export const adminRepository = {
  async getDashboardStats() {
    const [
      totalUsers,
      totalVendors,
      pendingSpaces,
      approvedSpaces,
      totalBookings,
      gmvAgg,
      totalAiConversations,
      totalGuardrailBlocks,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { role: Role.VENDOR } }),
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
};
