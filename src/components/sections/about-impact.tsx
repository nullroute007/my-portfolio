import type { CSSProperties } from "react";
import { Counter } from "@/components/motion/counter";
import { MaskedReveal } from "@/components/motion/masked-reveal";
import { SectionShell } from "@/components/ui/section-shell";

type Props = { projects: number; tools: number; stars?: number; processed?: number };

export function AboutImpact({ projects, tools, stars, processed }: Props) {
  const third =
    processed !== undefined
      ? { value: processed, label: "Files processed" }
      : stars !== undefined
        ? { value: stars, label: "GitHub stars" }
        : { value: 85, label: "Initial JS budget (KB)" };

  const metrics = [
    { value: projects, label: "Projects shipped" },
    { value: tools, label: "Free tools live" },
    third,
    { value: 0, label: "Files uploaded to servers" },
  ];

  return (
    <SectionShell id="about" index="02" label="About" title="From raw idea to *live* product">
      <MaskedReveal as="p" className="text-lead">
        I help turn raw ideas into fast, modern, and reliable web products, handling everything from the
        first sketch to final deployment. Based in Pakistan, I combine clean UI/UX design with
        high-performance full-stack engineering so every website or web app looks sharp, stays secure, and
        loads in milliseconds.
      </MaskedReveal>
      <p className="mt-8 text-lead text-slate">
        As the creator behind NULL ROUTE, I focus on building privacy-first web systems and browser-native
        tools that work smoothly without unnecessary bloat.
      </p>

      <div
        className="mt-16 grid grid-cols-2 gap-px border border-hairline bg-hairline md:[grid-template-columns:repeat(var(--n),minmax(0,1fr))]"
        style={{ "--n": metrics.length } as CSSProperties}
      >
        {metrics.map((m) => (
          <div key={m.label} className="bg-obsidian p-6 md:p-8">
            <div className="text-h2 font-medium text-accent">
              <Counter value={m.value} minCh={2} />
            </div>
            <p className="mt-3 font-mono text-meta text-slate">{m.label}</p>
          </div>
        ))}
      </div>
    </SectionShell>
  );
}