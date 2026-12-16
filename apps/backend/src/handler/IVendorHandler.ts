import type { AuthContext } from "../middleware/authMiddleware";

/**
 * HTTP handler contract for vendor endpoints.
 */
export interface IVendorHandler {
  getVendorDashboard(c: AuthContext): Promise<Response>;
  getVendorVenues(c: AuthContext): Promise<Response>;
  createVendorVenue(c: AuthContext): Promise<Response>;
  updateVendorVenue(c: AuthContext): Promise<Response>;
  deleteVendorVenue(c: AuthContext): Promise<Response>;
  getVendorSpaces(c: AuthContext): Promise<Response>;
  createVendorSpace(c: AuthContext): Promise<Response>;
  updateVendorSpace(c: AuthContext): Promise<Response>;
  deleteVendorSpace(c: AuthContext): Promise<Response>;
  createVendorAddOn(c: AuthContext): Promise<Response>;
  updateVendorAddOn(c: AuthContext): Promise<Response>;
  deleteVendorAddOn(c: AuthContext): Promise<Response>;
  getVendorMaintenance(c: AuthContext): Promise<Response>;
  createVendorMaintenance(c: AuthContext): Promise<Response>;
  deleteVendorMaintenance(c: AuthContext): Promise<Response>;
  getVendorBookings(c: AuthContext): Promise<Response>;
  verifyVendorTicket(c: AuthContext): Promise<Response>;
  presignVendorSpaceImage(c: AuthContext): Promise<Response>;
}
