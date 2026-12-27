import "server-only";
import { asc, and, eq, inArray, sql } from "drizzle-orm";
import { getDb } from "../db";
import { layoutRevisions, photoSlots, homeSlotKeys, type HomeSlotKey } from "../db/schema/layouts";
import { photos } from "../db/schema/photos";
import { focalPointSchema, orderedPhotoIdsSchema, placementSchema } from "./validation";

export class RepositoryConflictError extends Error {
  readonly status = 409;
}

const selectedSlotKeys = homeSlotKeys.filter(key => key.startsWith("selected-"));
const layoutLock = sql`SELECT pg_advisory_xact_lock(731, 914)`;

export async function getGalleryPhotos() {
  return getDb().select({
    id: photos.id,
    title: photos.title,
    description: photos.description,
    alt: photos.alt,
    width: photos.width,
    height: photos.height,
    cloudinaryPublicId: photos.cloudinaryPublicId,
    cloudinaryVersion: photos.cloudinaryVersion,
    deliveryType: photos.deliveryType,
    thumbHash: photos.thumbHash,
    sortPosition: photos.sortPosition,
  }).from(photos)
    .where(and(eq(photos.status, "published"), eq(photos.galleryVisible, true), eq(photos.uploadStatus, "verified")))
    .orderBy(asc(photos.sortPosition), asc(photos.id));
}

export async function getCurrentLayout() {
  const db = getDb();
  const [revision] = await db.select().from(layoutRevisions).where(eq(layoutRevisions.isCurrent, true)).limit(1);
  if (!revision) return null;
  const placements = await db.select({
    slotKey: photoSlots.slotKey,
    photoId: photoSlots.photoId,
    desktopX: photoSlots.desktopX,
    desktopY: photoSlots.desktopY,
    mobileX: photoSlots.mobileX,
    mobileY: photoSlots.mobileY,
  }).from(photoSlots).where(eq(photoSlots.revisionId, revision.id));
  return { revision, placements };
}

export async function reorderGallery(input: unknown) {
  const photoIds = orderedPhotoIdsSchema.parse(input);
  const db = getDb();
  await db.transaction(async tx => {
    const eligible = await tx.select({ id: photos.id }).from(photos).where(and(
      eq(photos.status, "published"),
      eq(photos.galleryVisible, true),
      eq(photos.uploadStatus, "verified"),
    ));
    const expected = new Set(eligible.map(photo => photo.id));
    if (photoIds.length !== expected.size || photoIds.some(id => !expected.has(id))) {
      throw new RepositoryConflictError("The published gallery changed. Reload before reordering.");
    }
    const now = new Date();
    for (const [position, id] of photoIds.entries()) {
      await tx.update(photos).set({
        sortPosition: position,
        revision: sql`${photos.revision} + 1`,
        updatedAt: now,
      }).where(eq(photos.id, id));
    }
  });
}

export async function replacePlacement(input: unknown) {
  const placement = placementSchema.parse(input);
  const db = getDb();
  return db.transaction(async tx => {
    await tx.execute(layoutLock);
    const [revision] = await tx.select().from(layoutRevisions)
      .where(eq(layoutRevisions.id, placement.revisionId)).for("update");
    if (!revision || revision.state !== "draft" || revision.isCurrent) {
      throw new RepositoryConflictError("Only a draft layout can be changed.");
    }
    const [current] = await tx.select({ id: layoutRevisions.id }).from(layoutRevisions)
      .where(eq(layoutRevisions.isCurrent, true)).limit(1).for("update");
    if ((revision.baseRevisionId ?? null) !== (current?.id ?? null)) {
      throw new RepositoryConflictError("The live layout changed. Reload before editing this draft.");
    }
    const [photo] = await tx.select({ id: photos.id }).from(photos).where(and(
      eq(photos.id, placement.photoId),
      eq(photos.status, "published"),
      eq(photos.uploadStatus, "verified"),
      ...(placement.slotKey === "portrait" ? [] : [eq(photos.galleryVisible, true)]),
    ));
    if (!photo) throw new RepositoryConflictError("The selected photograph is no longer available for this placement.");
    const [updated] = await tx.update(photoSlots).set({
      photoId: placement.photoId,
      desktopX: placement.desktop.x,
      desktopY: placement.desktop.y,
      mobileX: placement.mobile.x,
      mobileY: placement.mobile.y,
      updatedAt: new Date(),
    }).where(and(eq(photoSlots.revisionId, placement.revisionId), eq(photoSlots.slotKey, placement.slotKey)))
      .returning({ id: photoSlots.id });
    if (!updated) throw new RepositoryConflictError("That placement does not exist in the draft.");
    return updated;
  });
}

export async function publishLayout(revisionId: string) {
  const db = getDb();
  return db.transaction(async tx => {
    await tx.execute(layoutLock);
    const [current] = await tx.select({ id: layoutRevisions.id }).from(layoutRevisions)
      .where(eq(layoutRevisions.isCurrent, true)).limit(1).for("update");
    const [revision] = await tx.select().from(layoutRevisions)
      .where(eq(layoutRevisions.id, revisionId)).for("update");
    if (!revision || revision.state !== "draft") {
      throw new RepositoryConflictError("Only an existing draft can be published.");
    }
    if ((revision.baseRevisionId ?? null) !== (current?.id ?? null)) {
      throw new RepositoryConflictError("The live layout changed. Reload the draft before publishing.");
    }

    const placements = await tx.select({
      slotKey: photoSlots.slotKey,
      photoId: photoSlots.photoId,
      status: photos.status,
      uploadStatus: photos.uploadStatus,
      galleryVisible: photos.galleryVisible,
    }).from(photoSlots).innerJoin(photos, eq(photoSlots.photoId, photos.id))
      .where(eq(photoSlots.revisionId, revisionId));
    const actualKeys = new Set(placements.map(placement => placement.slotKey));
    if (placements.length !== homeSlotKeys.length || homeSlotKeys.some(key => !actualKeys.has(key))) {
      throw new Error("A layout must contain exactly all 13 placements.");
    }
    const unavailable = placements.some(placement =>
      placement.status !== "published" || placement.uploadStatus !== "verified" ||
      (placement.slotKey !== "portrait" && !placement.galleryVisible));
    if (unavailable) throw new Error("Every placement needs a verified, published photograph; homepage frames must be gallery-visible.");
    const selected = placements.filter(placement => selectedSlotKeys.includes(placement.slotKey as HomeSlotKey));
    if (selected.length !== 6 || new Set(selected.map(placement => placement.photoId)).size !== 6) {
      throw new Error("The six Selected Frames must use six different photographs.");
    }

    const now = new Date();
    if (current) {
      await tx.update(layoutRevisions).set({ isCurrent: false })
        .where(eq(layoutRevisions.id, current.id));
    }
    const [published] = await tx.update(layoutRevisions).set({
      state: "published",
      isCurrent: true,
      publishedAt: now,
    }).where(eq(layoutRevisions.id, revisionId)).returning();
    return published;
  });
}

export function validateFocalPoint(input: unknown) {
  return focalPointSchema.parse(input);
}