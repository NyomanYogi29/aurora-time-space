import type { Prisma, WaRegistrationToken } from "@aurora/database";
import type {
  CreateWhatsAppRegistrationTokenData,
  DbClient,
  LinkedWhatsAppUserRecord,
  WhatsAppUserRecord,
} from "../types";

/**
 * Contract for WhatsApp user linking and registration token database operations.
 */
export interface IWhatsAppRepository {
  findUserById(
    userId: string,
    db?: DbClient,
  ): Promise<WhatsAppUserRecord | null>;
  findUserByPhoneNumber(
    phoneNumber: string,
    db?: DbClient,
  ): Promise<WhatsAppUserRecord | null>;
  createRegistrationToken(
    data: CreateWhatsAppRegistrationTokenData,
    db?: DbClient,
  ): Promise<WaRegistrationToken>;
  findRegistrationToken(
    token: string,
    db?: DbClient,
  ): Promise<WaRegistrationToken | null>;
  markRegistrationTokenUsed(
    tokenId: string,
    usedAt: Date,
    db?: DbClient,
  ): Promise<Prisma.BatchPayload>;
  linkUserWhatsApp(
    userId: string,
    phoneNumber: string,
    db?: DbClient,
  ): Promise<LinkedWhatsAppUserRecord>;
}
