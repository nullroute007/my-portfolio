"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Project } from "@/types";
import { socials } from "@/constants/socials";
import { CaseDrawer } from "@/components/ui/case-drawer";
import { SectionShell } from "@/components/ui/section-shell";
import { loadGsap, prefersReducedMotion } from "@/lib/gsap";
import { cn, pad2 } from "@/lib/utils";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * Card picture. Tries, in order:
 * 1. the GitHub repo's custom social preview image
 * 2. /public/images/previews/<slug>.webp (added by hand)
 * 3. /public/images/auto/<repo>.webp (screenshot made by the GitHub Action)
 * and stays invisible (the dotted placeholder shows) until a source has really loaded.
 */
function CardImg({ project }: { project: Project }) {
  const sources = [
    project.image,
    `/images/previews/${project.slug}.webp`,
    `/images/auto/${project.repo.toLowerCase()}.webp`,
  ].filter((s): s is string => Boolean(s));

  const [idx, setIdx] = useState(0);
  const [ok, setOk] = useState(false);
  const ref = useRef<HTMLImageElement>(null);
  const src = sources[idx];

  // Handles images that finished (or failed) before React attached its handlers.
  useEffect(() => {
    const el = ref.current;
    if (!el || !el.complete) return;
    if (el.naturalWidth > 0) setOk(true);
    else setIdx((i) => i + 1);
  }, [src]);

  if (!src) return null;

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={ref}
      key={src}
      src={src}
      alt=""
      loading="lazy"
      decoding="async"
      onLoad={() => setOk(true)}
      onError={() => {
        setOk(false);
        setIdx((i) => i + 1);
      }}
      className={cn(
        "absolute inset-0 size-full object-cover object-top transition-[opacity,scale] duration-700 ease-out-expo group-hover:scale-105",
        ok ? "opacity-100" : "opacity-0",
      )}
    />
  );
}

export function SelectedWork({ projects }: { projects: Project[] }) {
  const [drawer, setDrawer] = useState<number | null>(null);
  const gridRef = useRef<HTMLUListElement>(null);

  // Cards start hidden (only when motion is allowed) and rise in as they scroll into view.
  useIsoLayoutEffect(() => {
    if (prefersReducedMotion() || !gridRef.current) return;
    gridRef.current.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el) => {
      el.style.opacity = "0";
      el.style.transform = "translate3d(0, 24px, 0)";
    });
  }, []);

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid || prefersReducedMotion()) return;
    let cancelled = false;
    let triggers: { kill: () => void }[] = [];

    loadGsap().then(({ gsap, ScrollTrigger }) => {
      if (cancelled) return;
      triggers = ScrollTrigger.batch(grid.querySelectorAll("[data-reveal]"), {
        start: "top 94%",
        once: true,
        onEnter: (batch) =>
          gsap.to(batch, {
            opacity: 1,
            y: 0,
            duration: 0.7,
            ease: "expo.out",
            stagger: 0.05,
            overwrite: true,
            clearProps: "opacity,transform",
          }),
      });
    });

    return () => {
      cancelled = true;
      triggers.forEach((t) => t.kill());
    };
  }, []);

  const closeDrawer = useCallback(() => setDrawer(null), []);

  return (
    <>
      <SectionShell
        id="work"
        index="01"
        label="Selected work"
        title="Projects that shipped"
        railExtra={
          <span>
            <span className="text-accent">{pad2(projects.length)}</span> projects
          </span>
        }
      >
        <ul
          ref={gridRef}
          className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6"
        >
          {projects.map((p, i) => (
            <li key={p.slug} data-reveal>
              <button
                type="button"
                aria-haspopup="dialog"
                onClick={() => setDrawer(i)}
                className="group relative flex h-full w-full flex-col overflow-hidden border border-hairline bg-elevated text-left transition-colors duration-300 hover:border-accent/60"
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 z-10 h-0.5 origin-left scale-x-0 bg-accent transition-transform duration-500 ease-out-expo group-hover:scale-x-100"
                />

                {/* Screenshot area */}
                <div className="relative aspect-[16/10] overflow-hidden bg-obsidian">
                  <div
                    className="absolute inset-0 opacity-60"
                    style={{
                      backgroundImage:
                        "radial-gradient(circle, rgb(245 245 240 / 0.25) 1.2px, transparent 1.6px)",
                      backgroundSize: "10px 10px",
                    }}
                  />
                  <div className="absolute inset-0 flex flex-col justify-between p-3">
                    <span className="tabular font-mono text-[10px] text-accent">{pad2(i + 1)}</span>
                    <span className="text-base font-semibold leading-none text-ink/80">{p.name}</span>
                  </div>
                  <CardImg project={p} />
                </div>

                {/* Text */}
                <div className="flex flex-1 flex-col gap-1.5 p-3">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="truncate text-sm font-medium">{p.name}</h3>
                    <span
                      aria-hidden="true"
                      className="font-mono text-xs text-slate transition-colors group-hover:text-accent"
                    >
                      ↗
                    </span>
                  </div>
                  <p className="line-clamp-2 text-xs leading-relaxed text-slate">{p.summary}</p>
                  <p className="mt-auto truncate pt-1 font-mono text-[10px] text-faint">
                    {p.stack.join(" · ")}
                  </p>
                </div>
              </button>
            </li>
          ))}
        </ul>

        <a
          href={socials.github.href}
          target="_blank"
          rel="noopener noreferrer"
          data-cursor="magnetic"
          className="mt-10 inline-block font-mono text-meta text-slate transition-colors hover:text-accent"
        >
          All repositories on GitHub ↗
        </a>
      </SectionShell>

      <CaseDrawer project={drawer === null ? null : (projects[drawer] ?? null)} onClose={closeDrawer} />
    </>
  );
}