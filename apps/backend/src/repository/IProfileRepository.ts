import type { Verification } from "@aurora/database";
import type {
  ProfileUserRecord,
  UpdatedUserEmailRecord,
  UpdatedUserPhoneRecord,
} from "../types";

/**
 * Contract for user profile and email/phone verification database operations.
 */
export interface IProfileRepository {
  findUserProfileById(userId: string): Promise<ProfileUserRecord | null>;
  findUserByPhoneNumber(phoneNumber: string): Promise<{ id: string } | null>;
  findUserByEmail(email: string): Promise<{ id: string } | null>;
  updateUserPhone(
    userId: string,
    phoneNumber: string,
    whatsappVerified: boolean,
  ): Promise<UpdatedUserPhoneRecord>;
  upsertChangeEmailOtp(
    userId: string,
    otp: string,
    expiresAt: Date,
  ): Promise<Verification>;
  findChangeEmailOtp(userId: string): Promise<Verification | null>;
  applyEmailChange(
    userId: string,
    newEmail: string,
  ): Promise<UpdatedUserEmailRecord>;
}
