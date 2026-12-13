import type {
  AllowedSpaceImageMime,
  ChangeEmailWithOtpRequest,
  PresignSpaceImageResponse,
  SetInitialPasswordRequest,
  UpdateProfilePhoneRequest,
  UserProfileDto,
} from "@aurora/types";
import { api } from "@/lib/axios";

export const profileService = {
  async getMyProfile(): Promise<UserProfileDto> {
    const res = await api.get<UserProfileDto>("/api/profile");
    return res.data;
  },

  async updatePhone(
    payload: UpdateProfilePhoneRequest,
  ): Promise<UserProfileDto> {
    const res = await api.patch<UserProfileDto>("/api/profile/phone", payload);
    return res.data;
  },

  async sendChangeEmailOtp(): Promise<{ sentTo: string }> {
    const res = await api.post<{ sentTo: string }>(
      "/api/profile/email/send-otp",
    );
    return res.data;
  },

  async changeEmailWithOtp(
    payload: ChangeEmailWithOtpRequest,
  ): Promise<UserProfileDto> {
    const res = await api.post<UserProfileDto>(
      "/api/profile/email/change",
      payload,
    );
    return res.data;
  },

  async setInitialPassword(
    payload: SetInitialPasswordRequest,
  ): Promise<UserProfileDto> {
    const res = await api.post<UserProfileDto>(
      "/api/profile/password/set",
      payload,
    );
    return res.data;
  },

  async presignAvatar(payload: {
    fileName: string;
    contentType: AllowedSpaceImageMime;
    fileSize: number;
  }): Promise<PresignSpaceImageResponse> {
    const res = await api.post<PresignSpaceImageResponse>(
      "/api/profile/avatar/presign",
      payload,
    );
    return res.data;
  },
};
