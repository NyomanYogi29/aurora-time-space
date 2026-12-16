import type { UserProfileDto } from "@aurora/types";

/**
 * Contract for user profile management and credential verification.
 */
export interface IProfileService {
  getMyProfile(userId: string): Promise<UserProfileDto>;
  updatePhone(userId: string, rawPhone: string): Promise<UserProfileDto>;
  sendChangeEmailOtp(userId: string): Promise<{ sentTo: string }>;
  changeEmailWithOtp(
    userId: string,
    otp: string,
    newEmailRaw: string,
  ): Promise<UserProfileDto>;
  setInitialPassword(
    userId: string,
    newPassword: string,
    headers: Headers,
  ): Promise<UserProfileDto>;
}
