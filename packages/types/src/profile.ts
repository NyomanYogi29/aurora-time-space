import type { UserRole } from "./common";

export interface UserProfileDto {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  image: string | null;
  role: UserRole;
  phoneNumber: string | null;
  whatsappVerified: boolean;
  hasPassword: boolean;
  createdAt: string;
}

export interface UpdateProfilePhoneRequest {
  phoneNumber: string;
}

export interface ChangeEmailWithOtpRequest {
  otp: string;
  newEmail: string;
}

export interface SetInitialPasswordRequest {
  newPassword: string;
}
