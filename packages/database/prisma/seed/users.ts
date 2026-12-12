import { prisma, Role } from "../../src/index";
import { hashBetterAuthPassword } from "./utils";

export interface SeededUsers {
  adminId: string;
  vendorId: string;
  customerId: string;
  reviewerId: string;
}

const DEMO_PASSWORD = "Password123!";

const DEMO_USERS = [
  {
    id: "seed-user-admin",
    name: "Aurora Admin",
    email: "admin@auroratimespace.com",
    role: Role.ADMIN,
    phoneNumber: "628111000001",
    whatsappVerified: true,
  },
  {
    id: "seed-user-vendor",
    name: "Putu Mahendra (Vendor)",
    email: "vendor@auroratimespace.com",
    role: Role.VENDOR,
    phoneNumber: "628111000002",
    whatsappVerified: true,
  },
  {
    id: "seed-user-customer",
    name: "Siti Rahmawati",
    email: "user@auroratimespace.com",
    role: Role.USER,
    phoneNumber: "628111000003",
    whatsappVerified: true,
  },
  {
    id: "seed-user-reviewer",
    name: "Budi Santoso",
    email: "budi@auroratimespace.com",
    role: Role.USER,
    phoneNumber: "628111000004",
    whatsappVerified: false,
  },
] as const;

export async function seedUsers(): Promise<SeededUsers> {
  const passwordHash = hashBetterAuthPassword(DEMO_PASSWORD);

  for (const demo of DEMO_USERS) {
    await prisma.user.upsert({
      where: { email: demo.email },
      update: {
        name: demo.name,
        role: demo.role,
        emailVerified: true,
        phoneNumber: demo.phoneNumber,
        whatsappVerified: demo.whatsappVerified,
      },
      create: {
        id: demo.id,
        name: demo.name,
        email: demo.email,
        role: demo.role,
        emailVerified: true,
        phoneNumber: demo.phoneNumber,
        whatsappVerified: demo.whatsappVerified,
      },
    });

    const user = await prisma.user.findUniqueOrThrow({
      where: { email: demo.email },
      select: { id: true },
    });

    const existingAccount = await prisma.account.findFirst({
      where: {
        userId: user.id,
        providerId: "credential",
      },
      select: { id: true },
    });

    if (existingAccount) {
      await prisma.account.update({
        where: { id: existingAccount.id },
        data: { password: passwordHash },
      });
    } else {
      await prisma.account.create({
        data: {
          id: `seed-acc-${user.id}`,
          accountId: user.id,
          providerId: "credential",
          userId: user.id,
          password: passwordHash,
        },
      });
    }
  }

  console.info(
    `[seed:users] Upserted ${DEMO_USERS.length} demo users (password: ${DEMO_PASSWORD})`,
  );

  return {
    adminId: "seed-user-admin",
    vendorId: "seed-user-vendor",
    customerId: "seed-user-customer",
    reviewerId: "seed-user-reviewer",
  };
}
