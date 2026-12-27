import { sql } from "drizzle-orm";
import {
  check,
  index,
  integer,
  pgEnum,
  pgTable,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
  text,
} from "drizzle-orm/pg-core";
import { photos } from "./photos";

export const uploadIntentState = pgEnum("upload_intent_state", ["pending", "completed", "failed", "expired"]);
export const mediaEventState = pgEnum("media_event_state", ["pending", "processing", "completed", "failed"]);
export const auditOutcome = pgEnum("audit_outcome", ["success", "failure"]);

export const uploadIntents = pgTable("upload_intents", {
  id: uuid("id").primaryKey().defaultRandom(),
  ownerId: varchar("owner_id", { length: 128 }).notNull(),
  cloudinaryPublicId: text("cloudinary_public_id").notNull(),
  expectedFormat: varchar("expected_format", { length: 16 }).notNull(),
  expectedBytes: integer("expected_bytes").notNull(),
  expectedChecksum: varchar("expected_checksum", { length: 64 }).notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true, mode: "date" }).notNull(),
  state: uploadIntentState("state").notNull().default("pending"),
  confirmedAssetId: uuid("confirmed_asset_id").references(() => photos.cloudinaryAssetId, { onDelete: "set null" }),
  completedAt: timestamp("completed_at", { withTimezone: true, mode: "date" }),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
}, table => [
  uniqueIndex("upload_intents_public_id_uidx").on(table.cloudinaryPublicId),
  uniqueIndex("upload_intents_confirmed_asset_uidx").on(table.confirmedAssetId),
  index("upload_intents_pending_expiry_idx").on(table.state, table.expiresAt),
  check("upload_intents_expected_size_positive", sql`${table.expectedBytes} > 0`),
  check("upload_intents_expected_checksum_sha256", sql`${table.expectedChecksum} ~ '^[0-9a-f]{64}$'`),
  check("upload_intents_completed_has_asset", sql`${table.state} <> 'completed' OR (${table.confirmedAssetId} IS NOT NULL AND ${table.completedAt} IS NOT NULL)`),
]);

export const mediaEvents = pgTable("media_events", {
  id: uuid("id").primaryKey().defaultRandom(),
  eventKey: varchar("event_key", { length: 180 }).notNull(),
  operation: varchar("operation", { length: 32 }).notNull(),
  cloudinaryAssetId: uuid("cloudinary_asset_id"),
  state: mediaEventState("state").notNull().default("pending"),
  attempts: integer("attempts").notNull().default(0),
  safeError: varchar("safe_error", { length: 300 }),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
  completedAt: timestamp("completed_at", { withTimezone: true, mode: "date" }),
}, table => [
  uniqueIndex("media_events_event_key_uidx").on(table.eventKey),
  index("media_events_retry_idx").on(table.state, table.createdAt),
  check("media_events_operation_valid", sql`${table.operation} IN ('upload', 'update', 'delete', 'restore')`),
  check("media_events_attempts_nonnegative", sql`${table.attempts} >= 0`),
  check("media_events_completed_timestamp", sql`${table.state} <> 'completed' OR ${table.completedAt} IS NOT NULL`),
]);

export const auditLog = pgTable("audit_log", {
  id: uuid("id").primaryKey().defaultRandom(),
  actorId: varchar("actor_id", { length: 128 }),
  operation: varchar("operation", { length: 80 }).notNull(),
  targetType: varchar("target_type", { length: 80 }).notNull(),
  targetId: varchar("target_id", { length: 180 }),
  outcome: auditOutcome("outcome").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
}, table => [
  index("audit_log_created_idx").on(table.createdAt),
  index("audit_log_actor_created_idx").on(table.actorId, table.createdAt),
]);