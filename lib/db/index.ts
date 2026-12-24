import "server-only";

import { drizzle } from "drizzle-orm/node-postgres";

import * as schema from "./schema";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL est requise pour se connecter à Neon.");
}

export const db = drizzle(databaseUrl, { schema });
