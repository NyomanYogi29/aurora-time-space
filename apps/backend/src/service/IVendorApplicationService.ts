import type {
  SubmitVendorApplicationRequest,
  VendorApplicationDto,
} from "@aurora/types";

/**
 * Contract for vendor application business logic.
 */
export interface IVendorApplicationService {
  getMyLatestApplication(userId: string): Promise<VendorApplicationDto | null>;
  submitApplication(
    userId: string,
    userRole: string,
    input: SubmitVendorApplicationRequest,
  ): Promise<VendorApplicationDto>;
}
