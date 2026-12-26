import { execFileSync } from "node:child_process";
import { mkdir, mkdtemp, rename, rm } from "node:fs/promises";
import { join, resolve } from "node:path";
import { exiftoolPath } from "exiftool-vendored";
import sharp from "sharp";

const [source, id] = process.argv.slice(2);
if (!source || !id || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) {
  console.error("Usage: node scripts/prepare-photo.mjs <source-image> <photo-id>");
  process.exit(1);
}

const target = resolve("public/photographs", id + ".jpg");
if (resolve(source) === target) throw new Error("Choose a source outside the public gallery.");

await mkdir("public/photographs", { recursive: true });
const staging = await mkdtemp(".photo-import-");
const output = join(staging, id + ".jpg");
try {
  const metadata = await sharp(source).metadata();
  if (metadata.format === "jpeg") {
    // Preserve JPEG pixels and colour while removing private tags and motion footage.
    execFileSync(await exiftoolPath(), [
      "-all=", "-trailer:all=", "-tagsFromFile", "@", "-ICC_Profile",
      ...(metadata.orientation > 1 ? ["-Orientation"] : []),
      "-o", output, resolve(source),
    ], { env: { ...process.env, LC_ALL: "C" }, stdio: "pipe" });
  } else {
    await sharp(source).autoOrient().jpeg({ quality: 95 }).toFile(output);
  }
  const { autoOrient, icc } = await sharp(output).metadata();
  if (metadata.format === "jpeg" && metadata.icc && !metadata.icc.equals(icc ?? Buffer.alloc(0))) {
    throw new Error("Could not preserve the JPEG colour profile.");
  }
  await rename(output, target);
  console.log(`${id}: ${autoOrient.width} x ${autoOrient.height}`);
} finally {
  await rm(staging, { recursive: true, force: true });
}
