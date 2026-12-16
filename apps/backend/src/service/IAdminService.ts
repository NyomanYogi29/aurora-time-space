import type { AdminService } from "./admin.service";

/**
 * Contract for admin business logic.
 */
export type IAdminService = {
  [K in keyof AdminService]: AdminService[K];
};
