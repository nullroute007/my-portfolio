import type { ReactNode } from "react";
import { HairlineDraw } from "@/components/motion/hairline-draw";
import { MaskedReveal } from "@/components/motion/masked-reveal";

type Props = {
  id: string;
  index: string;
  /** Short label next to the italic number, e.g. "Selected work". Defaults to title. */
  label?: string;
  title: string;
  /** Slot under the label, e.g. a live "01 / 06" counter. */
  railExtra?: ReactNode;
  children: ReactNode;
};

export function SectionShell({ id, index, label, title, railExtra, children }: Props) {
  return (
    <section
      id={id}
      className="relative scroll-mt-[var(--header-h)]"
      style={{ paddingBlock: "var(--section-pad)" }}
    >
      <div className="absolute inset-x-0 top-0 mx-auto max-w-[1440px] px-[var(--gutter)]">
        <HairlineDraw />
      </div>

      <div className="swiss-grid gap-y-8">
        <div className="col-span-4 md:col-span-2 xl:col-span-2">
          <div className="flex flex-col gap-2 md:sticky md:top-[calc(var(--header-h)+2rem)]">
            <div className="flex items-baseline gap-3">
              <em className="font-serif text-lead italic text-accent">{index}</em>
              <span className="font-mono text-meta text-slate">{label ?? title}</span>
            </div>
            {railExtra && <div className="tabular font-mono text-meta text-slate">{railExtra}</div>}
          </div>
        </div>

        <div className="col-span-4 md:col-span-6 xl:col-span-10">
          <MaskedReveal as="h2" className="mb-12 text-h2 font-medium md:mb-16">
            {title}
          </MaskedReveal>
          {children}
        </div>
      </div>
    </section>
  );
}