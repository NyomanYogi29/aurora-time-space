import type { AuthContext } from "../middleware/authMiddleware";

/**
 * HTTP handler contract for user profile and credential endpoints.
 */
export interface IProfileHandler {
  getMyProfile(c: AuthContext): Promise<Response>;
  updateProfilePhone(c: AuthContext): Promise<Response>;
  sendChangeEmailOtp(c: AuthContext): Promise<Response>;
  changeEmailWithOtp(c: AuthContext): Promise<Response>;
  setInitialPassword(c: AuthContext): Promise<Response>;
  presignProfileAvatar(c: AuthContext): Promise<Response>;
}
