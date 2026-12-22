import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";

const src = resolve("node_modules/pdfjs-dist/build/pdf.worker.min.mjs");
const dest = resolve("public/pdf.worker.min.mjs");

if (!existsSync(src)) {
  console.warn("[pdf-worker] pdfjs-dist not installed yet, skipping");
  process.exit(0);
}
mkdirSync(dirname(dest), { recursive: true });
copyFileSync(src, dest);
console.log("[pdf-worker] copied to public/pdf.worker.min.mjs");