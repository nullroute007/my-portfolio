"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { loadGsap, prefersReducedMotion } from "@/lib/gsap";
import { cn } from "@/lib/utils";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

type Props = { className?: string; soft?: boolean; start?: string };

/** 1px rule that draws from the left (scaleX 0 → 1) when it enters the viewport. */
export function HairlineDraw({ className, soft = false, start = "top 90%" }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useIsoLayoutEffect(() => {
    if (prefersReducedMotion() || !ref.current) return;
    ref.current.style.transform = "scaleX(0)";
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    let kill: (() => void) | undefined;
    let cancelled = false;

    loadGsap().then(({ gsap, ScrollTrigger }) => {
      if (cancelled) return;
      const st = ScrollTrigger.create({
        trigger: el,
        start,
        once: true,
        onEnter: () => {
          gsap.fromTo(
            el,
            { scaleX: 0 },
            {
              scaleX: 1,
              duration: 1.1,
              ease: "expo.inOut",
              onComplete: () => {
                el.style.transform = "";
              },
            },
          );
        },
      });
      kill = () => st.kill();
    });

    return () => {
      cancelled = true;
      kill?.();
    };
  }, [start]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={cn(
        "h-px w-full origin-left",
        soft ? "bg-hairline-soft" : "bg-hairline",
        className,
      )}
    />
  );
}