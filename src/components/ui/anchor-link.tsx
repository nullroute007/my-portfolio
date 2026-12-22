"use client";

import type { ReactNode } from "react";
import { scrollToTarget } from "@/lib/scroll";

type Props = { href: string; className?: string; magnetic?: boolean; children: ReactNode };

/** In-page link that scrolls through Lenis (falls back to native scrolling). */
export function AnchorLink({ href, className, magnetic = false, children }: Props) {
  return (
    <a
      href={href}
      data-cursor={magnetic ? "magnetic" : undefined}
      onClick={(e) => {
        e.preventDefault();
        scrollToTarget(href);
      }}
      className={className}
    >
      {children}
    </a>
  );
}