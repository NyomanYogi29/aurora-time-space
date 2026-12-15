import { prisma, type Prisma } from "@aurora/database";

/**
 * Thin wrapper around `prisma.$transaction` so services can be unit-tested
 * without triggering Prisma 7 Proxy/Neon WebSocket connections.
 */
export const dbTransaction = {
  run<T>(fn: (tx: Prisma.TransactionClient) => Promise<T>): Promise<T> {
    return prisma.$transaction(fn);
  },
};
