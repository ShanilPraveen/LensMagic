import { readEnv, schemas } from "../lib/env-schema.mts";
import { loadCliEnv } from "./load-env.mts";

function check() {
  const settings = loadCliEnv();
  const app = readEnv(schemas.app, settings);
  const features = new Set(process.argv.slice(2));
  features.delete("app");
  if (app.PHOTO_SOURCE === "cloud") {
    features.add("database");
    features.add("cloudinary");
  }

  for (const feature of features) {
    if (!Object.hasOwn(schemas, feature)) {
      throw new Error(`Choose configuration groups from: ${Object.keys(schemas).join(", ")}`);
    }
    readEnv(schemas[feature as keyof typeof schemas], settings);
  }
  console.log(`Configuration valid for ${["app", ...features].join(", ")}.`);
}

try {
  check();
} catch (error) {
  console.error(error instanceof Error ? error.message : "Environment check failed.");
  process.exitCode = 1;
}
