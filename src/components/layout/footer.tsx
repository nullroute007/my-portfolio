import { siteConfig } from "@/config/site";
import { activeSocials } from "@/constants/socials";
import { BackToTop } from "@/components/ui/back-to-top";
import { ClockPkt } from "@/components/ui/clock-pkt";
import { Hairline } from "@/components/ui/hairline";
import { GiantWordmark } from "./giant-wordmark";

export function Footer() {
  return (
    <footer className="mx-auto max-w-[1440px] px-[var(--gutter)] pb-8 pt-16">
      <Hairline />
      <div className="grid gap-4 py-6 font-mono text-meta text-slate md:grid-cols-3 md:items-center">
        <p className="max-w-none">© 2026 {siteConfig.name}</p>

        <div className="flex flex-wrap gap-x-6 gap-y-2 md:justify-center">
          {activeSocials.map((s) => (
            <a
              key={s.label}
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-accent"
            >
              {s.label} ↗
            </a>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 md:justify-end">
          <ClockPkt />
          <BackToTop className="transition-colors hover:text-accent" />
        </div>
      </div>
      <GiantWordmark />
    </footer>
  );
}