"use client";

import dynamic from "next/dynamic";

function Skeleton() {
  return (
    <div className="grid min-h-64 place-items-center border border-hairline bg-elevated font-mono text-meta text-slate">
      Loading tool…
    </div>
  );
}

const Kibi = dynamic(() => import("./kibi-compressor").then((m) => m.KibiCompressor), {
  ssr: false,
  loading: Skeleton,
});
const Studio = dynamic(() => import("./photo-studio").then((m) => m.PhotoStudio), {
  ssr: false,
  loading: Skeleton,
});

export function ToolLoader({ slug }: { slug: string }) {
  if (slug === "pdf-compressor") return <Kibi />;
  if (slug === "photo-studio") return <Studio />;
  return null;
}