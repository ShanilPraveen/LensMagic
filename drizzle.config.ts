import { defineConfig } from "drizzle-kit";

// Generation is offline. Only the checked migration command supplies a connection.
const url = process.argv[2] === "migrate" ? process.env.LENSMAJIC_VERIFIED_URL : undefined;

export default defineConfig({
  dialect: "postgresql",
  schema: "./lib/db/schema/index.ts",
  out: "./drizzle",
  ...(url && { dbCredentials: { url } }),
});
