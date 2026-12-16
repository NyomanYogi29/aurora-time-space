import { prisma } from "@aurora/database";
import type { CreateWhatsAppRegistrationTokenData, DbClient } from "../types";
import type { IWhatsAppRepository } from "./IWhatsAppRepository";

/**
 * Prisma-backed repository for WhatsApp linking and registration tokens.
 */
export class WhatsAppRepository implements IWhatsAppRepository {
  constructor(private readonly db: typeof prisma = prisma) {}

  async findUserById(userId: string, db: DbClient = this.db) {
    return db.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        phoneNumber: true,
        whatsappVerified: true,
      },
    });
  }

  async findUserByPhoneNumber(phoneNumber: string, db: DbClient = this.db) {
    return db.user.findUnique({
      where: { phoneNumber },
      select: {
        id: true,
        name: true,
        email: true,
        phoneNumber: true,
        whatsappVerified: true,
      },
    });
  }

  async createRegistrationToken(
    data: CreateWhatsAppRegistrationTokenData,
    db: DbClient = this.db,
  ) {
    return db.waRegistrationToken.create({
      data: {
        phoneNumber: data.phoneNumber,
        token: data.token,
        expiresAt: data.expiresAt,
      },
    });
  }

  async findRegistrationToken(token: string, db: DbClient = this.db) {
    return db.waRegistrationToken.findUnique({
      where: { token },
    });
  }

  async markRegistrationTokenUsed(
    tokenId: string,
    usedAt: Date,
    db: DbClient = this.db,
  ) {
    return db.waRegistrationToken.updateMany({
      where: {
        id: tokenId,
        usedAt: null,
      },
      data: {
        usedAt,
      },
    });
  }

  async linkUserWhatsApp(
    userId: string,
    phoneNumber: string,
    db: DbClient = this.db,
  ) {
    return db.user.update({
      where: { id: userId },
      data: {
        phoneNumber,
        whatsappVerified: true,
      },
      select: {
        id: true,
        name: true,
        phoneNumber: true,
        whatsappVerified: true,
      },
    });
  }
}

export const whatsappRepository: IWhatsAppRepository = new WhatsAppRepository();
