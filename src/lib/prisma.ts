import { PrismaClient } from "@prisma/client";
import path from "path";

declare global {
  // eslint-disable-next-line no-var
  var prisma: PrismaClient | undefined;
}

function getDatabaseUrl(): string {
  // Resolve absolute path to prisma/dev.db to avoid SQLite Error code 14 across Next.js worker threads on Windows
  const dbPath = path.resolve(process.cwd(), "prisma", "dev.db").replace(/\\/g, "/");
  return `file:${dbPath}`;
}

export const prisma =
  global.prisma ||
  new PrismaClient({
    datasources: {
      db: {
        url: getDatabaseUrl(),
      },
    },
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  global.prisma = prisma;
}

export default prisma;
