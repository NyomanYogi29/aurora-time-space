import { Role } from "@aurora/database";
import type {
  SubmitVendorApplicationRequest,
  VendorApplicationDto,
} from "@aurora/types";
import { ApiError } from "../lib/errors";
import type { IVendorApplicationRepository } from "../repository/IVendorApplicationRepository";
import { vendorApplicationRepository } from "../repository/vendorApplication.repository";
import type { IVendorApplicationService } from "./IVendorApplicationService";

function toDto(row: {
  id: string;
  userId: string;
  businessName: string;
  venueName: string;
  ownershipType: "OWNER" | "MANAGER";
  city: string;
  address: string;
  googleMapsUrl: string | null;
  phoneNumber: string;
  description: string | null;
  proposalPdfUrl: string | null;
  ownershipProofUrl: string | null;
  agreedToTerms: boolean;
  status: "PENDING" | "APPROVED" | "REJECTED";
  rejectionReason: string | null;
  reviewedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}): VendorApplicationDto {
  return {
    id: row.id,
    userId: row.userId,
    businessName: row.businessName,
    venueName: row.venueName,
    ownershipType: row.ownershipType,
    city: row.city,
    address: row.address,
    googleMapsUrl: row.googleMapsUrl,
    phoneNumber: row.phoneNumber,
    description: row.description,
    proposalPdfUrl: row.proposalPdfUrl,
    ownershipProofUrl: row.ownershipProofUrl,
    agreedToTerms: row.agreedToTerms,
    status: row.status,
    rejectionReason: row.rejectionReason,
    reviewedAt: row.reviewedAt ? row.reviewedAt.toISOString() : null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

/**
 * Service handling vendor onboarding applications.
 */
export class VendorApplicationService implements IVendorApplicationService {
  constructor(
    private readonly applicationRepo: IVendorApplicationRepository = vendorApplicationRepository,
  ) {}

  async getMyLatestApplication(
    userId: string,
  ): Promise<VendorApplicationDto | null> {
    const application =
      await this.applicationRepo.findLatestByUserId(userId);
    return application ? toDto(application) : null;
  }

  async submitApplication(
    userId: string,
    userRole: string,
    input: SubmitVendorApplicationRequest,
  ): Promise<VendorApplicationDto> {
    const normalizedRole = userRole.toUpperCase();
    if (normalizedRole === Role.VENDOR || normalizedRole === Role.ADMIN) {
      throw new ApiError(
        400,
        "Akun Anda sudah memiliki akses Vendor",
        "ALREADY_VENDOR",
      );
    }

    const existingPending =
      await this.applicationRepo.findPendingByUserId(userId);
    if (existingPending) {
      throw new ApiError(
        409,
        "Pengajuan vendor Anda sedang menunggu persetujuan admin",
        "PENDING_APPLICATION_EXISTS",
      );
    }

    const created = await this.applicationRepo.create({
      userId,
      businessName: input.businessName,
      venueName: input.venueName,
      ownershipType: input.ownershipType,
      city: input.city,
      address: input.address,
      googleMapsUrl: input.googleMapsUrl,
      phoneNumber: input.phoneNumber,
      description: input.description,
      proposalPdfUrl: input.proposalPdfUrl,
      ownershipProofUrl: input.ownershipProofUrl,
      agreedToTerms: input.agreedToTerms,
    });

    return toDto(created);
  }
}

export const vendorApplicationService: IVendorApplicationService =
  new VendorApplicationService();
