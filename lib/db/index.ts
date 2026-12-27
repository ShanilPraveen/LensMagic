import "server-only";
import { drizzle } from "drizzle-orm/node-postgres";
import { env } from "../env";
import { connection, createPool } from "./connection.mts";
import * as schema from "./schema";

function connect() {
  const target = connection(env.database().DATABASE_URL, "runtime", env.app().APP_ENV);
  return drizzle(createPool(target.url), { schema });
}

// Share a lazy pool across requests and development hot reloads in this Node process.
const runtime = globalThis as typeof globalThis & { lensMajicDb?: ReturnType<typeof connect> };

export function getDb() {
  return runtime.lensMajicDb ??= connect();
}
