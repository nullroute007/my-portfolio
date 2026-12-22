import Image from "next/image";
import { DotName } from "@/components/motion/dot-name";
import { MaskedReveal } from "@/components/motion/masked-reveal";
import { RevealFrame } from "@/components/motion/reveal-frame";
import { AnchorLink } from "@/components/ui/anchor-link";
import { Hairline } from "@/components/ui/hairline";
import { siteConfig } from "@/config/site";

const NAME_LINES = siteConfig.name.split(" ");

function formatSynced(iso?: string): string | null {
  if (!iso) return null;
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Karachi",
  })
    .format(new Date(iso))
    .toUpperCase();
}

export function Hero({ lastPush }: { lastPush?: string }) {
  const synced = formatSynced(lastPush);

  return (
    <section
      aria-label="Introduction"
      className="relative flex min-h-svh flex-col overflow-hidden pb-9 pt-28"
    >
      {/* Portrait: bleeds off the right edge on wide screens, stacks below the text otherwise */}
      <div className="relative order-2 mx-[var(--gutter)] mt-10 aspect-[4/5] max-w-md xl:absolute xl:inset-y-0 xl:right-0 xl:m-0 xl:aspect-auto xl:w-[46%] xl:max-w-none">
        <RevealFrame delay={0.3} className="absolute inset-0 overflow-hidden">
          <Image
            src="/images/hero-portrait.jpg"
            alt={`Portrait of ${siteConfig.name}`}
            fill
            priority
            fetchPriority="high"
            quality={78}
            sizes="(min-width: 1280px) 46vw, 90vw"
            className="object-cover object-[50%_20%] contrast-[1.05]"
          />
          <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-obsidian via-transparent to-transparent to-45%" />
          <div className="pointer-events-none absolute inset-0 hidden bg-linear-to-r from-obsidian via-obsidian/20 to-transparent to-55% xl:block" />
        </RevealFrame>
      </div>

      <div className="swiss-grid relative z-10 order-1 flex-1 content-center gap-y-8">
        <div className="col-span-4 md:col-span-8 xl:col-span-6">
          <p className="mb-8 font-mono text-[12px] text-slate">
            Founder @ {siteConfig.brand} · Based in Pakistan
          </p>

          <h1>
            <span className="sr-only">{siteConfig.name}</span>
            <DotName lines={NAME_LINES} />
          </h1>

          <MaskedReveal as="p" className="mt-10 text-h3 font-medium" start="top 100%" delay={0.5}>
            Full-Stack *Web* Developer & UI/UX Designer
          </MaskedReveal>
          <p className="mt-4 text-lead text-slate">Building fast web apps &amp; browser tools.</p>

          <div className="mt-10 flex flex-wrap gap-3">
            <AnchorLink
              href="#tools"
              magnetic
              className="rounded-full bg-accent px-6 py-3 font-mono text-meta font-medium text-obsidian transition-opacity hover:opacity-85"
            >
              Launch live tools ↓
            </AnchorLink>
            <AnchorLink
              href="#work"
              magnetic
              className="rounded-full border border-hairline px-6 py-3 font-mono text-meta text-ink transition-colors hover:border-accent hover:text-accent"
            >
              Selected work ↓
            </AnchorLink>
          </div>
        </div>
      </div>

      <div className="relative z-10 order-3 mx-auto mt-12 w-full max-w-[1440px] px-[var(--gutter)]">
        <Hairline soft />
        <div className="flex items-center justify-between pt-5 font-mono text-meta text-slate">
          <span className="flex items-center gap-4">
            Scroll <span className="scroll-cue" aria-hidden="true" />
          </span>
          <span className="tabular">
            SYNCED: GITHUB @{siteConfig.handle.toUpperCase()}
            {synced ? ` · ${synced}` : ""}
          </span>
        </div>
      </div>
    </section>
  );
}