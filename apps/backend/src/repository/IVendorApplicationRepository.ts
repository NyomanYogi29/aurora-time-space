import type { VendorApplication } from "@aurora/database";
import type { CreateVendorApplicationData } from "../types";

/**
 * Contract for vendor application database operations.
 */
export interface IVendorApplicationRepository {
  findLatestByUserId(userId: string): Promise<VendorApplication | null>;
  findPendingByUserId(userId: string): Promise<VendorApplication | null>;
  create(data: CreateVendorApplicationData): Promise<VendorApplication>;
}
