import {
  presignVendorDocumentSchema,
  submitVendorApplicationSchema,
} from "@aurora/types";
import { Hono } from "hono";
import { container } from "../container";
import type { IVendorApplicationHandler } from "../handler/IVendorApplicationHandler";
import type { AuthVariables } from "../middleware/authMiddleware";
import { validate } from "../middleware/validateMiddleware";

export function createVendorApplicationRoute(
  handler: IVendorApplicationHandler = container.handlers.vendorApplication,
) {
  return new Hono<{ Variables: AuthVariables }>()
    .get("/me", handler.getMyVendorApplication)
    .post(
      "/",
      validate("json", submitVendorApplicationSchema),
      handler.submitVendorApplication,
    )
    .post(
      "/presign-document",
      validate("json", presignVendorDocumentSchema),
      handler.presignVendorDocument,
    );
}

export const vendorApplicationRoute = createVendorApplicationRoute();
