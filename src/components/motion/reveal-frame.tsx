"use client";

import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import { loadGsap, prefersReducedMotion } from "@/lib/gsap";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

type Props = { children: ReactNode; className?: string; delay?: number };

/** Wipes the frame open (bottom to top) while the content eases from 1.15x to 1x. */
export function RevealFrame({ children, className, delay = 0.2 }: Props) {
  const frameRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  useIsoLayoutEffect(() => {
    if (prefersReducedMotion() || !frameRef.current || !innerRef.current) return;
    frameRef.current.style.clipPath = "inset(100% 0% 0% 0%)";
    innerRef.current.style.transform = "scale(1.15)";
  }, []);

  useEffect(() => {
    const frame = frameRef.current;
    const inner = innerRef.current;
    if (!frame || !inner || prefersReducedMotion()) return;
    let off = false;

    loadGsap().then(({ gsap }) => {
      if (off) return;
      gsap.to(frame, {
        clipPath: "inset(0% 0% 0% 0%)",
        duration: 1.2,
        ease: "expo.inOut",
        delay,
        onComplete: () => {
          frame.style.clipPath = "";
        },
      });
      gsap.to(inner, { scale: 1, duration: 1.8, ease: "expo.out", delay });
    });

    return () => {
      off = true;
    };
  }, [delay]);

  return (
    <div ref={frameRef} className={className}>
      <div ref={innerRef} className="absolute inset-0 will-change-transform">
        {children}
      </div>
    </div>
  );
}