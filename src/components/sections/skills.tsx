"use client";

import { useEffect, useLayoutEffect, useRef, type CSSProperties, type PointerEvent } from "react";
import type { IconType } from "react-icons";
import { LuLayoutDashboard, LuPalette } from "react-icons/lu";
import {
  SiDjango,
  SiDocker,
  SiFigma,
  SiFirebase,
  SiGo,
  SiJavascript,
  SiNextdotjs,
  SiPython,
  SiReact,
  SiTypescript,
} from "react-icons/si";
import { SectionShell } from "@/components/ui/section-shell";
import { loadGsap, prefersReducedMotion } from "@/lib/gsap";
import { pad2 } from "@/lib/utils";

type Skill = { name: string; kind: string; Icon: IconType; color: string };

const skills: Skill[] = [
  { name: "JavaScript", kind: "Language", Icon: SiJavascript, color: "#f7df1e" },
  { name: "Next.js", kind: "Framework", Icon: SiNextdotjs, color: "#ffffff" },
  { name: "React", kind: "Library", Icon: SiReact, color: "#61dafb" },
  { name: "TypeScript", kind: "Language", Icon: SiTypescript, color: "#3178c6" },
  { name: "Python", kind: "Language", Icon: SiPython, color: "#4b8bbe" },
  { name: "Go", kind: "Language", Icon: SiGo, color: "#00add8" },
  { name: "Docker", kind: "DevOps", Icon: SiDocker, color: "#2496ed" },
  { name: "UI/UX Design", kind: "Design", Icon: LuLayoutDashboard, color: "#d6ff2e" },
  { name: "Design", kind: "Visual Design", Icon: LuPalette, color: "#5cc8b8" },
  { name: "Django", kind: "Framework", Icon: SiDjango, color: "#44b78b" },
  { name: "Figma", kind: "Tool", Icon: SiFigma, color: "#f24e1e" },
  { name: "Firebase", kind: "Backend", Icon: SiFirebase, color: "#ffca28" },
];

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function Skills() {
  const gridRef = useRef<HTMLUListElement>(null);

  // Cards start hidden (only when motion is allowed) and rise in as they scroll into view.
  useIsoLayoutEffect(() => {
    if (prefersReducedMotion() || !gridRef.current) return;
    gridRef.current.querySelectorAll<HTMLElement>("[data-skill]").forEach((el) => {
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
      triggers = ScrollTrigger.batch(grid.querySelectorAll("[data-skill]"), {
        start: "top 92%",
        once: true,
        onEnter: (batch) =>
          gsap.to(batch, {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: "expo.out",
            stagger: 0.07,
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

  const onMove = (e: PointerEvent<HTMLLIElement>) => {
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  return (
    <SectionShell
      id="skills"
      index="05"
      label="Skills"
      title="What I *build* with"
      railExtra={
        <span>
          <span className="text-accent">{pad2(skills.length)}</span> skills
        </span>
      }
    >
      <ul
        ref={gridRef}
        className="grid grid-cols-2 gap-px border border-hairline bg-hairline md:grid-cols-3 xl:grid-cols-4"
      >
        {skills.map(({ name, kind, Icon, color }, i) => (
          <li
            key={name}
            data-skill
            onPointerMove={onMove}
            style={{ "--brand": color } as CSSProperties}
            className="group relative min-h-[168px] overflow-hidden bg-obsidian p-5 md:p-6"
          >
            {/* Soft spotlight that follows the mouse, in the skill's own colour */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
              style={{
                background:
                  "radial-gradient(220px circle at var(--mx, 50%) var(--my, 50%), color-mix(in srgb, var(--brand) 16%, transparent), transparent 70%)",
              }}
            />
            <div className="relative flex h-full flex-col justify-between">
              <div className="flex items-start justify-between font-mono text-meta text-slate">
                <span className="tabular">{pad2(i + 1)}</span>
                <span>{kind}</span>
              </div>
              <div>
                <Icon
                  aria-hidden="true"
                  className="mb-5 size-9 text-ink/70 transition-[color,scale] duration-300 group-hover:scale-110 group-hover:[color:var(--brand)]"
                />
                <h3 className="text-lead font-medium">{name}</h3>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </SectionShell>
  );
}