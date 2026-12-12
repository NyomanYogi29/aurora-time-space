import { BookingStatus, PaymentStatus, prisma } from "../../src/index";
import type { SeededUsers } from "./users";

interface SeedReviewBookingInput {
  bookingId: string;
  bookingCode: string;
  spaceSlug: string;
  userId: string;
  bookingDate: Date;
  startTime: string;
  endTime: string;
  rating: number;
  comment: string;
}

export async function seedBookingsAndReviews(users: SeededUsers): Promise<void> {
  const entries: SeedReviewBookingInput[] = [
    {
      bookingId: "seed-booking-1",
      bookingCode: "ATS-20261201-1001",
      spaceSlug: "renon-executive-boardroom",
      userId: users.customerId,
      bookingDate: new Date("2026-12-01T00:00:00.000Z"),
      startTime: "09:00",
      endTime: "11:00",
      rating: 5,
      comment:
        "Ruang rapat sangat nyaman, kedap suara, dan layar presentasi 4K langsung siap pakai.",
    },
    {
      bookingId: "seed-booking-2",
      bookingCode: "ATS-20261202-1002",
      spaceSlug: "renon-executive-boardroom",
      userId: users.reviewerId,
      bookingDate: new Date("2026-12-02T00:00:00.000Z"),
      startTime: "13:00",
      endTime: "15:00",
      rating: 4,
      comment:
        "Lokasi strategis di Renon, Wi-Fi cepat dan staf venue sangat membantu.",
    },
    {
      bookingId: "seed-booking-3",
      bookingCode: "ATS-20261203-1003",
      spaceSlug: "aurora-focus-coworking-lounge",
      userId: users.customerId,
      bookingDate: new Date("2026-12-03T00:00:00.000Z"),
      startTime: "10:00",
      endTime: "13:00",
      rating: 5,
      comment:
        "Kursi ergonomisnya bikin betah kerja seharian, kopi gratis juga enak.",
    },
    {
      bookingId: "seed-booking-4",
      bookingCode: "ATS-20261204-1004",
      spaceSlug: "echo-analog-recording-suite-a",
      userId: users.reviewerId,
      bookingDate: new Date("2026-12-04T00:00:00.000Z"),
      startTime: "15:00",
      endTime: "17:00",
      rating: 5,
      comment:
        "Akustik ruangan juara! Drum Pearl Masters dan ampli tabungnya terawat dengan baik.",
    },
  ];

  const touchedSpaceIds = new Set<string>();

  for (const entry of entries) {
    const space = await prisma.space.findUnique({
      where: { slug: entry.spaceSlug },
      select: { id: true, pricePerHour: true },
    });

    if (!space) continue;
    touchedSpaceIds.add(space.id);

    const hours =
      Number(entry.endTime.split(":")[0]) -
      Number(entry.startTime.split(":")[0]);
    const baseTotal = space.pricePerHour * Math.max(hours, 1);

    await prisma.booking.upsert({
      where: { bookingCode: entry.bookingCode },
      update: {
        status: BookingStatus.COMPLETED,
      },
      create: {
        id: entry.bookingId,
        bookingCode: entry.bookingCode,
        userId: entry.userId,
        spaceId: space.id,
        bookingDate: entry.bookingDate,
        baseTotal,
        addOnTotal: 0,
        grandTotal: baseTotal,
        status: BookingStatus.COMPLETED,
        slots: {
          create: {
            spaceId: space.id,
            bookingDate: entry.bookingDate,
            startTime: entry.startTime,
            endTime: entry.endTime,
          },
        },
        payment: {
          create: {
            provider: "midtrans",
            externalId: entry.bookingCode,
            amount: baseTotal,
            status: PaymentStatus.PAID,
            paymentType: "qris",
            paidAt: entry.bookingDate,
          },
        },
      },
    });

    const booking = await prisma.booking.findUniqueOrThrow({
      where: { bookingCode: entry.bookingCode },
      select: { id: true },
    });

    await prisma.review.upsert({
      where: { bookingId: booking.id },
      update: {
        rating: entry.rating,
        comment: entry.comment,
      },
      create: {
        spaceId: space.id,
        userId: entry.userId,
        bookingId: booking.id,
        rating: entry.rating,
        comment: entry.comment,
      },
    });
  }

  // Synchronize avgRating & reviewCount for all touched spaces
  for (const spaceId of touchedSpaceIds) {
    const stats = await prisma.review.aggregate({
      where: { spaceId },
      _avg: { rating: true },
      _count: { rating: true },
    });

    await prisma.space.update({
      where: { id: spaceId },
      data: {
        avgRating: Number((stats._avg.rating ?? 0).toFixed(2)),
        reviewCount: stats._count.rating,
      },
    });
  }

  console.info(
    `[seed:reviews] Upserted ${entries.length} completed bookings & synced reviews for ${touchedSpaceIds.size} spaces`,
  );
}
