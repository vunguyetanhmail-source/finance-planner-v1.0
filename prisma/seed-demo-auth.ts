import "dotenv/config";
import { randomUUID } from "node:crypto";
import { hashPassword } from "better-auth/crypto";
import { prisma } from "../lib/prisma";
import { EMAIL } from "./seed-data";

async function main() {
  if (process.env.NODE_ENV === "production") {
    throw new Error("Development seed cannot run in production");
  }

  const password = process.env.DEMO_PASSWORD;

  if (!password || password.length < 12 || password.length > 128) {
    throw new Error("DEMO_PASSWORD must contain 12–128 characters");
  }

  // 1. Find the existing demo user.
  const user = await prisma.user.findUniqueOrThrow({
    where: { email: EMAIL },
  });

  // 2. Check whether a credential already exists.
  const existingAccount = await prisma.account.findFirst({
    where: {
      userId: user.id,
      providerId: "credential",
    },
  });

  if (existingAccount) {
    console.log("Demo credential already exists. No changes made.");
    return;
  }

  // 3. Hash the password using Better Auth.
  const hashedPassword = await hashPassword(password);

  // 4. Link the credential to the existing user.
  await prisma.account.create({
    data: {
      id: randomUUID(),
      userId: user.id,
      accountId: user.id,
      providerId: "credential",
      password: hashedPassword,
    },
  });

  console.log("Demo credential created successfully.");
  console.log("Demo user:", user.email);
}

main()
  .catch((error) => {
    console.error("Demo credential seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });