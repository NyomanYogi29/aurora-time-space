import type {
  PresignVendorDocumentRequest,
  SubmitVendorApplicationRequest,
} from "@aurora/types";
import { ok } from "../lib/response";
import type { AuthContext } from "../middleware/authMiddleware";
import { getValidated } from "../middleware/validateMiddleware";
import type { IStorageService } from "../service/IStorageService";
import type { IVendorApplicationService } from "../service/IVendorApplicationService";
import { storageService } from "../service/storage.service";
import { vendorApplicationService } from "../service/vendorApplication.service";
import type { IVendorApplicationHandler } from "./IVendorApplicationHandler";

/**
 * HTTP handler for vendor application onboarding routes.
 */
export class VendorApplicationHandler implements IVendorApplicationHandler {
  constructor(
    private readonly service: IVendorApplicationService = vendorApplicationService,
    private readonly storage: IStorageService = storageService,
  ) {}

  getMyVendorApplication = async (c: AuthContext): Promise<Response> => {
    const user = c.get("user");
    const application = await this.service.getMyLatestApplication(user.id);
    return ok(c, application, "Vendor application fetched");
  };

  submitVendorApplication = async (c: AuthContext): Promise<Response> => {
    const user = c.get("user");
    const body = getValidated<SubmitVendorApplicationRequest>(c, "json");
    const created = await this.service.submitApplication(
      user.id,
      user.role ?? "USER",
      body,
    );
    return ok(c, created, "Pengajuan vendor berhasil dikirim", 201);
  };

  presignVendorDocument = async (c: AuthContext): Promise<Response> => {
    const user = c.get("user");
    const body = getValidated<PresignVendorDocumentRequest>(c, "json");
    const presigned = await this.storage.presignVendorDocumentUpload(
      user.id,
      body,
    );
    return ok(c, presigned, "Presigned upload URL generated");
  };
}

export const vendorApplicationHandler: IVendorApplicationHandler =
  new VendorApplicationHandler();

export const {
  getMyVendorApplication,
  submitVendorApplication,
  presignVendorDocument,
} = vendorApplicationHandler;
