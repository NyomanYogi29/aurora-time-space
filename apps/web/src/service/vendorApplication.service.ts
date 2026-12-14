import type {
  PresignSpaceImageResponse,
  PresignVendorDocumentRequest,
  SubmitVendorApplicationRequest,
  VendorApplicationDto,
} from "@aurora/types";
import { api } from "@/lib/axios";

export const vendorApplicationService = {
  async getMyApplication(): Promise<VendorApplicationDto | null> {
    const res = await api.get<VendorApplicationDto | null>(
      "/api/vendor-applications/me",
    );
    return res.data;
  },

  async presignDocument(
    payload: PresignVendorDocumentRequest,
  ): Promise<PresignSpaceImageResponse> {
    const res = await api.post<PresignSpaceImageResponse>(
      "/api/vendor-applications/presign-document",
      payload,
    );
    return res.data;
  },

  async submitApplication(
    payload: SubmitVendorApplicationRequest,
  ): Promise<VendorApplicationDto> {
    const res = await api.post<VendorApplicationDto>(
      "/api/vendor-applications",
      payload,
    );
    return res.data;
  },
};
