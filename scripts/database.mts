import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { Client } from "pg";
import { connection, createPool } from "../lib/db/connection.mts";
import { ConfigurationError, readEnv, schemas } from "../lib/env-schema.mts";
import { loadCliEnv } from "./load-env.mts";

const settings = loadCliEnv();
const { APP_ENV } = readEnv(schemas.app, settings);
const [command, ...args] = process.argv.slice(2);

async function checkConnections() {
  const runtime = connection(readEnv(schemas.database, settings).DATABASE_URL, "runtime", APP_ENV);
  const config = readEnv(schemas.migration, settings);
  const direct = connection(config.DATABASE_MIGRATION_URL, "migration", APP_ENV);
  if (runtime.host !== direct.host || runtime.port !== direct.port || runtime.database !== direct.database) {
    throw new ConfigurationError("The two connections must use the same endpoint and database.");
  }
  if (runtime.role === direct.role) throw new ConfigurationError("Use separate runtime and migration roles.");
  if (command === "migrate" && !direct.local && !config.NEON_BRANCH_ID) {
    throw new ConfigurationError("Set NEON_BRANCH_ID from the intended Neon branch before migrating.");
  }

  console.log(`Target: ${APP_ENV} | ${direct.host}:${direct.port} | ${direct.database}`);
  const pool = createPool(runtime.url);
  const owner = new Client({ connectionString: direct.url, connectionTimeoutMillis: 10_000, enableChannelBinding: true });
  const identity = `SELECT current_database() AS db, current_user AS role,
    current_setting('neon.branch_id', true) AS branch,
    has_schema_privilege('public', 'CREATE') AS can_create,
    EXISTS (SELECT 1 FROM pg_roles WHERE pg_has_role(oid, 'MEMBER')
      AND (rolsuper OR rolcreaterole OR rolcreatedb OR rolbypassrls OR rolname = 'neon_superuser')) AS elevated`;
  try {
    for (const label of ["First", "Warm"]) {
      const start = performance.now();
      await pool.query("SELECT 1");
      console.log(`${label} read: ${(performance.now() - start).toFixed(1)} ms`);
    }
    const [app] = (await pool.query(identity)).rows;
    if (app.db !== runtime.database || app.role !== runtime.role || app.can_create || app.elevated) {
      throw new ConfigurationError("Runtime identity mismatch or excessive privileges. Check the limited login.");
    }
    await owner.connect();
    const [migration] = (await owner.query(identity)).rows;
    if (migration.db !== direct.database || migration.role !== direct.role || !migration.can_create) {
      throw new ConfigurationError("Migration identity mismatch or missing schema privileges.");
    }
    if (!direct.local) {
      if (!app.branch || app.branch !== migration.branch || !/^br-[a-z0-9-]+$/.test(app.branch)) {
        throw new ConfigurationError("Could not verify a common Neon branch. Check the two endpoints.");
      }
      console.log(`Neon branch: ${app.branch}`);
      if (config.NEON_BRANCH_ID && config.NEON_BRANCH_ID !== app.branch) {
        throw new ConfigurationError("NEON_BRANCH_ID does not match the connected branch.");
      }
    }
    console.log("Verified database and separate runtime and migration roles.");
    return direct.url;
  } finally {
    await Promise.all([pool.end(), owner.end()]);
  }
}

async function main() {
  if (command === "check" && !args.length) {
    await checkConnections();
    return;
  }
  if (command !== "migrate" || args.length !== 2 || args[0] !== "--target" || args[1] !== APP_ENV) {
    throw new ConfigurationError("Use npm run db:migrate -- --target <environment> matching APP_ENV.");
  }
  const url = await checkConnections();
  const cli = fileURLToPath(new URL("./bin.cjs", import.meta.resolve("drizzle-kit")));
  const result = spawnSync(process.execPath, [cli, "migrate"], {
    env: { ...process.env, LENSMAJIC_VERIFIED_URL: url },
    stdio: "pipe",
    maxBuffer: 8 * 1024 * 1024,
    timeout: 120_000,
  });
  if (result.status !== 0) {
    const spawnError = result.error as NodeJS.ErrnoException | undefined;
    console.error(`Drizzle exit status: ${result.status ?? "none"}, signal: ${result.signal ?? "none"}, stdout bytes: ${result.stdout?.length ?? 0}, stderr bytes: ${result.stderr?.length ?? 0}, spawn issue: ${spawnError?.code ?? "none"}.`);
    let details = [spawnError?.code, spawnError?.message, result.stdout, result.stderr]
      .map(value => String(value ?? "")).join("\n").trim()
      .replace(/\u001b\[[0-9;]*[A-Za-z]/gu, "")
      .replace(/\[[^\]\r\n]+\]\s*applying migrations\.{0,3}/giu, "")
      .replace(/\r/gu, "\n")
      .split("\n")
      .map(line => line.trim())
      .filter(Boolean)
      .join("\n");
    for (const secret of [
      settings.DATABASE_URL,
      settings.DATABASE_MIGRATION_URL,
      url,
    ]) {
      if (secret) details = details.replaceAll(secret, "[database URL redacted]");
    }
    details = details.replace(/postgres(?:ql)?:\/\/[^\s"'<>]+/giu, "[database URL redacted]");
    if (details) console.error(details.slice(-2_000));
    throw new ConfigurationError("Drizzle migration failed. Review the redacted error above.");
  }
  console.log("Drizzle migration complete.");
}

main().catch(error => {
  // Driver exceptions can contain connection details. Print only known validation failures.
  console.error(error instanceof ConfigurationError ? error.message : "Database connection failed. Check access and network settings.");
  process.exitCode = 1;
});
