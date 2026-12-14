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
import {
  createVendorAddOn,
  createVendorMaintenance,
  createVendorSpace,
  createVendorVenue,
  deleteVendorAddOn,
  deleteVendorMaintenance,
  deleteVendorSpace,
  deleteVendorVenue,
  getVendorBookings,
  getVendorDashboard,
  getVendorMaintenance,
  getVendorSpaces,
  getVendorVenues,
  presignVendorSpaceImage,
  updateVendorAddOn,
  updateVendorSpace,
  updateVendorVenue,
  verifyVendorTicket,
} from "../handler/vendor.handler";
import type { AuthVariables } from "../middleware/authMiddleware";
import { validate } from "../middleware/validateMiddleware";

export const vendorRoute = new Hono<{ Variables: AuthVariables }>()
  .get("/dashboard", getVendorDashboard)
  .get("/venues", getVendorVenues)
  .post("/venues", validate("json", createVenueSchema), createVendorVenue)
  .patch(
    "/venues/:id",
    validate("param", idParamSchema),
    validate("json", updateVenueSchema),
    updateVendorVenue,
  )
  .delete("/venues/:id", validate("param", idParamSchema), deleteVendorVenue)
  .get("/spaces", getVendorSpaces)
  .post("/spaces", validate("json", createSpaceSchema), createVendorSpace)
  .patch(
    "/spaces/:id",
    validate("param", idParamSchema),
    validate("json", updateSpaceSchema),
    updateVendorSpace,
  )
  .delete("/spaces/:id", validate("param", idParamSchema), deleteVendorSpace)
  .post(
    "/spaces/:spaceId/add-ons",
    validate("param", spaceIdParamSchema),
    validate("json", createAddOnSchema),
    createVendorAddOn,
  )
  .patch(
    "/add-ons/:id",
    validate("param", idParamSchema),
    validate("json", updateAddOnSchema),
    updateVendorAddOn,
  )
  .delete("/add-ons/:id", validate("param", idParamSchema), deleteVendorAddOn)
  .get(
    "/maintenance",
    validate("query", maintenanceQuerySchema),
    getVendorMaintenance,
  )
  .post(
    "/maintenance",
    validate("json", createMaintenanceSchema),
    createVendorMaintenance,
  )
  .delete(
    "/maintenance/:id",
    validate("param", idParamSchema),
    deleteVendorMaintenance,
  )
  .get(
    "/bookings",
    validate("query", vendorBookingsQuerySchema),
    getVendorBookings,
  )
  .post(
    "/bookings/verify-ticket",
    validate("json", verifyTicketSchema),
    verifyVendorTicket,
  )
  .post(
    "/uploads/presign",
    validate("json", presignSpaceImageSchema),
    presignVendorSpaceImage,
  );
