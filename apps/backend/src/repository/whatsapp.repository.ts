import { prisma, type Prisma } from "@aurora/database";

type DbClient = Prisma.TransactionClient | typeof prisma;

export const whatsappRepository = {
  async findUserById(userId: string, db: DbClient = prisma) {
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
  },

  async findUserByPhoneNumber(phoneNumber: string, db: DbClient = prisma) {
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
  },

  async createRegistrationToken(
    data: {
      phoneNumber: string;
      token: string;
      expiresAt: Date;
    },
    db: DbClient = prisma,
  ) {
    return db.waRegistrationToken.create({
      data: {
        phoneNumber: data.phoneNumber,
        token: data.token,
        expiresAt: data.expiresAt,
      },
    });
  },

  async findRegistrationToken(token: string, db: DbClient = prisma) {
    return db.waRegistrationToken.findUnique({
      where: { token },
    });
  },

  async markRegistrationTokenUsed(
    tokenId: string,
    usedAt: Date,
    db: DbClient = prisma,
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
  },

  async linkUserWhatsApp(
    userId: string,
    phoneNumber: string,
    db: DbClient = prisma,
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
  },
};
