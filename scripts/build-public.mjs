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

const INTERNAL_DIRS = new Set(["docs", "qa", "qa-evidence", "qa-artifacts", "evidence", "reports"]);

function isPublicSource(source) {
  const relative = path.relative(root, path.resolve(source));
  const segments = relative.split(path.sep).map((segment) => segment.toLowerCase());
  if (segments.some((segment) => INTERNAL_DIRS.has(segment))) return false;
  const extension = path.extname(source).toLowerCase();
  return extension !== ".md" && extension !== ".pdf";
}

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
  const legacySynapto = path.join(root, "samples", "technology", "synapto");
  const copyOptions = {
    recursive: true,
    filter: (source) => {
      if (!isPublicSource(source)) return false;
      if (dir !== "samples") return true;
      const absolute = path.resolve(source);
      return absolute !== legacySynapto && !absolute.startsWith(`${legacySynapto}${path.sep}`);
    }
  };
  fs.cpSync(src, dest, copyOptions);
}

console.log(`Staged public site into ${outDir}`);
