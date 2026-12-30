import { relations } from "@snack-rate/db-schema/relations";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

const connectionString = process.env.DATABASE_URL_INTERNAL ?? process.env.DATABASE_URL ?? "";

if (!connectionString) {
  throw new Error("DATABASE_URL_INTERNAL or DATABASE_URL is required");
}

export const db = drizzle({
  client: new Pool({ connectionString }),
  relations,
});
