"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { siteConfig } from "@/config/site";
import { scrollToTarget } from "@/lib/scroll";
import { ClockPkt } from "@/components/ui/clock-pkt";
import { ScrambleText } from "@/components/ui/scramble-text";
import { MenuDrawer } from "./menu-drawer";

// About and Skills live in the menu only, so the header bar stays uncluttered.
const INLINE_LINKS = siteConfig.nav.filter((n) => n.label !== "About" && n.label !== "Skills");

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    triggerRef.current?.focus();
  }, []);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 h-[var(--header-h)] border-b transition-[background-color,border-color,backdrop-filter] duration-300 ${
          scrolled
            ? "border-hairline bg-glass backdrop-blur-[16px]"
            : "border-transparent bg-transparent"
        }`}
      >
        <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between px-[var(--gutter)]">
          <a
            href="#top"
            data-cursor="magnetic"
            onClick={(e) => {
              e.preventDefault();
              scrollToTarget("#top");
            }}
            className="text-lg font-semibold uppercase tracking-tight transition-colors hover:text-accent"
          >
            <ScrambleText text={siteConfig.name} />
          </a>

          <div className="flex items-center gap-8">
            <nav aria-label="Quick links" className="hidden items-center gap-8 md:flex">
              {INLINE_LINKS.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  data-cursor="magnetic"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToTarget(l.href);
                  }}
                  className="relative text-sm text-slate transition-colors hover:text-ink after:absolute after:inset-x-0 after:-bottom-1 after:h-px after:origin-left after:scale-x-0 after:bg-accent after:transition-transform after:duration-500 after:ease-out-expo hover:after:scale-x-100"
                >
                  {l.label}
                </a>
              ))}
            </nav>

            <ClockPkt className="hidden text-[11px] text-slate xl:inline" />

            <button
              ref={triggerRef}
              type="button"
              data-cursor="magnetic"
              aria-haspopup="dialog"
              aria-expanded={open}
              onClick={() => setOpen(true)}
              className="rounded-full bg-accent px-5 py-2 font-mono text-meta font-medium text-obsidian transition-opacity hover:opacity-85"
            >
              Menu
            </button>
          </div>
        </div>
      </header>

      <MenuDrawer open={open} onClose={close} />
    </>
  );
}