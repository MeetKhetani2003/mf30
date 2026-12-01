import { PrismaClient } from "@prisma/client";

declare global {
  // eslint-disable-next-line no-var
  var prisma: PrismaClient | undefined;
}

function getDatabaseUrl(): string {
  const raw = process.env.DATABASE_URL || "";
  if (!raw) return raw;
  // Ensure MongoDB connection URI specifies a database name for Prisma
  if (raw.startsWith("mongodb")) {
    const [base, query] = raw.split("?");
    if (base.endsWith("/")) {
      return `${base}mission3f${query ? `?${query}` : "?retryWrites=true&w=majority"}`;
    }
    const parts = base.replace(/^mongodb(\+srv)?:\/\//, "").split("/");
    if (parts.length < 2 || !parts[1]) {
      return `${base.replace(/\/$/, "")}/mission3f${query ? `?${query}` : "?retryWrites=true&w=majority"}`;
    }
  }
  return raw;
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
