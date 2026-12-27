import { z } from "zod";

// Shared by Next.js and Node CLI tools. Only the caller supplies environment values.
const appEnv = z.enum(["development", "preview", "production", "test"]);
const required = z.string().trim().min(1);
const postgres = z.url({ protocol: /^postgres(ql)?$/, hostname: /.+/ });
const webhook = z.url({ protocol: /^https$/ }).refine(value =>
  URL.canParse(value) && value === new URL(value).origin + "/api/webhooks/cloudinary",
);

export const schemas = {
  app: z.object({
    APP_ENV: appEnv,
    PHOTO_SOURCE: z.enum(["local", "cloud"]),
  }),
  database: z.object({ DATABASE_URL: postgres }),
  migration: z.object({
    DATABASE_MIGRATION_URL: postgres,
    NEON_BRANCH_ID: z.string().regex(/^br-[a-z0-9-]+$/).or(z.literal("")).optional(),
  }),
  auth: z.object({
    APP_ENV: appEnv,
    BETTER_AUTH_URL: z.url({ protocol: /^https?$/ }),
    BETTER_AUTH_SECRET: z.string().trim().min(32),
    PASSKEY_RP_ID: required,
    ADMIN_EMAIL: z.email(),
  }).superRefine((settings, ctx) => {
    if (!URL.canParse(settings.BETTER_AUTH_URL)) return;
    const origin = new URL(settings.BETTER_AUTH_URL);
    const local = ["development", "test"].includes(settings.APP_ENV) && origin.hostname === "localhost";
    if (origin.origin !== settings.BETTER_AUTH_URL || (!local && origin.protocol !== "https:")) {
      ctx.addIssue({ code: "custom", path: ["BETTER_AUTH_URL"], message: "Expected a secure origin" });
    }
    if (origin.hostname !== settings.PASSKEY_RP_ID) {
      ctx.addIssue({ code: "custom", path: ["PASSKEY_RP_ID"], message: "Expected the origin hostname" });
    }
  }),
  cloudinary: z.object({
    APP_ENV: appEnv,
    CLOUDINARY_CLOUD_NAME: required,
    CLOUDINARY_API_KEY: required,
    CLOUDINARY_API_SECRET: required,
    CLOUDINARY_PREFIX: required,
    CLOUDINARY_WEBHOOK_URL: z.union([z.literal(""), webhook]).optional(),
  }).refine(settings => settings.CLOUDINARY_PREFIX === `lensmajic/${settings.APP_ENV}`, {
    path: ["CLOUDINARY_PREFIX"],
  }),
};

export class ConfigurationError extends Error {}

export function readEnv<S extends z.ZodType>(schema: S, source: Record<string, string | undefined>): z.output<S> {
  const result = schema.safeParse(source);
  if (result.success) return result.data;

  // Raw validation errors can contain the input, including credentials.
  const keys = new Set(result.error.issues.map(issue => issue.path[0]));
  throw new ConfigurationError(`Missing or invalid environment settings: ${[...keys].join(", ")}`);
}
