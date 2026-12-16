import {
  createAddOnSchema,
  createMaintenanceSchema,
  createSpaceSchema,
  createVenueSchema,
  idParamSchema,
  maintenanceQuerySchema,
  presignSpaceImageSchema,
  spaceIdParamSchema,
  updateAddOnSchema,
  updateSpaceSchema,
  updateVenueSchema,
  vendorBookingsQuerySchema,
  verifyTicketSchema,
} from "@aurora/types";
import { Hono } from "hono";
import { container } from "../container";
import type { IVendorHandler } from "../handler/IVendorHandler";
import type { AuthVariables } from "../middleware/authMiddleware";
import { validate } from "../middleware/validateMiddleware";

export function createVendorRoute(
  handler: IVendorHandler = container.handlers.vendor,
) {
  return new Hono<{ Variables: AuthVariables }>()
    .get("/dashboard", handler.getVendorDashboard)
    .get("/venues", handler.getVendorVenues)
    .post("/venues", validate("json", createVenueSchema), handler.createVendorVenue)
    .patch(
      "/venues/:id",
      validate("param", idParamSchema),
      validate("json", updateVenueSchema),
      handler.updateVendorVenue,
    )
    .delete(
      "/venues/:id",
      validate("param", idParamSchema),
      handler.deleteVendorVenue,
    )
    .get("/spaces", handler.getVendorSpaces)
    .post("/spaces", validate("json", createSpaceSchema), handler.createVendorSpace)
    .patch(
      "/spaces/:id",
      validate("param", idParamSchema),
      validate("json", updateSpaceSchema),
      handler.updateVendorSpace,
    )
    .delete(
      "/spaces/:id",
      validate("param", idParamSchema),
      handler.deleteVendorSpace,
    )
    .post(
      "/spaces/:spaceId/add-ons",
      validate("param", spaceIdParamSchema),
      validate("json", createAddOnSchema),
      handler.createVendorAddOn,
    )
    .patch(
      "/add-ons/:id",
      validate("param", idParamSchema),
      validate("json", updateAddOnSchema),
      handler.updateVendorAddOn,
    )
    .delete(
      "/add-ons/:id",
      validate("param", idParamSchema),
      handler.deleteVendorAddOn,
    )
    .get(
      "/maintenance",
      validate("query", maintenanceQuerySchema),
      handler.getVendorMaintenance,
    )
    .post(
      "/maintenance",
      validate("json", createMaintenanceSchema),
      handler.createVendorMaintenance,
    )
    .delete(
      "/maintenance/:id",
      validate("param", idParamSchema),
      handler.deleteVendorMaintenance,
    )
    .get(
      "/bookings",
      validate("query", vendorBookingsQuerySchema),
      handler.getVendorBookings,
    )
    .post(
      "/bookings/verify-ticket",
      validate("json", verifyTicketSchema),
      handler.verifyVendorTicket,
    )
    .post(
      "/uploads/presign",
      validate("json", presignSpaceImageSchema),
      handler.presignVendorSpaceImage,
    );
}

export const vendorRoute = createVendorRoute();
