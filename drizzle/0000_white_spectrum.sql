CREATE TYPE "public"."photo_status" AS ENUM('draft', 'published', 'archived', 'trashed');--> statement-breakpoint
CREATE TYPE "public"."photo_upload_status" AS ENUM('pending', 'verified', 'failed');--> statement-breakpoint
CREATE TYPE "public"."layout_status" AS ENUM('draft', 'published');--> statement-breakpoint
CREATE TYPE "public"."audit_outcome" AS ENUM('success', 'failure');--> statement-breakpoint
CREATE TYPE "public"."media_event_state" AS ENUM('pending', 'processing', 'completed', 'failed');--> statement-breakpoint
CREATE TYPE "public"."upload_intent_state" AS ENUM('pending', 'completed', 'failed', 'expired');--> statement-breakpoint
CREATE TABLE "photos" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"legacy_slug" varchar(120),
	"cloudinary_asset_id" uuid,
	"cloudinary_public_id" text,
	"cloudinary_version" integer,
	"delivery_type" varchar(24),
	"format" varchar(16),
	"width" integer,
	"height" integer,
	"bytes" integer,
	"checksum" varchar(64),
	"thumb_hash" text,
	"title" varchar(120) NOT NULL,
	"description" varchar(2000),
	"alt" varchar(300) NOT NULL,
	"camera_make" varchar(100),
	"camera_model" varchar(120),
	"lens_model" varchar(120),
	"focal_length" varchar(32),
	"aperture" varchar(32),
	"shutter_speed" varchar(32),
	"iso" integer,
	"gallery_visible" boolean DEFAULT true NOT NULL,
	"status" "photo_status" DEFAULT 'draft' NOT NULL,
	"upload_status" "photo_upload_status" DEFAULT 'pending' NOT NULL,
	"sort_position" integer DEFAULT 0 NOT NULL,
	"revision" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "photos_cloudinary_asset_id_unique" UNIQUE("cloudinary_asset_id"),
	CONSTRAINT "photos_title_trimmed" CHECK (char_length(btrim("photos"."title")) BETWEEN 1 AND 120),
	CONSTRAINT "photos_description_trimmed" CHECK ("photos"."description" IS NULL OR char_length(btrim("photos"."description")) BETWEEN 1 AND 2000),
	CONSTRAINT "photos_alt_trimmed" CHECK (char_length(btrim("photos"."alt")) BETWEEN 1 AND 300),
	CONSTRAINT "photos_cloudinary_version_positive" CHECK ("photos"."cloudinary_version" IS NULL OR "photos"."cloudinary_version" > 0),
	CONSTRAINT "photos_dimensions_positive" CHECK (("photos"."width" IS NULL OR "photos"."width" > 0) AND ("photos"."height" IS NULL OR "photos"."height" > 0) AND ("photos"."bytes" IS NULL OR "photos"."bytes" > 0)),
	CONSTRAINT "photos_checksum_sha256" CHECK ("photos"."checksum" IS NULL OR "photos"."checksum" ~ '^[0-9a-f]{64}$'),
	CONSTRAINT "photos_camera_iso_positive" CHECK ("photos"."iso" IS NULL OR "photos"."iso" > 0),
	CONSTRAINT "photos_sort_and_revision_positive" CHECK ("photos"."sort_position" >= 0 AND "photos"."revision" > 0),
	CONSTRAINT "photos_delivery_type" CHECK ("photos"."delivery_type" IS NULL OR "photos"."delivery_type" IN ('upload', 'authenticated', 'private')),
	CONSTRAINT "photos_verified_asset_complete" CHECK ("photos"."upload_status" <> 'verified' OR ("photos"."cloudinary_asset_id" IS NOT NULL AND "photos"."cloudinary_public_id" IS NOT NULL AND "photos"."cloudinary_version" IS NOT NULL AND "photos"."delivery_type" IS NOT NULL AND "photos"."format" IS NOT NULL AND "photos"."width" IS NOT NULL AND "photos"."height" IS NOT NULL AND "photos"."bytes" IS NOT NULL AND "photos"."checksum" IS NOT NULL)),
	CONSTRAINT "photos_published_verified_and_described" CHECK ("photos"."status" <> 'published' OR ("photos"."upload_status" = 'verified' AND "photos"."alt" = btrim("photos"."alt") AND char_length("photos"."alt") >= 8))
);
--> statement-breakpoint
CREATE TABLE "layout_revisions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"state" "layout_status" DEFAULT 'draft' NOT NULL,
	"is_current" boolean DEFAULT false NOT NULL,
	"base_revision_id" uuid,
	"author_id" varchar(128),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"published_at" timestamp with time zone,
	CONSTRAINT "layout_current_is_published" CHECK ("layout_revisions"."is_current" = false OR ("layout_revisions"."is_current" = true AND "layout_revisions"."state" = 'published' AND "layout_revisions"."published_at" IS NOT NULL)),
	CONSTRAINT "layout_base_not_self" CHECK ("layout_revisions"."base_revision_id" IS NULL OR "layout_revisions"."base_revision_id" <> "layout_revisions"."id")
);
--> statement-breakpoint
CREATE TABLE "photo_slots" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"revision_id" uuid NOT NULL,
	"slot_key" varchar(24) NOT NULL,
	"photo_id" uuid NOT NULL,
	"desktop_x" integer DEFAULT 50 NOT NULL,
	"desktop_y" integer DEFAULT 50 NOT NULL,
	"mobile_x" integer DEFAULT 50 NOT NULL,
	"mobile_y" integer DEFAULT 50 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "photo_slots_key_valid" CHECK ("photo_slots"."slot_key" IN ('hero', 'intro', 'story-1', 'story-2', 'story-3', 'story-4', 'selected-1', 'selected-2', 'selected-3', 'selected-4', 'selected-5', 'selected-6', 'portrait')),
	CONSTRAINT "photo_slots_focal_points_valid" CHECK ("photo_slots"."desktop_x" BETWEEN 0 AND 100 AND "photo_slots"."desktop_y" BETWEEN 0 AND 100 AND "photo_slots"."mobile_x" BETWEEN 0 AND 100 AND "photo_slots"."mobile_y" BETWEEN 0 AND 100)
);
--> statement-breakpoint
CREATE TABLE "audit_log" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"actor_id" varchar(128),
	"operation" varchar(80) NOT NULL,
	"target_type" varchar(80) NOT NULL,
	"target_id" varchar(180),
	"outcome" "audit_outcome" NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "media_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"event_key" varchar(180) NOT NULL,
	"operation" varchar(32) NOT NULL,
	"cloudinary_asset_id" uuid,
	"state" "media_event_state" DEFAULT 'pending' NOT NULL,
	"attempts" integer DEFAULT 0 NOT NULL,
	"safe_error" varchar(300),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"completed_at" timestamp with time zone,
	CONSTRAINT "media_events_operation_valid" CHECK ("media_events"."operation" IN ('upload', 'update', 'delete', 'restore')),
	CONSTRAINT "media_events_attempts_nonnegative" CHECK ("media_events"."attempts" >= 0),
	CONSTRAINT "media_events_completed_timestamp" CHECK ("media_events"."state" <> 'completed' OR "media_events"."completed_at" IS NOT NULL)
);
--> statement-breakpoint
CREATE TABLE "upload_intents" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"owner_id" varchar(128) NOT NULL,
	"cloudinary_public_id" text NOT NULL,
	"expected_format" varchar(16) NOT NULL,
	"expected_bytes" integer NOT NULL,
	"expected_checksum" varchar(64) NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"state" "upload_intent_state" DEFAULT 'pending' NOT NULL,
	"confirmed_asset_id" uuid,
	"completed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "upload_intents_expected_size_positive" CHECK ("upload_intents"."expected_bytes" > 0),
	CONSTRAINT "upload_intents_expected_checksum_sha256" CHECK ("upload_intents"."expected_checksum" ~ '^[0-9a-f]{64}$'),
	CONSTRAINT "upload_intents_completed_has_asset" CHECK ("upload_intents"."state" <> 'completed' OR ("upload_intents"."confirmed_asset_id" IS NOT NULL AND "upload_intents"."completed_at" IS NOT NULL))
);
--> statement-breakpoint
ALTER TABLE "layout_revisions" ADD CONSTRAINT "layout_revisions_base_revision_id_layout_revisions_id_fk" FOREIGN KEY ("base_revision_id") REFERENCES "public"."layout_revisions"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "photo_slots" ADD CONSTRAINT "photo_slots_revision_id_layout_revisions_id_fk" FOREIGN KEY ("revision_id") REFERENCES "public"."layout_revisions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "photo_slots" ADD CONSTRAINT "photo_slots_photo_id_photos_id_fk" FOREIGN KEY ("photo_id") REFERENCES "public"."photos"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "upload_intents" ADD CONSTRAINT "upload_intents_confirmed_asset_id_photos_cloudinary_asset_id_fk" FOREIGN KEY ("confirmed_asset_id") REFERENCES "public"."photos"("cloudinary_asset_id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "photos_legacy_slug_uidx" ON "photos" USING btree ("legacy_slug");--> statement-breakpoint
CREATE UNIQUE INDEX "photos_cloudinary_public_id_uidx" ON "photos" USING btree ("cloudinary_public_id");--> statement-breakpoint
CREATE INDEX "photos_publication_order_idx" ON "photos" USING btree ("status","gallery_visible","sort_position","id");--> statement-breakpoint
CREATE UNIQUE INDEX "layout_one_current_uidx" ON "layout_revisions" USING btree ("is_current") WHERE "layout_revisions"."is_current" = true;--> statement-breakpoint
CREATE INDEX "layout_revisions_state_created_idx" ON "layout_revisions" USING btree ("state","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "photo_slots_revision_key_uidx" ON "photo_slots" USING btree ("revision_id","slot_key");--> statement-breakpoint
CREATE INDEX "photo_slots_photo_id_idx" ON "photo_slots" USING btree ("photo_id");--> statement-breakpoint
CREATE INDEX "audit_log_created_idx" ON "audit_log" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "audit_log_actor_created_idx" ON "audit_log" USING btree ("actor_id","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "media_events_event_key_uidx" ON "media_events" USING btree ("event_key");--> statement-breakpoint
CREATE INDEX "media_events_retry_idx" ON "media_events" USING btree ("state","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "upload_intents_public_id_uidx" ON "upload_intents" USING btree ("cloudinary_public_id");--> statement-breakpoint
CREATE UNIQUE INDEX "upload_intents_confirmed_asset_uidx" ON "upload_intents" USING btree ("confirmed_asset_id");--> statement-breakpoint
CREATE INDEX "upload_intents_pending_expiry_idx" ON "upload_intents" USING btree ("state","expires_at");