"use client";

import { useEffect, useRef } from "react";
import { siteConfig } from "@/config/site";
import { activeSocials } from "@/constants/socials";
import { loadGsap, prefersReducedMotion } from "@/lib/gsap";
import { getLenis, scrollToTarget } from "@/lib/scroll";
import { ClockPkt } from "@/components/ui/clock-pkt";

type Props = { open: boolean; onClose: () => void };

function lockScroll(lock: boolean) {
  document.body.style.overflow = lock ? "hidden" : "";
  const lenis = getLenis();
  if (lenis) {
    if (lock) lenis.stop();
    else lenis.start();
  }
}

export function MenuDrawer({ open, onClose }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const firstRun = useRef(true);

  // Curtain open / close
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;

    if (firstRun.current) {
      firstRun.current = false;
      el.style.visibility = "hidden";
      return;
    }

    const reduced = prefersReducedMotion();
    const items = el.querySelectorAll<HTMLElement>("[data-drawer-item]");

    if (open) {
      lockScroll(true);
      el.style.visibility = "visible";
      closeRef.current?.focus();
      if (reduced) {
        el.style.clipPath = "inset(0% 0% 0% 0%)";
        return;
      }
      loadGsap().then(({ gsap }) => {
        gsap.killTweensOf([el, items]);
        gsap.fromTo(
          el,
          { clipPath: "inset(0% 0% 100% 0%)" },
          { clipPath: "inset(0% 0% 0% 0%)", duration: 0.65, ease: "expo.inOut" },
        );
        gsap.fromTo(
          items,
          { yPercent: 100 },
          { yPercent: 0, duration: 0.8, ease: "expo.out", stagger: 0.05, delay: 0.25 },
        );
      });
    } else {
      lockScroll(false);
      if (reduced) {
        el.style.clipPath = "inset(0% 0% 100% 0%)";
        el.style.visibility = "hidden";
        return;
      }
      loadGsap().then(({ gsap }) => {
        gsap.killTweensOf([el, items]);
        gsap.to(el, {
          clipPath: "inset(0% 0% 100% 0%)",
          duration: 0.65,
          ease: "expo.inOut",
          onComplete: () => {
            el.style.visibility = "hidden";
          },
        });
      });
    }
  }, [open]);

  // Escape closes
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const go = (href: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    lockScroll(false); // release first so the jump can run
    scrollToTarget(href, { immediate: true });
    onClose();
  };

  return (
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      aria-hidden={!open}
      inert={!open}
      className="fixed inset-0 z-[60] flex flex-col bg-obsidian"
      style={{ clipPath: "inset(0% 0% 100% 0%)", visibility: "hidden" }}
    >
      <div className="flex h-[var(--header-h)] shrink-0 items-center justify-between border-b border-hairline px-[var(--gutter)]">
        <span className="font-semibold uppercase tracking-tight">{siteConfig.name}</span>
        <button
          ref={closeRef}
          type="button"
          data-cursor="magnetic"
          onClick={onClose}
          className="rounded-full border border-hairline px-4 py-1.5 font-mono text-meta text-ink transition-colors hover:bg-signal hover:text-obsidian"
        >
          Close
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-[var(--gutter)]" aria-label="Primary">
        <ul>
          {siteConfig.nav.map((item) => (
            <li key={item.href} className="border-b border-hairline-soft">
              <div className="overflow-hidden">
                <a
                  data-drawer-item
                  href={item.href}
                  onClick={go(item.href)}
                  className="group flex items-baseline gap-6 py-[clamp(0.75rem,1.8vw,1.5rem)] md:gap-10"
                >
                  <span className="w-8 font-mono text-meta tabular text-slate">{item.index}</span>
                  <span className="text-[clamp(2.25rem,6vw,5.5rem)] font-medium leading-[0.95] tracking-[-0.04em] transition-[transform,color] duration-500 ease-out-expo group-hover:translate-x-4 group-hover:text-accent">
                    {item.label}
                  </span>
                  <span
                    aria-hidden="true"
                    className="ml-auto font-mono text-slate transition-colors group-hover:text-accent"
                  >
                    →
                  </span>
                </a>
              </div>
            </li>
          ))}
        </ul>
      </nav>

      <div className="flex shrink-0 flex-wrap items-center gap-x-8 gap-y-2 border-t border-hairline px-[var(--gutter)] py-5 font-mono text-meta text-slate">
        <a
          href={`mailto:${siteConfig.email}`}
          className="text-ink underline-offset-4 hover:underline"
        >
          {siteConfig.email}
        </a>
        {activeSocials.map((s) => (
          <a
            key={s.label}
            href={s.href}
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-ink"
          >
            {s.label} ↗
          </a>
        ))}
        <ClockPkt className="md:ml-auto" />
      </div>
    </div>
  );
}