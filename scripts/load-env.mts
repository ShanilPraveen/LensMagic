import nextEnv from "@next/env";

// Standalone Node commands do not get Next.js's automatic .env loading.
export function loadCliEnv() {
  const production = ["prebuild", "prestart"].includes(process.env.npm_lifecycle_event ?? "");
  const dev = process.env.NODE_ENV ? process.env.NODE_ENV === "development" : !production;
  const { combinedEnv } = nextEnv.loadEnvConfig(process.cwd(), dev, {
    info() {},
    error() {
      throw new Error("Unable to load environment files. Check the root .env and any overrides.");
    },
  });
  return combinedEnv;
}
