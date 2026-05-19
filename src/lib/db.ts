import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function getDatabaseUrl(): string {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL não configurada");
  }
  return url;
}

function createAdapter(): PrismaPg {
  const databaseUrl = getDatabaseUrl();
  const sslCa = process.env.SUPABASE_SSL_CA?.replace(/\\n/g, "\n");

  if (!sslCa) {
    return new PrismaPg({ connectionString: databaseUrl });
  }

  const pool = new Pool({
    connectionString: databaseUrl,
    ssl: { ca: sslCa, rejectUnauthorized: true },
  });

  return new PrismaPg(pool);
}

export const db =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter: createAdapter(),
    log: process.env.NODE_ENV === "development" ? ["query"] : [],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
