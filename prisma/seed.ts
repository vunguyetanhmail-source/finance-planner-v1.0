import "dotenv/config";
import { prisma } from "../lib/prisma";
import { EMAIL, ROWS, WISHLIST } from "./seed-data";

async function main() {
  if (process.env.NODE_ENV === "production") {
    throw new Error("Development seed cannot run in production");
  }

  // 1. Create or reuse the demo user.
  const user = await prisma.user.upsert({
    where: {
      email: EMAIL,
    },
    update: {},
    create: {
      email: EMAIL,
      name: "Sinh viên demo",
    },
  });

  // 2. Insert sample transactions.
  const transactions = await prisma.transaction.createMany({
    data: ROWS.map((row) => ({
      ...row,
      id: `${user.id}-${row.id}`,
      userId: user.id,
    })),
    skipDuplicates: true,
  });

  // 3. Insert sample wishlist items.
  const wishlist = await prisma.wishlistItem.createMany({
    data: WISHLIST.map((item) => ({
      ...item,
      id: `${user.id}-${item.id}`,
      userId: user.id,
    })),
    skipDuplicates: true,
  });

  // 4. Verify the stored data.
  const transactionCount = await prisma.transaction.count({
    where: { userId: user.id },
  });

  const wishlistCount = await prisma.wishlistItem.count({
    where: { userId: user.id },
  });

  console.log("Seed completed successfully.");
  console.log("Demo user:", user.email);
  console.log("New transactions:", transactions.count);
  console.log("New wishlist items:", wishlist.count);
  console.log("Total transactions:", transactionCount);
  console.log("Total wishlist items:", wishlistCount);
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });