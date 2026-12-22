"use client";

import { useEffect, useRef, useState } from "react";
import { fitToBytes } from "@/lib/compress";
import { Dropzone, Field, Notice, fieldCls, fmtBytes, ghostBtn, primaryBtn } from "./tool-ui";

// Starting points only. Applications differ: always enter the exact size and limit your form asks for.
const PRESETS = [
  { id: "passport", label: "Passport 35×45 mm", w: 413, h: 531, kb: 100 },
  { id: "square", label: "Square 2×2 in", w: 600, h: 600, kb: 200 },
  { id: "form", label: "NADRA / PPSC (from your form)", w: 413, h: 531, kb: 100 },
] as const;

const PREVIEW_W = 360;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

function geometry(bmp: ImageBitmap, fw: number, fh: number, zoom: number) {
  const s = Math.max(fw / bmp.width, fh / bmp.height) * zoom;
  const dw = bmp.width * s;
  const dh = bmp.height * s;
  return { dw, dh, mx: Math.max(0, (dw - fw) / 2) / fw, my: Math.max(0, (dh - fh) / 2) / fh };
}

function drawFrame(
  ctx: CanvasRenderingContext2D,
  bmp: ImageBitmap,
  fw: number,
  fh: number,
  zoom: number,
  off: { x: number; y: number },
  bg: string,
) {
  const g = geometry(bmp, fw, fh, zoom);
  const ox = clamp(off.x, -g.mx, g.mx) * fw;
  const oy = clamp(off.y, -g.my, g.my) * fh;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, fw, fh);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bmp, (fw - g.dw) / 2 + ox, (fh - g.dh) / 2 + oy, g.dw, g.dh);
}

type Result = { url: string; name: string; bytes: number; hitTarget: boolean };

export function PhotoStudio() {
  const [bmp, setBmp] = useState<ImageBitmap | null>(null);
  const [presetId, setPresetId] = useState<string>("passport");
  const [w, setW] = useState(413);
  const [h, setH] = useState(531);
  const [kb, setKb] = useState(100);
  const [zoom, setZoom] = useState(1);
  const [off, setOff] = useState({ x: 0, y: 0 });
  const [bg, setBg] = useState("#ffffff");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);

  const W = clamp(w, 100, 3000);
  const H = clamp(h, 100, 3000);
  const KB = clamp(kb, 5, 5000);
  const previewH = Math.round((PREVIEW_W * H) / W);

  useEffect(() => () => bmp?.close(), [bmp]);
  useEffect(() => {
    return () => {
      if (result) URL.revokeObjectURL(result.url);
    };
  }, [result]);

  useEffect(() => {
    const c = canvasRef.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    if (!bmp) {
      ctx.fillStyle = "#111111";
      ctx.fillRect(0, 0, c.width, c.height);
      return;
    }
    drawFrame(ctx, bmp, c.width, c.height, zoom, off, bg);
  }, [bmp, zoom, off, bg, W, H, previewH]);

  async function load(f: File) {
    setError(null);
    setResult(null);
    try {
      const b = await createImageBitmap(f);
      setBmp(b);
      setZoom(1);
      setOff({ x: 0, y: 0 });
    } catch {
      setError("This image format isn't supported by your browser. Try JPG, PNG or WebP.");
    }
  }

  function applyPreset(id: string) {
    const p = PRESETS.find((x) => x.id === id);
    if (!p) return;
    setPresetId(id);
    setW(p.w);
    setH(p.h);
    setKb(p.kb);
    setResult(null);
  }

  async function exportPhoto() {
    if (!bmp) return;
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const out = document.createElement("canvas");
      out.width = W;
      out.height = H;
      const ctx = out.getContext("2d");
      if (!ctx) throw new Error("Canvas is not available in this browser.");
      drawFrame(ctx, bmp, W, H, zoom, off, bg);
      const r = await fitToBytes(out, Math.round(KB * 1024), "image/jpeg", false, bg);
      setResult({
        url: URL.createObjectURL(r.blob),
        name: `photo-${W}x${H}.jpg`,
        bytes: r.blob.size,
        hitTarget: r.hitTarget,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-10 border border-hairline bg-elevated p-6 md:p-10 lg:grid-cols-[auto_1fr]">
      <div className="grid content-start gap-4">
        <div className="w-full" style={{ maxWidth: PREVIEW_W }}>
          <canvas
            ref={canvasRef}
            width={PREVIEW_W}
            height={previewH}
            aria-label="Photo crop preview. Drag to reposition."
            className="w-full touch-none border border-hairline"
            style={{ aspectRatio: `${W} / ${H}` }}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              drag.current = { x: e.clientX, y: e.clientY };
            }}
            onPointerMove={(e) => {
              if (!drag.current || !bmp) return;
              const rect = e.currentTarget.getBoundingClientRect();
              const dx = (e.clientX - drag.current.x) / rect.width;
              const dy = (e.clientY - drag.current.y) / rect.height;
              drag.current = { x: e.clientX, y: e.clientY };
              const g = geometry(bmp, W, H, zoom);
              setOff((o) => ({ x: clamp(o.x + dx, -g.mx, g.mx), y: clamp(o.y + dy, -g.my, g.my) }));
            }}
            onPointerUp={() => (drag.current = null)}
            onPointerCancel={() => (drag.current = null)}
          />
        </div>

        <label className="block" style={{ maxWidth: PREVIEW_W }}>
          <span className="mb-1 block font-mono text-meta text-slate">Zoom</span>
          <input
            type="range"
            min={1}
            max={4}
            step={0.01}
            value={zoom}
            disabled={!bmp}
            onChange={(e) => setZoom(Number(e.target.value))}
            className="w-full accent-[var(--color-accent)]"
          />
        </label>
      </div>

      <div className="grid content-start gap-8">
        <Dropzone accept="image/jpeg,image/png,image/webp" onFile={load}>
          <span className="text-lead font-medium">{bmp ? "Choose another photo" : "Drop a portrait here"}</span>
          <span className="font-mono text-meta text-slate">JPG, PNG or WebP</span>
        </Dropzone>

        <div className="flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => applyPreset(p.id)}
              className={`${ghostBtn} ${presetId === p.id ? "border-accent text-accent" : ""}`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-6">
          <Field label="Width (px)">
            <input type="number" min={100} max={3000} value={w} onChange={(e) => setW(Number(e.target.value) || 0)} className={fieldCls} />
          </Field>
          <Field label="Height (px)">
            <input type="number" min={100} max={3000} value={h} onChange={(e) => setH(Number(e.target.value) || 0)} className={fieldCls} />
          </Field>
          <Field label="Max size (KB)">
            <input type="number" min={5} max={5000} value={kb} onChange={(e) => setKb(Number(e.target.value) || 0)} className={fieldCls} />
          </Field>
        </div>

        <Field label="Background (shows behind transparent images)">
          <input
            type="color"
            value={bg}
            onChange={(e) => setBg(e.target.value)}
            className="h-9 w-16 cursor-pointer border border-hairline bg-transparent"
          />
        </Field>

        <Notice>
          The presets are starting points. NADRA and PPSC requirements differ between applications, so
          enter the exact size and KB limit your form specifies.
        </Notice>

        <div className="flex flex-wrap items-center gap-4">
          <button type="button" onClick={exportPhoto} disabled={!bmp || busy} className={primaryBtn}>
            {busy ? "Working…" : "Export JPG"}
          </button>
        </div>

        {error && <Notice tone="error">{error}</Notice>}

        {result && (
          <div className="grid gap-4 border-t border-hairline pt-8">
            <p className="tabular font-mono text-meta text-slate">
              {W}×{H}px · <span className="text-ink">{fmtBytes(result.bytes)}</span>
            </p>
            {!result.hitTarget && (
              <Notice tone="warn">
                Couldn&apos;t get under {KB} KB at {W}×{H}px. Raise the limit, or check the pixel size your form
                needs.
              </Notice>
            )}
            <div>
              <a href={result.url} download={result.name} className={primaryBtn}>
                Download {result.name} ↓
              </a>
            </div>
          </div>
        )}

        <p className="font-mono text-meta text-faint">Processed on your device. Nothing is uploaded.</p>
      </div>
    </div>
  );
}