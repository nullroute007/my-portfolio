"use client";

import { useState, type ReactNode } from "react";

export const fmtBytes = (b: number): string =>
  b < 1024
    ? `${b} B`
    : b < 1024 * 1024
      ? `${(b / 1024).toFixed(1)} KB`
      : `${(b / 1024 / 1024).toFixed(2)} MB`;

export const primaryBtn =
  "inline-block rounded-full bg-signal px-6 py-3 font-mono text-meta font-medium text-obsidian transition-colors hover:bg-accent disabled:pointer-events-none disabled:opacity-40";
export const ghostBtn =
  "rounded-full border border-hairline px-4 py-2 font-mono text-meta text-ink transition-colors hover:border-accent hover:text-accent";
export const fieldCls =
  "tabular w-full border-b border-hairline bg-transparent py-2 font-mono text-ink outline-none transition-colors focus:border-accent";

export function Dropzone({
  accept,
  onFile,
  children,
}: {
  accept: string;
  onFile: (f: File) => void;
  children: ReactNode;
}) {
  const [over, setOver] = useState(false);
  return (
    <label
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        const f = e.dataTransfer.files[0];
        if (f) onFile(f);
      }}
      className={`flex min-h-40 cursor-pointer flex-col items-center justify-center gap-2 border border-dashed p-8 text-center transition-colors focus-within:border-accent ${
        over ? "border-accent bg-obsidian" : "border-hairline hover:border-slate"
      }`}
    >
      <input
        type="file"
        accept={accept}
        className="sr-only"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onFile(f);
          e.target.value = "";
        }}
      />
      {children}
    </label>
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block font-mono text-meta text-slate">{label}</span>
      {children}
    </label>
  );
}

export function Notice({ tone = "info", children }: { tone?: "info" | "warn" | "error"; children: ReactNode }) {
  const color =
    tone === "error" ? "border-red-400/40 text-red-300" : tone === "warn" ? "border-accent/50 text-ink" : "border-hairline text-slate";
  return <p className={`border-l-2 py-1 pl-4 font-mono text-meta ${color}`}>{children}</p>;
}