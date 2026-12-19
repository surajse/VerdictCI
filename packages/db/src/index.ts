import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema.js";

export type Database = ReturnType<typeof createDb>;

export function createDb(databaseUrl: string) {
  if (!databaseUrl.trim()) {
    throw new Error("DATABASE_URL is required to initialize @verdictci/db.");
  }
  const sql = neon(databaseUrl);
  return drizzle({ client: sql, schema });
}

export * from "./schema.js";
export * from "./tenant.js";
