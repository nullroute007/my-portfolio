"use client";

import { useEffect, useLayoutEffect, useRef, type ElementType } from "react";
import { loadGsap, prefersReducedMotion } from "@/lib/gsap";

type Props = {
  /** Plain text. Wrap a word in *asterisks* to set it in the italic serif accent. */
  children: string;
  as?: "h1" | "h2" | "h3" | "p" | "div" | "span";
  className?: string;
  start?: string;
  delay?: number;
};

type Token = { text: string; italic: boolean; tail: string };

function tokenize(input: string): Token[] {
  return input.split(/\s+/).filter(Boolean).map((w) => {
    const m = /^\*(.+)\*(.*)$/.exec(w);
    return m ? { text: m[1]!, italic: true, tail: m[2]! } : { text: w, italic: false, tail: "" };
  });
}

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * Masked line reveal: each word sits in an overflow-hidden mask, and words are
 * grouped into visual lines at trigger time so the stagger is per line.
 * Content is fully visible without JS or under reduced motion.
 */
export function MaskedReveal({ children, as = "div", className, start = "top 88%", delay = 0 }: Props) {
  const Tag = as as ElementType;
  const ref = useRef<HTMLElement>(null);
  const tokens = tokenize(children);

  useIsoLayoutEffect(() => {
    if (prefersReducedMotion() || !ref.current) return;
    ref.current.querySelectorAll<HTMLElement>("[data-mr-inner]").forEach((n) => {
      n.style.transform = "translate3d(0, 110%, 0)";
    });
  }, []);

  useEffect(() => {
    const root = ref.current;
    if (!root || prefersReducedMotion()) return;
    let trigger: { kill: () => void } | undefined;
    let cancelled = false;

    loadGsap().then(({ gsap, ScrollTrigger }) => {
      if (cancelled) return;
      trigger = ScrollTrigger.create({
        trigger: root,
        start,
        once: true,
        onEnter: () => {
          const masks = Array.from(root.querySelectorAll<HTMLElement>("[data-mr-mask]"));
          const lines = new Map<number, HTMLElement[]>();
          masks.forEach((m) => {
            const inner = m.firstElementChild as HTMLElement;
            const key = m.offsetTop;
            lines.set(key, [...(lines.get(key) ?? []), inner]);
          });
          const ordered = [...lines.entries()].sort((a, b) => a[0] - b[0]);
          ordered.forEach(([, inners], i) => {
            gsap.to(inners, {
              y: 0,
              yPercent: 0,
              duration: 0.85,
              ease: "expo.out",
              delay: delay + i * 0.06,
              onStart: () => inners.forEach((n) => (n.style.transform = "")),
              overwrite: true,
              startAt: { yPercent: 110 },
            });
          });
        },
      });
    });

    return () => {
      cancelled = true;
      trigger?.kill();
    };
  }, [start, delay]);

  return (
    <Tag ref={ref} className={className} aria-label={children.replace(/\*/g, "")}>
      {tokens.map((t, i) => (
        <span key={i} aria-hidden="true">
          <span
            data-mr-mask
            className="inline-block overflow-hidden align-top pb-[0.14em] -mb-[0.14em]"
          >
            <span data-mr-inner className="inline-block will-change-transform">
              {t.italic ? (
                <em className="font-serif font-normal italic text-[1.08em] text-accent">{t.text}</em>
              ) : (
                t.text
              )}
              {t.tail}
            </span>
          </span>
          {i < tokens.length - 1 ? " " : ""}
        </span>
      ))}
    </Tag>
  );
}