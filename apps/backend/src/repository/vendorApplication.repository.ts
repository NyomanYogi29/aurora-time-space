import { prisma } from "@aurora/database";
import type { CreateVendorApplicationData } from "../types";

export const vendorApplicationRepository = {
  async findLatestByUserId(userId: string) {
    return prisma.vendorApplication.findFirst({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });
  },

  async findPendingByUserId(userId: string) {
    return prisma.vendorApplication.findFirst({
      where: { userId, status: "PENDING" },
    });
  },

  async create(data: CreateVendorApplicationData) {
    return prisma.vendorApplication.create({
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
  },
};
