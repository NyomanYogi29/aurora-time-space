import { prisma } from "@aurora/database";
import type { CreateVendorApplicationData } from "../types";
import type { IVendorApplicationRepository } from "./IVendorApplicationRepository";

/**
 * Prisma-backed repository for vendor applications.
 */
export class VendorApplicationRepository
  implements IVendorApplicationRepository
{
  constructor(private readonly db: typeof prisma = prisma) {}

  async findLatestByUserId(userId: string) {
    return this.db.vendorApplication.findFirst({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });
  }

  async findPendingByUserId(userId: string) {
    return this.db.vendorApplication.findFirst({
      where: { userId, status: "PENDING" },
    });
  }

  async create(data: CreateVendorApplicationData) {
    return this.db.vendorApplication.create({
      data: {
        userId: data.userId,
        businessName: data.businessName,
        venueName: data.venueName,
        ownershipType: data.ownershipType,
        city: data.city,
        address: data.address,
        googleMapsUrl: data.googleMapsUrl,
        phoneNumber: data.phoneNumber,
        description: data.description || null,
        proposalPdfUrl: data.proposalPdfUrl,
        ownershipProofUrl: data.ownershipProofUrl,
        agreedToTerms: data.agreedToTerms,
      },
    });
  }
}

export const vendorApplicationRepository: IVendorApplicationRepository =
  new VendorApplicationRepository();
