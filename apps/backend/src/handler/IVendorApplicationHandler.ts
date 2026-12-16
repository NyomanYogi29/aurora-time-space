import type { AuthContext } from "../middleware/authMiddleware";

/**
 * HTTP handler contract for vendor application onboarding endpoints.
 */
export interface IVendorApplicationHandler {
  getMyVendorApplication(c: AuthContext): Promise<Response>;
  submitVendorApplication(c: AuthContext): Promise<Response>;
  presignVendorDocument(c: AuthContext): Promise<Response>;
}
