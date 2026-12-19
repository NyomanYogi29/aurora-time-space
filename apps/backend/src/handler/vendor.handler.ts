import type { BookingStatus } from "@aurora/database";
import type {
  CreateAddOnRequest,
  CreateMaintenanceSlotRequest,
  CreateSpaceRequest,
  CreateVenueRequest,
  PresignSpaceImageRequest,
  UpdateAddOnRequest,
  UpdateSpaceRequest,
  UpdateVenueRequest,
  VerifyTicketRequest,
} from "@aurora/types";
import { ok } from "../lib/response";
import type { AuthContext } from "../middleware/authMiddleware";
import { getValidated } from "../middleware/validateMiddleware";
import type { IStorageService } from "../service/IStorageService";
import type { IVendorService } from "../service/IVendorService";
import { storageService } from "../service/storage.service";
import { vendorService } from "../service/vendor.service";
import { toActor } from "../utils/auth";
import type { IVendorHandler } from "./IVendorHandler";

/**
 * HTTP handler for vendor routes.
 */
export class VendorHandler implements IVendorHandler {
  constructor(
    private readonly service: IVendorService = vendorService,
    private readonly storage: IStorageService = storageService,
  ) {}

  getVendorDashboard = async (c: AuthContext): Promise<Response> => {
    const user = c.get("user");
    const stats = await this.service.getDashboard(user.id);
    return ok(c, stats, "Vendor dashboard stats fetched");
  };

  getVendorVenues = async (c: AuthContext): Promise<Response> => {
    const user = c.get("user");
    const venues = await this.service.listVenues(user.id);
    return ok(c, venues, "Vendor venues fetched");
  };

  createVendorVenue = async (c: AuthContext): Promise<Response> => {
    const user = c.get("user");
    const body = getValidated<CreateVenueRequest>(c, "json");
    const venue = await this.service.createVenue(user.id, body);
    return ok(c, venue, "Venue created", 201);
  };

  updateVendorVenue = async (c: AuthContext): Promise<Response> => {
    const { id } = getValidated<{ id: string }>(c, "param");
    const body = getValidated<UpdateVenueRequest>(c, "json");
    const venue = await this.service.updateVenue(id, toActor(c), body);
    return ok(c, venue, "Venue updated");
  };

  deleteVendorVenue = async (c: AuthContext): Promise<Response> => {
    const { id } = getValidated<{ id: string }>(c, "param");
    const deleted = await this.service.deleteVenue(id, toActor(c));
    return ok(c, deleted, "Venue deleted");
  };

  getVendorSpaces = async (c: AuthContext): Promise<Response> => {
    const user = c.get("user");
    const spaces = await this.service.listSpaces(user.id);
    return ok(c, spaces, "Vendor spaces fetched");
  };

  createVendorSpace = async (c: AuthContext): Promise<Response> => {
    const body = getValidated<CreateSpaceRequest>(c, "json");
    const space = await this.service.createSpace(toActor(c), body);
    return ok(c, space, "Space created", 201);
  };

  updateVendorSpace = async (c: AuthContext): Promise<Response> => {
    const { id } = getValidated<{ id: string }>(c, "param");
    const body = getValidated<UpdateSpaceRequest>(c, "json");
    const space = await this.service.updateSpace(id, toActor(c), body);
    return ok(c, space, "Space updated");
  };

  deleteVendorSpace = async (c: AuthContext): Promise<Response> => {
    const { id } = getValidated<{ id: string }>(c, "param");
    const deleted = await this.service.deleteSpace(id, toActor(c));
    return ok(c, deleted, "Space deleted");
  };

  createVendorAddOn = async (c: AuthContext): Promise<Response> => {
    const { spaceId } = getValidated<{ spaceId: string }>(c, "param");
    const body = getValidated<CreateAddOnRequest>(c, "json");
    const addOn = await this.service.createAddOn(spaceId, toActor(c), body);
    return ok(c, addOn, "Add-on created", 201);
  };

  updateVendorAddOn = async (c: AuthContext): Promise<Response> => {
    const { id } = getValidated<{ id: string }>(c, "param");
    const body = getValidated<UpdateAddOnRequest>(c, "json");
    const addOn = await this.service.updateAddOn(id, toActor(c), body);
    return ok(c, addOn, "Add-on updated");
  };

  deleteVendorAddOn = async (c: AuthContext): Promise<Response> => {
    const { id } = getValidated<{ id: string }>(c, "param");
    const deleted = await this.service.deleteAddOn(id, toActor(c));
    return ok(c, deleted, "Add-on deleted");
  };

  getVendorMaintenance = async (c: AuthContext): Promise<Response> => {
    const user = c.get("user");
    const { spaceId } = getValidated<{ spaceId?: string }>(c, "query");
    const slots = await this.service.listMaintenanceSlots(user.id, spaceId);
    return ok(c, slots, "Maintenance slots fetched");
  };

  createVendorMaintenance = async (c: AuthContext): Promise<Response> => {
    const body = getValidated<CreateMaintenanceSlotRequest>(c, "json");
    const slot = await this.service.createMaintenanceSlot(toActor(c), body);
    return ok(c, slot, "Maintenance slot created", 201);
  };

  deleteVendorMaintenance = async (c: AuthContext): Promise<Response> => {
    const { id } = getValidated<{ id: string }>(c, "param");
    const deleted = await this.service.deleteMaintenanceSlot(id, toActor(c));
    return ok(c, deleted, "Maintenance slot deleted");
  };

  getVendorBookings = async (c: AuthContext): Promise<Response> => {
    const user = c.get("user");
    const { status } = getValidated<{ status?: BookingStatus }>(c, "query");
    const bookings = await this.service.listBookings(user.id, status);
    return ok(c, bookings, "Vendor bookings fetched");
  };

  verifyVendorTicket = async (c: AuthContext): Promise<Response> => {
    const body = getValidated<VerifyTicketRequest>(c, "json");
    const ticket = await this.service.verifyTicket(
      body.bookingCode,
      toActor(c),
    );
    return ok(c, ticket, "E-Ticket verified & checked in");
  };

  presignVendorSpaceImage = async (c: AuthContext): Promise<Response> => {
    const body = getValidated<PresignSpaceImageRequest>(c, "json");
    const presigned = await this.storage.presignSpaceImageUpload(
      toActor(c),
      body,
    );
    return ok(c, presigned, "Presigned upload URL generated");
  };
}

export const vendorHandler: IVendorHandler = new VendorHandler();

export const {
  getVendorDashboard,
  getVendorVenues,
  createVendorVenue,
  updateVendorVenue,
  deleteVendorVenue,
  getVendorSpaces,
  createVendorSpace,
  updateVendorSpace,
  deleteVendorSpace,
  createVendorAddOn,
  updateVendorAddOn,
  deleteVendorAddOn,
  getVendorMaintenance,
  createVendorMaintenance,
  deleteVendorMaintenance,
  getVendorBookings,
  verifyVendorTicket,
  presignVendorSpaceImage,
} = vendorHandler;
