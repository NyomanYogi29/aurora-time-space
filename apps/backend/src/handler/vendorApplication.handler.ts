import {
  presignVendorDocumentSchema,
  submitVendorApplicationSchema,
} from "@aurora/types";
import { ok } from "../lib/response";
import type { AuthContext } from "../middleware/authMiddleware";
import { storageService } from "../service/storage.service";
import { vendorApplicationService } from "../service/vendorApplication.service";

export const getMyVendorApplication = async (c: AuthContext) => {
  const user = c.get("user");
  const application = await vendorApplicationService.getMyLatestApplication(
    user.id,
  );
  return ok(c, application, "Vendor application fetched");
};

export const submitVendorApplication = async (c: AuthContext) => {
  const user = c.get("user");
  const body = submitVendorApplicationSchema.parse(await c.req.json());
  const created = await vendorApplicationService.submitApplication(
    user.id,
    user.role ?? "USER",
    body,
  );
  return ok(c, created, "Pengajuan vendor berhasil dikirim", 201);
};

export const presignVendorDocument = async (c: AuthContext) => {
  const user = c.get("user");
  const body = presignVendorDocumentSchema.parse(await c.req.json());
  const presigned = await storageService.presignVendorDocumentUpload(
    user.id,
    body,
  );
  return ok(c, presigned, "Presigned upload URL generated");
};
