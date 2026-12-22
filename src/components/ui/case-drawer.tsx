"use client";

import { useEffect, useRef, useState } from "react";
import type { Project } from "@/types";
import { cn } from "@/lib/utils";
import { setScrollLocked } from "@/lib/scroll";

type Props = { project: Project | null; onClose: () => void };

const dateFmt = new Intl.DateTimeFormat("en-GB", {
  day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Karachi",
});

export function CaseDrawer({ project, onClose }: Props) {
  const open = project !== null;
  const closeRef = useRef<HTMLButtonElement>(null);
  // Keep the last project mounted so content doesn't vanish during the slide-out.
  const [shown, setShown] = useState<Project | null>(null);

  useEffect(() => {
    if (project) setShown(project);
  }, [project]);

  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    setScrollLocked(true);
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      setScrollLocked(false);
      opener?.focus?.();
    };
  }, [open, onClose]);

  const external = (url: string) => url.startsWith("http");

  return (
    <div
      className={cn("fixed inset-0 z-[55]", open ? "pointer-events-auto" : "pointer-events-none")}
      aria-hidden={!open}
      inert={!open}
    >
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close project details"
        onClick={onClose}
        className={cn(
          "absolute inset-0 bg-obsidian/70 transition-opacity duration-500",
          open ? "opacity-100" : "opacity-0",
        )}
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label={shown?.name}
        data-lenis-prevent
        className={cn(
          "absolute right-0 top-0 flex h-full w-full max-w-[640px] flex-col overflow-y-auto border-l border-hairline bg-elevated p-[var(--gutter)] transition-transform duration-[650ms] ease-in-out-expo",
          open ? "translate-x-0" : "translate-x-full",
        )}
      >
        <div className="flex items-center justify-between font-mono text-meta text-slate">
          <span className="tabular">{shown?.index}</span>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="rounded-full border border-hairline px-4 py-1.5 text-ink transition-colors hover:bg-signal hover:text-obsidian"
          >
            Close
          </button>
        </div>

        {shown && (
          <div className="mt-16 flex flex-1 flex-col">
            <h3 className="text-h2 font-medium">{shown.name}</h3>
            <p className="mt-6 text-lead text-slate">{shown.summary}</p>

            <dl className="mt-12 grid grid-cols-2 gap-x-6 gap-y-6 border-t border-hairline pt-6 font-mono text-meta">
              <div>
                <dt className="text-slate">Stack</dt>
                <dd className="mt-1 text-ink">{shown.stack.join(", ")}</dd>
              </div>
              <div>
                <dt className="text-slate">Repository</dt>
                <dd className="mt-1 text-ink">{shown.repo}</dd>
              </div>
              {shown.stars !== undefined && (
                <div>
                  <dt className="text-slate">Stars</dt>
                  <dd className="tabular mt-1 text-ink">{shown.stars}</dd>
                </div>
              )}
              {shown.pushedAt && (
                <div>
                  <dt className="text-slate">Last push</dt>
                  <dd className="mt-1 text-ink">{dateFmt.format(new Date(shown.pushedAt))}</dd>
                </div>
              )}
            </dl>

            <div className="mt-auto flex flex-wrap gap-3 pt-12">
              {shown.liveUrl && (
                <a
                  href={shown.liveUrl}
                  {...(external(shown.liveUrl) ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="rounded-full bg-signal px-5 py-2.5 font-mono text-meta font-medium text-obsidian transition-opacity hover:opacity-85"
                >
                  Open live demo ↗
                </a>
              )}
              <a
                href={shown.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-hairline px-5 py-2.5 font-mono text-meta text-ink transition-colors hover:bg-signal hover:text-obsidian"
              >
                GitHub source ↗
              </a>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}