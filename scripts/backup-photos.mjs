import { createHash } from "node:crypto";
import { createReadStream } from "node:fs";
import { constants, copyFile, lstat, mkdir, mkdtemp, readdir, realpath, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { dirname, isAbsolute, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const project = await realpath(fileURLToPath(new URL("../", import.meta.url)));
const parent = join(homedir(), "LensMajic Backups");
await mkdir(parent, { recursive: true, mode: 0o700 });
const location = relative(project, await realpath(parent));
if (!isAbsolute(location) && location !== ".." && !location.startsWith(".." + sep)) {
  throw new Error("The backup directory must be outside the project.");
}

async function checksum(path) {
  const hash = createHash("sha256");
  for await (const chunk of createReadStream(path)) hash.update(chunk);
  return hash.digest("hex");
}

// Limit the snapshot to the catalog and photo folders. Never follow links into other data.
const paths = ["app/photos.ts"];
for (const folder of ["photos", "public/photographs"]) {
  const source = join(project, folder);
  if (!(await lstat(source)).isDirectory()) throw new Error(`Expected directory: ${folder}`);
  const files = await readdir(source, { withFileTypes: true });
  if (!files.length) throw new Error(`Empty directory: ${folder}`);
  for (const file of files) {
    if (!file.isFile()) throw new Error(`Expected a regular file: ${folder}/${file.name}`);
    paths.push(`${folder}/${file.name}`);
  }
}

const date = new Date().toISOString().slice(0, 10);
const backup = await mkdtemp(join(parent, date + "-"));
console.log("Backup directory:", backup);
const files = [];
for (const path of paths) {
  const source = join(project, path);
  const target = join(backup, path);
  if (await realpath(source) !== source) throw new Error(`Unexpected link: ${path}`);
  await mkdir(dirname(target), { recursive: true });
  const sha256 = await checksum(source);
  await copyFile(source, target, constants.COPYFILE_EXCL);
  if (await checksum(target) !== sha256) throw new Error(`Copy verification failed: ${path}`);
  files.push({ path, sha256 });
}

// A snapshot without a manifest is incomplete.
const manifest = { createdAt: new Date().toISOString(), files };
await writeFile(join(backup, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n", { flag: "wx" });
console.log(`Verified ${files.length} files against their SHA-256 checksums.`);
