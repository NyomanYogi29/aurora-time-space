import { prisma } from "@aurora/database";

export const profileRepository = {
  async findUserProfileById(userId: string) {
    return prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        emailVerified: true,
        image: true,
        role: true,
        phoneNumber: true,
        whatsappVerified: true,
        createdAt: true,
        accounts: {
          where: { providerId: "credential" },
          select: { id: true, password: true },
          take: 1,
        },
      },
    });
  },

  async findUserByPhoneNumber(phoneNumber: string) {
    return prisma.user.findUnique({
      where: { phoneNumber },
      select: { id: true },
    });
  },

  async findUserByEmail(email: string) {
    return prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });
  },

  async updateUserPhone(
    userId: string,
    phoneNumber: string,
    whatsappVerified: boolean,
  ) {
    return prisma.user.update({
      where: { id: userId },
      data: { phoneNumber, whatsappVerified },
      select: {
        id: true,
        phoneNumber: true,
        whatsappVerified: true,
      },
    });
  },

  async upsertChangeEmailOtp(
    userId: string,
    otp: string,
    expiresAt: Date,
  ) {
    const identifier = `change-email:${userId}`;
    await prisma.verification.deleteMany({
      where: { identifier },
    });

    return prisma.verification.create({
      data: {
        id: `ver-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        identifier,
        value: otp,
        expiresAt,
      },
    });
  },

  async findChangeEmailOtp(userId: string) {
    return prisma.verification.findFirst({
      where: { identifier: `change-email:${userId}` },
      orderBy: { createdAt: "desc" },
    });
  },

  async applyEmailChange(userId: string, newEmail: string) {
    return prisma.$transaction(async (tx) => {
      await tx.verification.deleteMany({
        where: { identifier: `change-email:${userId}` },
      });

      return tx.user.update({
        where: { id: userId },
        data: {
          email: newEmail,
          emailVerified: true,
        },
        select: {
          id: true,
          email: true,
          emailVerified: true,
        },
      });
    });
  },
};
