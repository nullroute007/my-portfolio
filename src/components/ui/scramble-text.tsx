"use client";

import { useRef } from "react";
import { prefersReducedMotion } from "@/lib/gsap";
import { runScramble } from "@/lib/scramble";

/** Text that shuffles and resolves on mouse hover or keyboard focus. Screen readers read the real text. */
export function ScrambleText({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const cancel = useRef<(() => void) | null>(null);

  const play = () => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    if (!el.style.minWidth) el.style.minWidth = `${el.getBoundingClientRect().width}px`;
    cancel.current?.();
    cancel.current = runScramble(el, text);
  };

  return (
    <span
      className={className}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") play();
      }}
      onFocus={play}
    >
      <span className="sr-only">{text}</span>
      <span ref={ref} aria-hidden="true" className="inline-block">
        {text}
      </span>
    </span>
  );
}