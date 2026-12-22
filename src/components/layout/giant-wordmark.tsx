"use client";

import { useRef } from "react";
import { siteConfig } from "@/config/site";
import { prefersReducedMotion } from "@/lib/gsap";
import { runScramble } from "@/lib/scramble";

/**
 * Edge-to-edge wordmark. textLength pins it flush to both gutters at every viewport size.
 * On mouse hover the letters scramble and settle, and the colour turns accent.
 */
export function GiantWordmark() {
  const ref = useRef<SVGTextElement>(null);
  const cancel = useRef<(() => void) | null>(null);

  const play = () => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    cancel.current?.();
    cancel.current = runScramble(el, siteConfig.name, 900);
  };

  return (
    <svg
      viewBox="0 0 790 84"
      role="img"
      aria-label={siteConfig.name}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") play();
      }}
      className="block h-auto w-full text-ink transition-colors duration-300 hover:text-accent"
      preserveAspectRatio="xMidYMid meet"
    >
      <text
        ref={ref}
        x="0"
        y="78"
        textLength="790"
        lengthAdjust="spacingAndGlyphs"
        fill="currentColor"
        style={{
          fontFamily: "var(--font-sans)",
          fontWeight: 700,
          fontSize: 100,
          letterSpacing: "-0.04em",
        }}
      >
        {siteConfig.name}
      </text>
    </svg>
  );
}