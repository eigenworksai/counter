// Decodes the base64-encoded PWA icon sources in icons-src/ into public/icons/.
// Icons are stored as base64 text in the repo so they survive text-only transports;
// this runs automatically before every build via the "prebuild" npm script.
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const outDir = join(root, "public", "icons");

mkdirSync(outDir, { recursive: true });

for (const name of ["icon-192.png", "icon-512.png", "apple-touch-icon.png"]) {
  const b64 = readFileSync(join(root, "icons-src", `${name}.b64`), "utf8").trim();
  writeFileSync(join(outDir, name), Buffer.from(b64, "base64"));
  console.log(`generated public/icons/${name}`);
}
