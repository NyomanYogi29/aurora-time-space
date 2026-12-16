import type { AdminRepository } from "./admin.repository";

/**
 * Contract for admin database operations.
 */
export type IAdminRepository = {
  [K in keyof AdminRepository]: AdminRepository[K];
};
