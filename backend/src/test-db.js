
import "dotenv/config";
import { prisma } from "./lib/prisma.js";

try {
  await prisma.$connect();

  const result = await prisma.$queryRaw`SELECT NOW() AS current_time`;

  console.log("Neon PostgreSQL connected successfully!");
  console.log("Database response:", result);
} catch (error) {
  console.error("Database connection failed:", error.message);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
