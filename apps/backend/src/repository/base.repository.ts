import { prisma } from "@aurora/database";

/**
 * Base class for Prisma-backed repositories providing the shared database client.
 */
export abstract class BaseRepository {
  constructor(protected readonly db: typeof prisma = prisma) {}
}
