import "server-only";
import { readEnv, schemas } from "./env-schema.mts";

// Migration credentials belong to the CLI and are never returned to the application.
export const env = {
  app: () => readEnv(schemas.app, process.env),
  database: () => readEnv(schemas.database, process.env),
  auth: () => readEnv(schemas.auth, process.env),
  cloudinary: () => readEnv(schemas.cloudinary, process.env),
};
