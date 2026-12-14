import {
  presignVendorDocumentSchema,
  submitVendorApplicationSchema,
} from "@aurora/types";
import { Hono } from "hono";
import {
  getMyVendorApplication,
  presignVendorDocument,
  submitVendorApplication,
} from "../handler/vendorApplication.handler";
import type { AuthVariables } from "../middleware/authMiddleware";
import { validate } from "../middleware/validateMiddleware";

export const vendorApplicationRoute = new Hono<{ Variables: AuthVariables }>()
  .get("/me", getMyVendorApplication)
  .post(
    "/",
    validate("json", submitVendorApplicationSchema),
    submitVendorApplication,
  )
  .post(
    "/presign-document",
    validate("json", presignVendorDocumentSchema),
    presignVendorDocument,
  );
