import type {
  ChangeEmailWithOtpRequest,
  PresignSpaceImageRequest,
  SetInitialPasswordRequest,
  UpdateProfilePhoneRequest,
} from "@aurora/types";
import { ok } from "../lib/response";
import type { AuthContext } from "../middleware/authMiddleware";
import { getValidated } from "../middleware/validateMiddleware";
import type { IProfileService } from "../service/IProfileService";
import type { IStorageService } from "../service/IStorageService";
import { profileService } from "../service/profile.service";
import { storageService } from "../service/storage.service";
import type { IProfileHandler } from "./IProfileHandler";

/**
 * HTTP handler for user profile and credential routes.
 */
export class ProfileHandler implements IProfileHandler {
  constructor(
    private readonly service: IProfileService = profileService,
    private readonly storage: IStorageService = storageService,
  ) {}

  getMyProfile = async (c: AuthContext): Promise<Response> => {
    const user = c.get("user");
    const profile = await this.service.getMyProfile(user.id);
    return ok(c, profile, "Profil pengguna berhasil diambil");
  };

  updateProfilePhone = async (c: AuthContext): Promise<Response> => {
    const user = c.get("user");
    const { phoneNumber } = getValidated<UpdateProfilePhoneRequest>(c, "json");
    const updated = await this.service.updatePhone(user.id, phoneNumber);
    return ok(c, updated, "Nomor HP berhasil diperbarui");
  };

  sendChangeEmailOtp = async (c: AuthContext): Promise<Response> => {
    const user = c.get("user");
    const result = await this.service.sendChangeEmailOtp(user.id);
    return ok(c, result, "Kode verifikasi telah dikirim ke email lama Anda");
  };

  changeEmailWithOtp = async (c: AuthContext): Promise<Response> => {
    const user = c.get("user");
    const { otp, newEmail } = getValidated<ChangeEmailWithOtpRequest>(
      c,
      "json",
    );
    const updated = await this.service.changeEmailWithOtp(
      user.id,
      otp,
      newEmail,
    );
    return ok(c, updated, "Email berhasil diperbarui");
  };

  setInitialPassword = async (c: AuthContext): Promise<Response> => {
    const user = c.get("user");
    const { newPassword } = getValidated<SetInitialPasswordRequest>(c, "json");
    const updated = await this.service.setInitialPassword(
      user.id,
      newPassword,
      c.req.raw.headers,
    );
    return ok(c, updated, "Password berhasil dibuat");
  };

  presignProfileAvatar = async (c: AuthContext): Promise<Response> => {
    const user = c.get("user");
    const payload = getValidated<Omit<PresignSpaceImageRequest, "spaceId">>(
      c,
      "json",
    );
    const presigned = await this.storage.presignProfileAvatarUpload(
      user.id,
      payload,
    );
    return ok(c, presigned, "Presigned avatar upload URL generated");
  };
}

export const profileHandler: IProfileHandler = new ProfileHandler();

export const {
  getMyProfile,
  updateProfilePhone,
  sendChangeEmailOtp,
  changeEmailWithOtp,
  setInitialPassword,
  presignProfileAvatar,
} = profileHandler;
