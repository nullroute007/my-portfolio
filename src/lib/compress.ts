import type { PDFDocumentProxy } from "pdfjs-dist";

export type ImageMime = "image/jpeg" | "image/webp";
export type Progress = (message: string) => void;

export type CompressResult = {
  blob: Blob;
  quality: number;
  width: number;
  height: number;
  hitTarget: boolean;
};

const MAX_IMAGE_EDGE = 4096;
const MAX_PDF_PAGES = 30;
const PDF_SCALES = [1.6, 1.3, 1.0, 0.8, 0.6, 0.45, 0.33];
const Q_MIN = 0.3;
const Q_MAX = 0.9;

export function extFor(mime: string): string {
  if (mime === "application/pdf") return "pdf";
  if (mime === "image/webp") return "webp";
  if (mime === "image/png") return "png";
  return "jpg";
}

function toBlob(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Encoding failed."))), type, quality);
  });
}

function makeCanvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
}

function ctx2d(c: HTMLCanvasElement): CanvasRenderingContext2D {
  const ctx = c.getContext("2d");
  if (!ctx) throw new Error("Canvas is not available in this browser.");
  return ctx;
}

/**
 * Finds the highest quality whose output is at or under targetBytes.
 * If even the lowest quality is too big, optionally shrinks the pixel size and retries.
 */
export async function fitToBytes(
  base: HTMLCanvasElement,
  targetBytes: number,
  mime: ImageMime,
  allowDownscale: boolean,
  background = "#ffffff",
  onProgress?: Progress,
): Promise<CompressResult> {
  const work = document.createElement("canvas");
  let scale = 1;
  let smallest: CompressResult | null = null;

  for (let step = 0; step < 8; step++) {
    work.width = Math.max(1, Math.round(base.width * scale));
    work.height = Math.max(1, Math.round(base.height * scale));
    const ctx = ctx2d(work);
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, work.width, work.height);
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(base, 0, 0, work.width, work.height);

    onProgress?.(step === 0 ? "Encoding…" : `Resizing to ${work.width}×${work.height}…`);

    const top = await toBlob(work, mime, 0.95);
    if (top.size <= targetBytes) {
      return { blob: top, quality: 0.95, width: work.width, height: work.height, hitTarget: true };
    }

    let lo = 0.1;
    let hi = 0.95;
    const bottom = await toBlob(work, mime, lo);
    const floor: CompressResult = {
      blob: bottom,
      quality: lo,
      width: work.width,
      height: work.height,
      hitTarget: bottom.size <= targetBytes,
    };
    if (!smallest || floor.blob.size < smallest.blob.size) smallest = floor;

    if (!floor.hitTarget) {
      if (!allowDownscale) break;
      scale *= 0.8;
      continue;
    }

    let best = floor;
    for (let i = 0; i < 7; i++) {
      const mid = (lo + hi) / 2;
      const blob = await toBlob(work, mime, mid);
      if (blob.size <= targetBytes) {
        best = { ...best, blob, quality: mid };
        lo = mid;
      } else {
        hi = mid;
      }
      onProgress?.(`Tuning quality ${Math.round(mid * 100)}%…`);
    }
    return best;
  }

  if (!smallest) throw new Error("Could not encode this image.");
  return smallest;
}

export async function compressImageFile(
  file: File,
  targetBytes: number,
  mime: ImageMime,
  onProgress: Progress,
): Promise<CompressResult> {
  onProgress("Reading image…");
  let bmp: ImageBitmap;
  try {
    bmp = await createImageBitmap(file);
  } catch {
    throw new Error("This image format isn't supported by your browser. Try JPG, PNG or WebP.");
  }
  const k = Math.min(1, MAX_IMAGE_EDGE / Math.max(bmp.width, bmp.height));
  const base = makeCanvas(bmp.width * k, bmp.height * k);
  ctx2d(base).drawImage(bmp, 0, 0, base.width, base.height);
  bmp.close();
  return fitToBytes(base, targetBytes, mime, true, "#ffffff", onProgress);
}

/* ---------------------------------- PDF ---------------------------------- */

type PageBitmap = { canvas: HTMLCanvasElement; w: number; h: number };
type PageDims = { w: number; h: number };

async function renderPages(doc: PDFDocumentProxy, scale: number): Promise<PageBitmap[]> {
  const out: PageBitmap[] = [];
  for (let n = 1; n <= doc.numPages; n++) {
    const page = await doc.getPage(n);
    const base = page.getViewport({ scale: 1 });
    const vp = page.getViewport({ scale });
    const canvas = makeCanvas(Math.ceil(vp.width), Math.ceil(vp.height));
    const ctx = ctx2d(canvas);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvasContext: ctx, viewport: vp }).promise;
    page.cleanup();
    out.push({ canvas, w: base.width, h: base.height });
  }
  return out;
}

async function buildPdf(
  PDFDocument: typeof import("pdf-lib").PDFDocument,
  jpegs: Blob[],
  dims: PageDims[],
): Promise<Blob> {
  const pdf = await PDFDocument.create();
  for (const [i, blob] of jpegs.entries()) {
    const d = dims[i];
    if (!d) continue;
    const img = await pdf.embedJpg(new Uint8Array(await blob.arrayBuffer()));
    const page = pdf.addPage([d.w, d.h]);
    page.drawImage(img, { x: 0, y: 0, width: d.w, height: d.h });
  }
  const bytes = await pdf.save({ useObjectStreams: true });
  return new Blob([bytes as BlobPart], { type: "application/pdf" });
}

/**
 * Re-renders each page to a JPEG and rebuilds the PDF, searching page resolution and
 * JPEG quality until the file is at or under the target. Text becomes part of the image.
 */
export async function compressPdfFile(
  file: File,
  targetBytes: number,
  onProgress: Progress,
): Promise<CompressResult & { pages: number }> {
  const [{ PDFDocument }, pdfjs] = await Promise.all([import("pdf-lib"), import("pdfjs-dist")]);
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

  onProgress("Reading PDF…");
  const data = new Uint8Array(await file.arrayBuffer());
  let doc: PDFDocumentProxy;
  try {
    doc = await pdfjs.getDocument({ data }).promise;
  } catch {
    throw new Error("Couldn't open this PDF. It may be password-protected or damaged.");
  }

  try {
    if (doc.numPages > MAX_PDF_PAGES) {
      throw new Error(`This tool handles up to ${MAX_PDF_PAGES} pages (this file has ${doc.numPages}).`);
    }

    let fallback: { blobs: Blob[]; dims: PageDims[]; q: number } | null = null;

    for (const scale of PDF_SCALES) {
      onProgress(`Rendering pages at ${Math.round(scale * 72)} dpi…`);
      const pages = await renderPages(doc, scale);
      const dims: PageDims[] = pages.map((p) => ({ w: p.w, h: p.h }));
      const overhead = 1500 + pages.length * 700;

      const encode = async (q: number) => {
        const blobs: Blob[] = [];
        let total = overhead;
        for (const p of pages) {
          const b = await toBlob(p.canvas, "image/jpeg", q);
          blobs.push(b);
          total += b.size;
        }
        return { blobs, total };
      };

      try {
        onProgress("Testing quality…");
        const floor = await encode(Q_MIN);
        fallback = { blobs: floor.blobs, dims, q: Q_MIN };
        if (floor.total > targetBytes) continue;

        let lo = Q_MIN;
        let hi = Q_MAX;
        let best = floor;
        let bestQ = Q_MIN;
        for (let i = 0; i < 6; i++) {
          const mid = (lo + hi) / 2;
          onProgress(`Tuning quality ${Math.round(mid * 100)}%…`);
          const r = await encode(mid);
          if (r.total <= targetBytes) {
            best = r;
            bestQ = mid;
            lo = mid;
          } else {
            hi = mid;
          }
        }

        let q = bestQ;
        let attempt = best;
        for (let tries = 0; tries < 5; tries++) {
          onProgress("Building PDF…");
          const blob = await buildPdf(PDFDocument, attempt.blobs, dims);
          if (blob.size <= targetBytes) {
            return {
              blob,
              quality: q,
              width: Math.round(dims[0]?.w ?? 0),
              height: Math.round(dims[0]?.h ?? 0),
              hitTarget: true,
              pages: pages.length,
            };
          }
          q = Math.max(Q_MIN, q - 0.05);
          attempt = await encode(q);
        }
      } finally {
        pages.forEach((p) => {
          p.canvas.width = 0;
          p.canvas.height = 0;
        });
      }
    }

    if (!fallback) throw new Error("Could not process this PDF.");
    onProgress("Building smallest possible PDF…");
    const blob = await buildPdf(PDFDocument, fallback.blobs, fallback.dims);
    return {
      blob,
      quality: fallback.q,
      width: Math.round(fallback.dims[0]?.w ?? 0),
      height: Math.round(fallback.dims[0]?.h ?? 0),
      hitTarget: false,
      pages: fallback.dims.length,
    };
  } finally {
    void doc.destroy();
  }
}