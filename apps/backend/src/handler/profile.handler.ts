import {
  changeEmailWithOtpSchema,
  presignAvatarSchema,
  setInitialPasswordSchema,
  updateProfilePhoneSchema,
} from "@aurora/types";
import { ok } from "../lib/response";
import type { AuthContext } from "../middleware/authMiddleware";
import { profileService } from "../service/profile.service";
import { storageService } from "../service/storage.service";

export const getMyProfile = async (c: AuthContext) => {
  const user = c.get("user");
  const profile = await profileService.getMyProfile(user.id);
  return ok(c, profile, "Profil pengguna berhasil diambil");
};

export const updateProfilePhone = async (c: AuthContext) => {
  const user = c.get("user");
  const { phoneNumber } = updateProfilePhoneSchema.parse(await c.req.json());
  const updated = await profileService.updatePhone(user.id, phoneNumber);
  return ok(c, updated, "Nomor HP berhasil diperbarui");
};

export const sendChangeEmailOtp = async (c: AuthContext) => {
  const user = c.get("user");
  const result = await profileService.sendChangeEmailOtp(user.id);
  return ok(c, result, "Kode verifikasi telah dikirim ke email lama Anda");
};

export const changeEmailWithOtp = async (c: AuthContext) => {
  const user = c.get("user");
  const { otp, newEmail } = changeEmailWithOtpSchema.parse(await c.req.json());
  const updated = await profileService.changeEmailWithOtp(
    user.id,
    otp,
    newEmail,
  );
  return ok(c, updated, "Email berhasil diperbarui");
};

export const setInitialPassword = async (c: AuthContext) => {
  const user = c.get("user");
  const { newPassword } = setInitialPasswordSchema.parse(await c.req.json());
  const updated = await profileService.setInitialPassword(
    user.id,
    newPassword,
    c.req.raw.headers,
  );
  return ok(c, updated, "Password berhasil dibuat");
};

export const presignProfileAvatar = async (c: AuthContext) => {
  const user = c.get("user");
  const payload = presignAvatarSchema.parse(await c.req.json());
  const presigned = await storageService.presignProfileAvatarUpload(
    user.id,
    payload,
  );
  return ok(c, presigned, "Presigned avatar upload URL generated");
};
