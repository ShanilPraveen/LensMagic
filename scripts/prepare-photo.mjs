import { mkdir } from "node:fs/promises";
import sharp from "sharp";

const [source, id] = process.argv.slice(2);
if (!source || !id || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) {
  console.error("Usage: node scripts/prepare-photo.mjs <source-image> <photo-id>");
  process.exit(1);
}

await mkdir("public/photographs", { recursive: true });
const result = await sharp(source)
  .autoOrient()
  .resize({ width: 1900, height: 1900, fit: "inside", withoutEnlargement: true })
  .webp({ quality: 86 })
  .toFile(`public/photographs/${id}.webp`);

console.log(`${id}: ${result.width} × ${result.height}, ${Math.round(result.size / 1024)} KB`);
