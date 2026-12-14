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
import { ok } from "../lib/response";
import type { AuthContext } from "../middleware/authMiddleware";
import { storageService } from "../service/storage.service";
import { vendorService } from "../service/vendor.service";

function toActor(c: AuthContext) {
  const user = c.get("user");
  return { id: user.id, role: String(user.role ?? "USER") };
}

export const getVendorDashboard = async (c: AuthContext) => {
  const user = c.get("user");
  const stats = await vendorService.getDashboard(user.id);
  return ok(c, stats, "Vendor dashboard stats fetched");
};

export const getVendorVenues = async (c: AuthContext) => {
  const user = c.get("user");
  const venues = await vendorService.listVenues(user.id);
  return ok(c, venues, "Vendor venues fetched");
};

export const createVendorVenue = async (c: AuthContext) => {
  const user = c.get("user");
  const body = createVenueSchema.parse(await c.req.json());
  const venue = await vendorService.createVenue(user.id, body);
  return ok(c, venue, "Venue created", 201);
};

export const updateVendorVenue = async (c: AuthContext) => {
  const { id } = idParamSchema.parse(c.req.param());
  const body = updateVenueSchema.parse(await c.req.json());
  const venue = await vendorService.updateVenue(id, toActor(c), body);
  return ok(c, venue, "Venue updated");
};

export const deleteVendorVenue = async (c: AuthContext) => {
  const { id } = idParamSchema.parse(c.req.param());
  const deleted = await vendorService.deleteVenue(id, toActor(c));
  return ok(c, deleted, "Venue deleted");
};

export const getVendorSpaces = async (c: AuthContext) => {
  const user = c.get("user");
  const spaces = await vendorService.listSpaces(user.id);
  return ok(c, spaces, "Vendor spaces fetched");
};

export const createVendorSpace = async (c: AuthContext) => {
  const body = createSpaceSchema.parse(await c.req.json());
  const space = await vendorService.createSpace(toActor(c), body);
  return ok(c, space, "Space created", 201);
};

export const updateVendorSpace = async (c: AuthContext) => {
  const { id } = idParamSchema.parse(c.req.param());
  const body = updateSpaceSchema.parse(await c.req.json());
  const space = await vendorService.updateSpace(id, toActor(c), body);
  return ok(c, space, "Space updated");
};

export const deleteVendorSpace = async (c: AuthContext) => {
  const { id } = idParamSchema.parse(c.req.param());
  const deleted = await vendorService.deleteSpace(id, toActor(c));
  return ok(c, deleted, "Space deleted");
};

export const createVendorAddOn = async (c: AuthContext) => {
  const { spaceId } = spaceIdParamSchema.parse(c.req.param());
  const body = createAddOnSchema.parse(await c.req.json());
  const addOn = await vendorService.createAddOn(spaceId, toActor(c), body);
  return ok(c, addOn, "Add-on created", 201);
};

export const updateVendorAddOn = async (c: AuthContext) => {
  const { id } = idParamSchema.parse(c.req.param());
  const body = updateAddOnSchema.parse(await c.req.json());
  const addOn = await vendorService.updateAddOn(id, toActor(c), body);
  return ok(c, addOn, "Add-on updated");
};

export const deleteVendorAddOn = async (c: AuthContext) => {
  const { id } = idParamSchema.parse(c.req.param());
  const deleted = await vendorService.deleteAddOn(id, toActor(c));
  return ok(c, deleted, "Add-on deleted");
};

export const getVendorMaintenance = async (c: AuthContext) => {
  const user = c.get("user");
  const { spaceId } = maintenanceQuerySchema.parse(c.req.query());
  const slots = await vendorService.listMaintenanceSlots(user.id, spaceId);
  return ok(c, slots, "Maintenance slots fetched");
};

export const createVendorMaintenance = async (c: AuthContext) => {
  const body = createMaintenanceSchema.parse(await c.req.json());
  const slot = await vendorService.createMaintenanceSlot(toActor(c), body);
  return ok(c, slot, "Maintenance slot created", 201);
};

export const deleteVendorMaintenance = async (c: AuthContext) => {
  const { id } = idParamSchema.parse(c.req.param());
  const deleted = await vendorService.deleteMaintenanceSlot(id, toActor(c));
  return ok(c, deleted, "Maintenance slot deleted");
};

export const getVendorBookings = async (c: AuthContext) => {
  const user = c.get("user");
  const { status } = vendorBookingsQuerySchema.parse(c.req.query());
  const bookings = await vendorService.listBookings(user.id, status);
  return ok(c, bookings, "Vendor bookings fetched");
};

export const verifyVendorTicket = async (c: AuthContext) => {
  const body = verifyTicketSchema.parse(await c.req.json());
  const ticket = await vendorService.verifyTicket(
    body.bookingCode,
    toActor(c),
  );
  return ok(c, ticket, "E-Ticket verified & checked in");
};

export const presignVendorSpaceImage = async (c: AuthContext) => {
  const body = presignSpaceImageSchema.parse(await c.req.json());
  const presigned = await storageService.presignSpaceImageUpload(
    toActor(c),
    body,
  );
  return ok(c, presigned, "Presigned upload URL generated");
};
