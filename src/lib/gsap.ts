type GsapModule = typeof import("gsap");
type STModule = typeof import("gsap/ScrollTrigger");

export type GsapBundle = {
  gsap: GsapModule["gsap"];
  ScrollTrigger: STModule["ScrollTrigger"];
};

let cached: Promise<GsapBundle> | null = null;

/** Lazy-loads GSAP + ScrollTrigger once, keeping them out of the initial bundle. */
export function loadGsap(): Promise<GsapBundle> {
  cached ??= Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(([g, s]) => {
    g.gsap.registerPlugin(s.ScrollTrigger);
    return { gsap: g.gsap, ScrollTrigger: s.ScrollTrigger };
  });
  return cached;
}

export const prefersReducedMotion = (): boolean =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;