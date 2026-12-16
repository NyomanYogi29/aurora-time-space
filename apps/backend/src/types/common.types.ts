import type { Prisma, prisma } from "@aurora/database";

/**
 * Authenticated actor identity used for ownership and RBAC checks across services.
 */
export interface AuthActor {
  id: string;
  role: string;
}

/**
 * Prisma client or interactive transaction client accepted by repository methods.
 */
export type DbClient = Prisma.TransactionClient | typeof prisma;
