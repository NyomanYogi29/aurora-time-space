import { randomInt } from "node:crypto";
import type { UserProfileDto } from "@aurora/types";
import { auth } from "../lib/betterAuth";
import { ApiError } from "../lib/errors";
import type { IProfileRepository } from "../repository/IProfileRepository";
import { profileRepository } from "../repository/profile.repository";
import { normalizeIndonesianPhone } from "../utils/phone";
import type { IEmailService } from "./IEmailService";
import type { IProfileService } from "./IProfileService";
import { emailService } from "./email.service";

const CHANGE_EMAIL_OTP_TTL_MS = 10 * 60 * 1000;

/**
 * Service handling user profile reads, phone updates, email OTP changes, and password setup.
 */
export class ProfileService implements IProfileService {
  constructor(
    private readonly profileRepo: IProfileRepository = profileRepository,
    private readonly mailer: IEmailService = emailService,
  ) {}
  async getMyProfile(userId: string): Promise<UserProfileDto> {
    const user = await this.profileRepo.findUserProfileById(userId);
    if (!user) {
      throw new ApiError(404, "Pengguna tidak ditemukan", "USER_NOT_FOUND");
    }

    const hasPassword = Boolean(user.accounts[0]?.password);

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      emailVerified: user.emailVerified,
      image: user.image,
      role: user.role,
      phoneNumber: user.phoneNumber,
      whatsappVerified: user.whatsappVerified,
      hasPassword,
      createdAt: user.createdAt.toISOString(),
    };
  }

  async updatePhone(
    userId: string,
    rawPhone: string,
  ): Promise<UserProfileDto> {
    const normalized = normalizeIndonesianPhone(rawPhone);
    if (!normalized) {
      throw new ApiError(
        400,
        "Format nomor HP Indonesia tidak valid (contoh: 081234567890)",
        "INVALID_PHONE",
      );
    }

    const current = await this.profileRepo.findUserProfileById(userId);
    if (!current) {
      throw new ApiError(404, "Pengguna tidak ditemukan", "USER_NOT_FOUND");
    }

    const existingOwner =
      await this.profileRepo.findUserByPhoneNumber(normalized);
    if (existingOwner && existingOwner.id !== userId) {
      throw new ApiError(
        409,
        "Nomor HP ini sudah digunakan oleh akun lain.",
        "PHONE_ALREADY_USED",
      );
    }

    const isUnchanged = current.phoneNumber === normalized;
    await this.profileRepo.updateUserPhone(
      userId,
      normalized,
      isUnchanged ? current.whatsappVerified : false,
    );

    return this.getMyProfile(userId);
  }

  async sendChangeEmailOtp(userId: string): Promise<{ sentTo: string }> {
    const user = await this.profileRepo.findUserProfileById(userId);
    if (!user) {
      throw new ApiError(404, "Pengguna tidak ditemukan", "USER_NOT_FOUND");
    }

    const otp = String(randomInt(100000, 1000000));
    const expiresAt = new Date(Date.now() + CHANGE_EMAIL_OTP_TTL_MS);

    await this.profileRepo.upsertChangeEmailOtp(userId, otp, expiresAt);
    await this.mailer.sendVerificationOtpEmail({
      email: user.email,
      otp,
      type: "change-email",
    });

    return { sentTo: user.email };
  }

  async changeEmailWithOtp(
    userId: string,
    otp: string,
    newEmailRaw: string,
  ): Promise<UserProfileDto> {
    const newEmail = newEmailRaw.trim().toLowerCase();
    const current = await this.profileRepo.findUserProfileById(userId);
    if (!current) {
      throw new ApiError(404, "Pengguna tidak ditemukan", "USER_NOT_FOUND");
    }

    if (current.email.toLowerCase() === newEmail) {
      throw new ApiError(
        400,
        "Email baru tidak boleh sama dengan email saat ini.",
        "SAME_EMAIL",
      );
    }

    const existingOwner = await this.profileRepo.findUserByEmail(newEmail);
    if (existingOwner && existingOwner.id !== userId) {
      throw new ApiError(
        409,
        "Email ini sudah terdaftar pada akun lain.",
        "EMAIL_ALREADY_USED",
      );
    }

    const record = await this.profileRepo.findChangeEmailOtp(userId);
    if (!record) {
      throw new ApiError(
        400,
        "Kode verifikasi belum diminta atau sudah kedaluwarsa.",
        "OTP_NOT_FOUND",
      );
    }

    if (record.expiresAt <= new Date()) {
      throw new ApiError(
        400,
        "Kode verifikasi sudah kedaluwarsa. Silakan kirim ulang kode.",
        "OTP_EXPIRED",
      );
    }

    if (record.value !== otp.trim()) {
      throw new ApiError(400, "Kode verifikasi OTP tidak cocok.", "INVALID_OTP");
    }

    await this.profileRepo.applyEmailChange(userId, newEmail);
    return this.getMyProfile(userId);
  }

  async setInitialPassword(
    userId: string,
    newPassword: string,
    headers: Headers,
  ): Promise<UserProfileDto> {
    const profile = await this.getMyProfile(userId);
    if (profile.hasPassword) {
      throw new ApiError(
        400,
        "Akun Anda sudah memiliki password. Gunakan menu Ubah Password.",
        "PASSWORD_ALREADY_EXISTS",
      );
    }

    await auth.api.setPassword({
      body: { newPassword },
      headers,
    });

    return this.getMyProfile(userId);
  }
}

export const profileService: IProfileService = new ProfileService();
