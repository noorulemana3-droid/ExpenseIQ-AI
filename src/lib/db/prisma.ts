/**
 * Prisma client singleton for Supabase PostgreSQL.
 *
 * Runtime queries use DATABASE_URL (transaction pooler :6543 + pgbouncer).
 * DIRECT_URL (:5432) is only for Prisma CLI migrations (schema.prisma directUrl).
 *
 * Windows / shell may define DATABASE_URL=localhost; we force-load .env.local
 * with override so the Supabase URLs always win.
 */

import path from "path";
import { config as loadEnv } from "dotenv";
import { PrismaClient } from "@prisma/client";

loadEnv({ path: path.join(process.cwd(), ".env") });
loadEnv({ path: path.join(process.cwd(), ".env.local"), override: true });

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
  prismaUrl: string | undefined;
};

function resolveDatabaseUrl(): string {
  // Prefer transaction pooler for app queries — more reliable from this network.
  const url = process.env.DATABASE_URL || process.env.DIRECT_URL;

  if (!url) {
    throw new Error(
      "Missing DATABASE_URL. Add your Supabase Postgres URL to .env.local, then restart `npm run dev`.",
    );
  }

  if (url.includes("localhost") || url.includes("127.0.0.1")) {
    throw new Error(
      "DATABASE_URL still points to localhost after loading .env.local. Update .env.local and restart the server.",
    );
  }

  return url;
}

function createPrismaClient(url: string) {
  return new PrismaClient({
    datasources: {
      db: { url },
    },
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });
}

const databaseUrl = resolveDatabaseUrl();

if (!globalForPrisma.prisma || globalForPrisma.prismaUrl !== databaseUrl) {
  void globalForPrisma.prisma?.$disconnect();
  globalForPrisma.prisma = createPrismaClient(databaseUrl);
  globalForPrisma.prismaUrl = databaseUrl;
}

export const prisma = globalForPrisma.prisma;
