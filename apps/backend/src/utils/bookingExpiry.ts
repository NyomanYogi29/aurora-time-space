import { BookingStatus, PaymentStatus, prisma } from "@aurora/database";
import type { Prisma } from "@aurora/database";

type DbClient = Prisma.TransactionClient | typeof prisma;

/**
 * Marks stale `LOCKED` or `PENDING_PAYMENT` bookings whose `lockedUntil`
 * has passed as `EXPIRED`, releasing their slots and expiring pending payments.
 */
export async function expireStaleLockedBookings(
  spaceId?: string,
  db: DbClient = prisma,
): Promise<number> {
  const now = new Date();

  const staleBookings = await db.booking.findMany({
    where: {
      ...(spaceId ? { spaceId } : {}),
      status: {
        in: [BookingStatus.LOCKED, BookingStatus.PENDING_PAYMENT],
      },
      lockedUntil: {
        lt: now,
      },
    },
    select: { id: true },
  });

  if (staleBookings.length === 0) {
    return 0;
  }

  const staleIds = staleBookings.map((b) => b.id);

  await db.booking.updateMany({
    where: { id: { in: staleIds } },
    data: { status: BookingStatus.EXPIRED },
  });

  await db.payment.updateMany({
    where: {
      bookingId: { in: staleIds },
      status: PaymentStatus.PENDING,
    },
    data: { status: PaymentStatus.EXPIRED },
  });

  return staleIds.length;
}
