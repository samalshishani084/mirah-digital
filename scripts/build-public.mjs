import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "dist");

const PUBLIC_FILES = [
  "_headers",
  "index.html",
  "robots.txt",
  "sitemap.xml"
];

const PUBLIC_DIRS = [
  "assets",
  "samples",
  "services"
];

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

for (const file of PUBLIC_FILES) {
  const src = path.join(root, file);
  const dest = path.join(outDir, file);
  if (!fs.existsSync(src)) throw new Error(`Missing required public file: ${file}`);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(src, dest);
}

for (const dir of PUBLIC_DIRS) {
  const src = path.join(root, dir);
  const dest = path.join(outDir, dir);
  if (!fs.existsSync(src)) throw new Error(`Missing required public directory: ${dir}`);
  const copyOptions = { recursive: true };
  if (dir === "samples") {
    const legacySynapto = path.join(root, "samples", "technology", "synapto");
    copyOptions.filter = (source) => path.resolve(source) !== legacySynapto;
  }
  fs.cpSync(src, dest, copyOptions);
}

console.log(`Staged public site into ${outDir}`);
