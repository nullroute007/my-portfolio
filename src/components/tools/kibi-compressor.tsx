"use client";

import { useCallback, useEffect, useState } from "react";
import {
  compressImageFile,
  compressPdfFile,
  extFor,
  type CompressResult,
  type ImageMime,
} from "@/lib/compress";
import { Dropzone, Field, Notice, fieldCls, fmtBytes, ghostBtn, primaryBtn } from "./tool-ui";

const PRESET_KB = [20, 50, 100, 200, 500];

type Result = {
  url: string;
  name: string;
  bytes: number;
  before: number;
  hitTarget: boolean;
  isPdf: boolean;
  dims?: string;
  pages?: number;
};

export function KibiCompressor() {
  const [file, setFile] = useState<File | null>(null);
  const [targetKB, setTargetKB] = useState(100);
  const [mime, setMime] = useState<ImageMime>("image/jpeg");
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);

  useEffect(() => {
    return () => {
      if (result) URL.revokeObjectURL(result.url);
    };
  }, [result]);

  const isPdf = !!file && (file.type === "application/pdf" || /\.pdf$/i.test(file.name));

  const pick = useCallback((f: File) => {
    setFile(f);
    setResult(null);
    setError(null);
  }, []);

  async function run() {
    if (!file) return;
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const target = Math.round(targetKB * 1024);
      const r: CompressResult & { pages?: number } = isPdf
        ? await compressPdfFile(file, target, setProgress)
        : await compressImageFile(file, target, mime, setProgress);
      const base = file.name.replace(/\.[^.]+$/, "");
      const ext = isPdf ? "pdf" : extFor(r.blob.type);
      setResult({
        url: URL.createObjectURL(r.blob),
        name: `${base}-${targetKB}kb.${ext}`,
        bytes: r.blob.size,
        before: file.size,
        hitTarget: r.hitTarget,
        isPdf,
        dims: isPdf ? undefined : `${r.width}×${r.height}px`,
        pages: r.pages,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setBusy(false);
      setProgress("");
    }
  }

  return (
    <div className="grid gap-8 border border-hairline bg-elevated p-6 md:p-10">
      <Dropzone accept="application/pdf,image/jpeg,image/png,image/webp" onFile={pick}>
        {file ? (
          <>
            <span className="text-lead font-medium">{file.name}</span>
            <span className="font-mono text-meta text-slate">
              {fmtBytes(file.size)} · {isPdf ? "PDF" : "Image"} · click to change
            </span>
          </>
        ) : (
          <>
            <span className="text-lead font-medium">Drop a PDF or image here</span>
            <span className="font-mono text-meta text-slate">or click to choose a file</span>
          </>
        )}
      </Dropzone>

      <div className="grid gap-8 md:grid-cols-2">
        <div className="grid gap-3">
          <Field label="Target size (KB)">
            <input
              type="number"
              min={5}
              max={10000}
              value={targetKB}
              onChange={(e) => setTargetKB(Math.max(5, Math.min(10000, Number(e.target.value) || 5)))}
              className={fieldCls}
            />
          </Field>
          <div className="flex flex-wrap gap-2">
            {PRESET_KB.map((kb) => (
              <button
                key={kb}
                type="button"
                onClick={() => setTargetKB(kb)}
                className={`${ghostBtn} ${targetKB === kb ? "border-accent text-accent" : ""}`}
              >
                {kb} KB
              </button>
            ))}
          </div>
        </div>

        {!isPdf && (
          <div className="grid content-start gap-2">
            <span className="font-mono text-meta text-slate">Output format</span>
            <div className="flex gap-2">
              {(["image/jpeg", "image/webp"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMime(m)}
                  className={`${ghostBtn} ${mime === m ? "border-accent text-accent" : ""}`}
                >
                  {m === "image/jpeg" ? "JPG" : "WebP"}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {isPdf && (
        <Notice tone="warn">
          To reach a small size, each PDF page is converted to an image. The result looks the same, but its
          text can no longer be selected or searched.
        </Notice>
      )}

      <div className="flex flex-wrap items-center gap-4">
        <button type="button" onClick={run} disabled={!file || busy} className={primaryBtn}>
          {busy ? "Working…" : "Compress"}
        </button>
        {busy && <span className="font-mono text-meta text-slate">{progress}</span>}
      </div>

      {error && <Notice tone="error">{error}</Notice>}

      {result && (
        <div className="grid gap-4 border-t border-hairline pt-8">
          <p className="tabular font-mono text-meta text-slate">
            {fmtBytes(result.before)} → <span className="text-ink">{fmtBytes(result.bytes)}</span>
            {result.dims ? ` · ${result.dims}` : ""}
            {result.pages ? ` · ${result.pages} page${result.pages > 1 ? "s" : ""}` : ""}
          </p>
          {!result.hitTarget && (
            <Notice tone="warn">
              Couldn&apos;t reach {targetKB} KB without making the file unreadable. This is the smallest
              version. Try a higher limit.
            </Notice>
          )}
          {result.bytes >= result.before && (
            <Notice>The original was already at or below this size, so the output isn&apos;t smaller.</Notice>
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
  );
}