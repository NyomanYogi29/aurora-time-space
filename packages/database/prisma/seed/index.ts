import { prisma } from "../../src/index";
import { seedAiConfig } from "./ai-config";
import { seedBookingsAndReviews } from "./bookings-reviews";
import { seedUsers } from "./users";
import { seedVenuesAndSpaces } from "./venues-spaces";

async function main() {
  console.info("Starting Aurora Time Space database seed...");

  const users = await seedUsers();
  await seedVenuesAndSpaces(users.vendorId);
  await seedBookingsAndReviews(users);
  await seedAiConfig();

  console.info("Database seed completed successfully.");
}

main()
  .catch((error) => {
    console.error("Database seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
