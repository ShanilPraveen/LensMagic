import { Pool } from "pg";
import { ConfigurationError } from "../env-schema.mts";

type Purpose = "runtime" | "migration";

// Neon uses one endpoint per compute. Only the pooled hostname adds "-pooler".
export function connection(value: string, purpose: Purpose, environment: string) {
  const url = new URL(value);
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  const key = purpose === "runtime" ? "DATABASE_URL" : "DATABASE_MIGRATION_URL";
  const fail = (reason: string): never => { throw new ConfigurationError(`${key} ${reason}`); };

  if (!url.username || !url.password || !/^\/[\w-]+$/.test(url.pathname) || url.hash) {
    fail("must include a role, an encoded password and a database name.");
  }
  // pg also accepts host, user and other overrides in the query string.
  for (const name of url.searchParams.keys()) {
    if (!["sslmode", "channel_binding"].includes(name) || url.searchParams.getAll(name).length !== 1) {
      fail("contains an unsupported or repeated connection parameter.");
    }
  }
  if (local) {
    if (!["development", "test"].includes(environment)) fail("must use Neon for this environment.");
  } else {
    if (!/^ep-[a-z0-9-]+\.[a-z0-9.-]+\.neon\.tech$/.test(url.hostname)) fail("must use a Neon endpoint.");
    if (url.hostname.split(".")[0].endsWith("-pooler") !== (purpose === "runtime")) {
      fail(purpose === "runtime" ? "must use pooling." : "must be a direct connection.");
    }
    if (!["require", "verify-full"].includes(url.searchParams.get("sslmode") ?? "")) {
      fail("must use TLS.");
    }
    url.searchParams.set("sslmode", "verify-full");
  }
  return {
    url: url.href,
    local,
    host: url.hostname.replace(/-pooler\./, "."),
    port: url.port || "5432",
    database: url.pathname.slice(1),
    role: decodeURIComponent(url.username),
  };
}

export function createPool(connectionString: string) {
  const pool = new Pool({
    connectionString,
    max: 4,
    connectionTimeoutMillis: 10_000,
    idleTimeoutMillis: 10_000,
    allowExitOnIdle: true,
    enableChannelBinding: true,
  });
  pool.on("error", () => console.error("An idle database connection was lost."));
  return pool;
}
