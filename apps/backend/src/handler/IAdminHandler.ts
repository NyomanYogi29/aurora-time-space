import type { AuthContext } from "../middleware/authMiddleware";

/**
 * HTTP handler contract for admin moderation, management, and AI config endpoints.
 */
export interface IAdminHandler {
  getAdminDashboard(c: AuthContext): Promise<Response>;
  getAdminSpaces(c: AuthContext): Promise<Response>;
  moderateAdminSpace(c: AuthContext): Promise<Response>;
  getAdminUsers(c: AuthContext): Promise<Response>;
  updateAdminUserRole(c: AuthContext): Promise<Response>;
  getAdminTransactions(c: AuthContext): Promise<Response>;
  getAdminAiConfig(c: AuthContext): Promise<Response>;
  updateAdminAiConfig(c: AuthContext): Promise<Response>;
  getAdminAiConversations(c: AuthContext): Promise<Response>;
  getAdminAiGuardrailLogs(c: AuthContext): Promise<Response>;
  getAdminVenues(c: AuthContext): Promise<Response>;
  updateAdminVenue(c: AuthContext): Promise<Response>;
  deleteAdminVenue(c: AuthContext): Promise<Response>;
  getAdminVendorApplications(c: AuthContext): Promise<Response>;
  reviewAdminVendorApplication(c: AuthContext): Promise<Response>;
}
