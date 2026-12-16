import { prisma } from "@aurora/database";
import type { IProfileRepository } from "./IProfileRepository";

/**
 * Prisma-backed repository for user profile and verification operations.
 */
export class ProfileRepository implements IProfileRepository {
  constructor(private readonly db: typeof prisma = prisma) {}
  async findUserProfileById(userId: string) {
    return this.db.user.findUnique({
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
  }

  async findUserByPhoneNumber(phoneNumber: string) {
    return this.db.user.findUnique({
      where: { phoneNumber },
      select: { id: true },
    });
  }

  async findUserByEmail(email: string) {
    return this.db.user.findUnique({
      where: { email },
      select: { id: true },
    });
  }

  async updateUserPhone(
    userId: string,
    phoneNumber: string,
    whatsappVerified: boolean,
  ) {
    return this.db.user.update({
      where: { id: userId },
      data: { phoneNumber, whatsappVerified },
      select: {
        id: true,
        phoneNumber: true,
        whatsappVerified: true,
      },
    });
  }

  async upsertChangeEmailOtp(
    userId: string,
    otp: string,
    expiresAt: Date,
  ) {
    const identifier = `change-email:${userId}`;
    await this.db.verification.deleteMany({
      where: { identifier },
    });

    return this.db.verification.create({
      data: {
        id: `ver-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        identifier,
        value: otp,
        expiresAt,
      },
    });
  }

  async findChangeEmailOtp(userId: string) {
    return this.db.verification.findFirst({
      where: { identifier: `change-email:${userId}` },
      orderBy: { createdAt: "desc" },
    });
  }

  async applyEmailChange(userId: string, newEmail: string) {
    return this.db.$transaction(async (tx) => {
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
  }
}

export const profileRepository: IProfileRepository = new ProfileRepository();
