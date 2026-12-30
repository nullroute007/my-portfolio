"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Project } from "@/types";
import { socials } from "@/constants/socials";
import { CaseDrawer } from "@/components/ui/case-drawer";
import { SectionShell } from "@/components/ui/section-shell";
import { loadGsap } from "@/lib/gsap";
import { cn, pad2 } from "@/lib/utils";

const FINE = "(hover: hover) and (pointer: fine)";
const STAGE_H = 200;
const INITIAL_COUNT = 8;

type Quick = {
  x: (v: number) => unknown;
  y: (v: number) => unknown;
  rot: (v: number) => unknown;
  set: (p: { x: number; y: number }) => void;
};

/**
 * Preview picture for the hover card. Tries, in order:
 * 1. the GitHub repo's custom social preview image
 * 2. /public/images/previews/<slug>.webp
 * and stays invisible (the dotted card shows) until a source has really loaded.
 */
function PreviewImg({ project }: { project: Project }) {
  const sources = [project.image, `/images/previews/${project.slug}.webp`].filter(
    (s): s is string => Boolean(s),
  );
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
      decoding="async"
      fetchPriority="low"
      onLoad={() => setOk(true)}
      onError={() => {
        setOk(false);
        setIdx((i) => i + 1);
      }}
      className={cn(
        "absolute inset-0 size-full object-cover transition-opacity duration-300",
        ok ? "opacity-100" : "opacity-0",
      )}
    />
  );
}

export function SelectedWork({ projects }: { projects: Project[] }) {
  const [active, setActive] = useState<number | null>(null);
  const [last, setLast] = useState(0);
  const [drawer, setDrawer] = useState<number | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [seen, setSeen] = useState<Record<number, true>>({});

  const stageRef = useRef<HTMLDivElement>(null);
  const quick = useRef<Quick | null>(null);
  const lastX = useRef(0);
  const settle = useRef<number | undefined>(undefined);

  const shown = expanded ? projects : projects.slice(0, INITIAL_COUNT);
  const hiddenCount = projects.length - shown.length;
  const canToggle = projects.length > INITIAL_COUNT;

  const markSeen = (i: number) => setSeen((s) => (s[i] ? s : { ...s, [i]: true }));

  // Floating preview card follows the pointer with inertia (mouse devices only).
  useEffect(() => {
    if (!window.matchMedia(FINE).matches) return;
    let off = false;
    loadGsap().then(({ gsap }) => {
      const el = stageRef.current;
      if (off || !el) return;
      gsap.set(el, { x: -9999, y: -9999 });
      quick.current = {
        x: gsap.quickTo(el, "x", { duration: 0.35, ease: "power3.out" }),
        y: gsap.quickTo(el, "y", { duration: 0.35, ease: "power3.out" }),
        rot: gsap.quickTo(el, "rotation", { duration: 0.4, ease: "power3.out" }),
        set: (p) => gsap.set(el, p),
      };
    });
    return () => {
      off = true;
      quick.current = null;
      window.clearTimeout(settle.current);
    };
  }, []);

  // The list height changes when it expands or collapses, so scroll triggers below it must be re-measured.
  useEffect(() => {
    loadGsap().then(({ ScrollTrigger }) => ScrollTrigger.refresh());
  }, [expanded]);

  const onMove = (e: React.PointerEvent) => {
    const q = quick.current;
    if (e.pointerType !== "mouse" || !q) return;
    q.x(e.clientX + 28);
    q.y(e.clientY - STAGE_H / 2);
    const dx = e.clientX - lastX.current;
    lastX.current = e.clientX;
    q.rot(Math.max(-6, Math.min(6, dx * 0.08)));
    window.clearTimeout(settle.current);
    settle.current = window.setTimeout(() => q.rot(0), 90);
  };

  const onEnter = (i: number, e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    if (active === null) {
      quick.current?.set({ x: e.clientX + 28, y: e.clientY - STAGE_H / 2 });
      lastX.current = e.clientX;
    }
    setActive(i);
    setLast(i);
    markSeen(i);
  };

  const closeDrawer = useCallback(() => setDrawer(null), []);
  const total = pad2(projects.length);

  return (
    <>
      <SectionShell
        id="work"
        index="01"
        label="Selected work"
        title="Projects that shipped"
        railExtra={
          <span aria-live="off">
            <span className="text-accent">{pad2(last + 1)}</span> / {total}
          </span>
        }
      >
        <ul
          data-cursor="preview"
          onPointerMove={onMove}
          onPointerLeave={() => setActive(null)}
          className="border-t border-hairline-soft"
        >
          {shown.map((p, i) => (
            <li
              key={p.slug}
              style={i >= INITIAL_COUNT ? { animationDelay: `${(i - INITIAL_COUNT) * 40}ms` } : undefined}
              className={cn(
                "border-b border-hairline-soft transition-opacity duration-300",
                i >= INITIAL_COUNT && "rise-in",
                active !== null && active !== i && "opacity-35",
              )}
            >
              <button
                type="button"
                aria-haspopup="dialog"
                onClick={() => setDrawer(i)}
                onPointerEnter={(e) => onEnter(i, e)}
                onFocus={() => {
                  setActive(i);
                  setLast(i);
                  markSeen(i);
                }}
                onBlur={() => setActive(null)}
                style={{ paddingBlock: "clamp(1.5rem, 2.5vw, 2.25rem)" }}
                className="grid w-full grid-cols-[2.5rem_1fr_auto] items-baseline gap-x-4 text-left md:grid-cols-[4rem_1fr_auto_auto] md:gap-x-10"
              >
                <span className="tabular font-mono text-meta text-slate">{pad2(i + 1)}</span>
                <span
                  className={cn(
                    "text-h3 font-medium transition-[transform,color] duration-500 ease-out-expo",
                    active === i && "translate-x-4 text-accent",
                  )}
                >
                  {p.name}
                </span>
                <span className="hidden font-mono text-meta text-slate md:block">
                  {p.stack.join(", ")}
                </span>
                <span
                  aria-hidden="true"
                  className={cn("font-mono text-slate transition-colors", active === i && "text-accent")}
                >
                  ↗
                </span>
              </button>
            </li>
          ))}
        </ul>

        <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3 font-mono text-meta text-slate">
          {canToggle && (
            <button
              type="button"
              data-cursor="magnetic"
              aria-expanded={expanded}
              onClick={() => setExpanded((v) => !v)}
              className="rounded-full border border-hairline px-5 py-2 text-ink transition-colors hover:border-accent hover:text-accent"
            >
              {expanded ? "Show fewer ↑" : `Show all ${projects.length} projects ↓ (+${hiddenCount})`}
            </button>
          )}
          <a
            href={socials.github.href}
            target="_blank"
            rel="noopener noreferrer"
            data-cursor="magnetic"
            className="transition-colors hover:text-accent"
          >
            All repositories on GitHub ↗
          </a>
        </div>
      </SectionShell>

      {/* Floating preview card. Pictures load only after a project has been hovered once. */}
      <div
        ref={stageRef}
        aria-hidden="true"
        className={cn(
          "pointer-events-none fixed left-0 top-0 z-40 hidden h-[200px] w-[320px] overflow-hidden rounded-lg border border-accent/40 bg-elevated transition-[opacity,scale] duration-300 [@media(hover:hover)_and_(pointer:fine)]:block",
          active === null ? "scale-90 opacity-0" : "scale-100 opacity-100",
        )}
      >
        {shown.map((p, i) => (
          <div
            key={p.slug}
            className={cn(
              "absolute inset-0 transition-[opacity,scale] duration-[280ms]",
              active === i ? "scale-100 opacity-100" : "scale-[1.06] opacity-0",
            )}
          >
            {/* Dotted backdrop, in the spirit of the hero name */}
            <div
              className="absolute inset-0 opacity-60"
              style={{
                backgroundImage:
                  "radial-gradient(circle, rgb(245 245 240 / 0.28) 1.2px, transparent 1.6px)",
                backgroundSize: "12px 12px",
              }}
            />
            <div className="relative flex h-full flex-col justify-between p-5">
              <div className="flex items-center justify-between font-mono text-meta">
                <span className="tabular text-accent">{pad2(i + 1)}</span>
                <span className="text-slate">{p.stack.slice(0, 2).join(" · ")}</span>
              </div>
              <span className="text-h3 font-semibold leading-none">{p.name}</span>
            </div>
            {(active === i || seen[i]) && <PreviewImg project={p} />}
          </div>
        ))}
      </div>

      <CaseDrawer project={drawer === null ? null : (shown[drawer] ?? null)} onClose={closeDrawer} />
    </>
  );
}