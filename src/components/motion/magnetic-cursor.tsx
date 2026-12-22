"use client";

import { useEffect, useRef } from "react";
import { loadGsap } from "@/lib/gsap";

type CursorState = "default" | "magnetic" | "tool";
const FINE = "(hover: hover) and (pointer: fine)";

const rgba = (hex: string, a: number) => {
  const n = parseInt(hex.replace("#", ""), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};

/**
 * A single small accent dot that follows the mouse.
 * - on [data-cursor="magnetic"] it opens into a small ring and the target is pulled toward the pointer
 * - on [data-cursor="tool"] it becomes a "LAUNCH TOOL" pill
 */
export function MagneticCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!window.matchMedia(FINE).matches) return;
    const dot = dotRef.current;
    const label = labelRef.current;
    if (!dot || !label) return;

    const accent =
      getComputedStyle(document.documentElement).getPropertyValue("--color-accent").trim() || "#d6ff2e";

    let disposed = false;
    let cleanup = () => {};

    loadGsap().then(({ gsap }) => {
      if (disposed) return;
      document.documentElement.classList.add("has-cursor");

      gsap.set(dot, { xPercent: -50, yPercent: -50, opacity: 0 });
      const moveX = gsap.quickTo(dot, "x", { duration: 0.14, ease: "power3.out" });
      const moveY = gsap.quickTo(dot, "y", { duration: 0.14, ease: "power3.out" });

      let state: CursorState | "init" = "init";
      let magnet: HTMLElement | null = null;
      let placed = false;

      const release = (el: HTMLElement) =>
        gsap.to(el, { x: 0, y: 0, duration: 0.6, ease: "elastic.out(1, 0.4)" });

      const apply = (next: CursorState) => {
        if (next === state) return;
        state = next;
        const base = { duration: 0.3, ease: "power3.out", overwrite: "auto" as const };
        if (next === "tool") {
          gsap.to(dot, { ...base, width: 128, height: 34, backgroundColor: accent, borderColor: accent });
          gsap.to(label, { opacity: 1, duration: 0.2, delay: 0.1 });
          return;
        }
        gsap.to(label, { opacity: 0, duration: 0.15 });
        if (next === "magnetic") {
          gsap.to(dot, { ...base, width: 44, height: 44, backgroundColor: rgba(accent, 0.12), borderColor: accent });
        } else {
          gsap.to(dot, { ...base, width: 8, height: 8, backgroundColor: accent, borderColor: accent });
        }
      };

      const onMove = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        if (!placed) {
          placed = true;
          gsap.set(dot, { x: e.clientX, y: e.clientY });
          gsap.to(dot, { opacity: 1, duration: 0.3 });
        } else {
          moveX(e.clientX);
          moveY(e.clientY);
        }

        const host = (e.target as Element | null)?.closest<HTMLElement>("[data-cursor]") ?? null;
        const kind = host?.dataset.cursor;
        const next: CursorState = kind === "magnetic" || kind === "tool" ? kind : "default";

        if (next === "magnetic" && host) {
          if (magnet && magnet !== host) release(magnet);
          magnet = host;
          const r = host.getBoundingClientRect();
          const cx = r.left + r.width / 2 - Number(gsap.getProperty(host, "x"));
          const cy = r.top + r.height / 2 - Number(gsap.getProperty(host, "y"));
          gsap.to(host, { x: (e.clientX - cx) * 0.25, y: (e.clientY - cy) * 0.25, duration: 0.3, ease: "power3.out" });
        } else if (magnet) {
          release(magnet);
          magnet = null;
        }
        apply(next);
      };

      const onLeave = () => {
        state = "init";
        gsap.to(dot, { opacity: 0, duration: 0.2 });
      };
      const onEnter = () => {
        if (placed) gsap.to(dot, { opacity: 1, duration: 0.3 });
      };

      window.addEventListener("pointermove", onMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
      document.documentElement.addEventListener("pointerenter", onEnter);

      cleanup = () => {
        window.removeEventListener("pointermove", onMove);
        document.documentElement.removeEventListener("pointerleave", onLeave);
        document.documentElement.removeEventListener("pointerenter", onEnter);
        document.documentElement.classList.remove("has-cursor");
        if (magnet) gsap.set(magnet, { x: 0, y: 0 });
        gsap.killTweensOf([dot, label]);
      };
    });

    return () => {
      disposed = true;
      cleanup();
    };
  }, []);

  return (
    <div
      ref={dotRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[9999] hidden size-2 rounded-full border border-accent bg-accent opacity-0 [@media(hover:hover)_and_(pointer:fine)]:block"
    >
      <span
        ref={labelRef}
        className="absolute inset-0 grid place-items-center whitespace-nowrap font-mono text-[10px] font-medium text-obsidian opacity-0"
      >
        LAUNCH TOOL ↗
      </span>
    </div>
  );
}