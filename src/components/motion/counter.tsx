"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { loadGsap, prefersReducedMotion } from "@/lib/gsap";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;
const fmt = new Intl.NumberFormat("en-US");

type Props = {
  value: number;
  prefix?: string;
  suffix?: string;
  /** Minimum width in ch so digit changes never shift neighbours. */
  minCh?: number;
  className?: string;
};

/** Tabular roll-up: 0 → value over 1.6s (power3.out), once, at top 85%. */
export function Counter({ value, prefix = "", suffix = "", minCh, className }: Props) {
  const ref = useRef<HTMLSpanElement>(null);

  useIsoLayoutEffect(() => {
    if (prefersReducedMotion() || !ref.current) return;
    ref.current.textContent = `${prefix}0${suffix}`;
  }, [prefix, suffix]);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    let kill: (() => void) | undefined;
    let cancelled = false;

    loadGsap().then(({ gsap, ScrollTrigger }) => {
      if (cancelled) return;
      const proxy = { n: 0 };
      const st = ScrollTrigger.create({
        trigger: el,
        start: "top 85%",
        once: true,
        onEnter: () => {
          gsap.to(proxy, {
            n: value,
            duration: 1.6,
            ease: "power3.out",
            onUpdate: () => {
              el.textContent = `${prefix}${fmt.format(Math.round(proxy.n))}${suffix}`;
            },
          });
        },
      });
      kill = () => st.kill();
    });

    return () => {
      cancelled = true;
      kill?.();
    };
  }, [value, prefix, suffix]);

  return (
    <span
      ref={ref}
      className={`tabular inline-block ${className ?? ""}`}
      style={minCh ? { minWidth: `${minCh}ch` } : undefined}
    >
      {prefix}
      {fmt.format(value)}
      {suffix}
    </span>
  );
}