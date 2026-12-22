"use client";

import { scrollToTarget } from "@/lib/scroll";

export function BackToTop({ className }: { className?: string }) {
  return (
    <button type="button" onClick={() => scrollToTarget("#top")} className={className}>
      Back to top ↑
    </button>
  );
}