import "server-only";
import {
  getDefaultAutoSelectFamilyAttemptTimeout,
  setDefaultAutoSelectFamilyAttemptTimeout,
} from "node:net";

import { drizzle } from "drizzle-orm/node-postgres";

import * as schema from "./schema";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL est requise pour se connecter à Neon.");
}

// Les tentatives TCP vers Neon peuvent dépasser le délai par défaut de Node.
if (
  new URL(databaseUrl).hostname.endsWith(".neon.tech") &&
  getDefaultAutoSelectFamilyAttemptTimeout() < 2500
) {
  setDefaultAutoSelectFamilyAttemptTimeout(2500);
}

export const db = drizzle(databaseUrl, { schema });
