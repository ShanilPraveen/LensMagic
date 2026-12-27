import { z } from "zod";
import { homeSlotKeys } from "../db/schema/layouts";

export const photoCopySchema = z.object({
  title: z.string().trim().min(1).max(120),
  description: z.preprocess(value => {
    if (typeof value !== "string") return value;
    const trimmed = value.trim();
    return trimmed.length === 0 ? null : trimmed;
  }, z.string().max(2_000).nullable()),
  alt: z.string().trim().min(8).max(300),
});

export const focalPointSchema = z.object({
  x: z.number().int().min(0).max(100),
  y: z.number().int().min(0).max(100),
});

export const placementSchema = z.object({
  revisionId: z.uuid(),
  slotKey: z.enum(homeSlotKeys),
  photoId: z.uuid(),
  desktop: focalPointSchema,
  mobile: focalPointSchema,
});

export const orderedPhotoIdsSchema = z.array(z.uuid()).min(1).refine(ids => new Set(ids).size === ids.length, {
  message: "A photograph can appear only once in the gallery order.",
});