import { defineConfig } from "drizzle-kit";

// Generation is offline. Only the guarded migration wrapper supplies this variable.
const url = process.env.LENSMAJIC_VERIFIED_URL;

export default defineConfig({
  dialect: "postgresql",
  schema: "./lib/db/schema/index.ts",
  out: "./drizzle",
  ...(url && { dbCredentials: { url } }),
});
