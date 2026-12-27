import { sql } from "drizzle-orm";
import {
  AnyPgColumn,
  boolean,
  check,
  index,
  integer,
  pgEnum,
  pgTable,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import { photos } from "./photos";

export const layoutStatus = pgEnum("layout_status", ["draft", "published"]);

export const homeSlotKeys = [
  "hero", "intro", "story-1", "story-2", "story-3", "story-4",
  "selected-1", "selected-2", "selected-3", "selected-4", "selected-5", "selected-6",
  "portrait",
] as const;
export type HomeSlotKey = typeof homeSlotKeys[number];

export const layoutRevisions = pgTable("layout_revisions", {
  id: uuid("id").primaryKey().defaultRandom(),
  state: layoutStatus("state").notNull().default("draft"),
  isCurrent: boolean("is_current").notNull().default(false),
  baseRevisionId: uuid("base_revision_id").references((): AnyPgColumn => layoutRevisions.id, { onDelete: "restrict" }),
  authorId: varchar("author_id", { length: 128 }),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
  publishedAt: timestamp("published_at", { withTimezone: true, mode: "date" }),
}, table => [
  uniqueIndex("layout_one_current_uidx").on(table.isCurrent).where(sql`${table.isCurrent} = true`),
  index("layout_revisions_state_created_idx").on(table.state, table.createdAt),
  check("layout_current_is_published", sql`${table.isCurrent} = false OR (${table.isCurrent} = true AND ${table.state} = 'published' AND ${table.publishedAt} IS NOT NULL)`),
  check("layout_base_not_self", sql`${table.baseRevisionId} IS NULL OR ${table.baseRevisionId} <> ${table.id}`),
]);

export const photoSlots = pgTable("photo_slots", {
  id: uuid("id").primaryKey().defaultRandom(),
  revisionId: uuid("revision_id").notNull().references(() => layoutRevisions.id, { onDelete: "cascade" }),
  slotKey: varchar("slot_key", { length: 24 }).$type<HomeSlotKey>().notNull(),
  photoId: uuid("photo_id").notNull().references(() => photos.id, { onDelete: "restrict" }),
  desktopX: integer("desktop_x").notNull().default(50),
  desktopY: integer("desktop_y").notNull().default(50),
  mobileX: integer("mobile_x").notNull().default(50),
  mobileY: integer("mobile_y").notNull().default(50),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
}, table => [
  uniqueIndex("photo_slots_revision_key_uidx").on(table.revisionId, table.slotKey),
  index("photo_slots_photo_id_idx").on(table.photoId),
  check("photo_slots_key_valid", sql`${table.slotKey} IN ('hero', 'intro', 'story-1', 'story-2', 'story-3', 'story-4', 'selected-1', 'selected-2', 'selected-3', 'selected-4', 'selected-5', 'selected-6', 'portrait')`),
  check("photo_slots_focal_points_valid", sql`${table.desktopX} BETWEEN 0 AND 100 AND ${table.desktopY} BETWEEN 0 AND 100 AND ${table.mobileX} BETWEEN 0 AND 100 AND ${table.mobileY} BETWEEN 0 AND 100`),
]);