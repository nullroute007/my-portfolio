import { Hairline } from "@/components/ui/hairline";
import { SectionShell } from "@/components/ui/section-shell";

const steps = [
  {
    n: "01",
    title: "Strategy & Architecture",
    body: "Understanding the core problem, planning the user flow, and choosing the fastest, most scalable tech stack before writing a single line of code.",
  },
  {
    n: "02",
    title: "UI/UX & System Design",
    body: "Designing clean, responsive interfaces with modern typography, intuitive navigation, and smooth 60fps animations.",
  },
  {
    n: "03",
    title: "Full-Stack Engineering",
    body: "Writing clean, production-ready frontend and backend code using Next.js, React, TypeScript, Node.js, and client-side technologies like WebAssembly.",
  },
  {
    n: "04",
    title: "Speed, Security & Launch",
    body: "Optimizing load times, hardening security headers, setting up SEO, and shipping a complete product ready for real users.",
  },
];

export function Process() {
  return (
    <SectionShell id="process" index="04" label="Process" title="How I *work*">
      <p className="-mt-6 mb-12 text-lead text-slate">From idea to live product.</p>

      <div className="border-t border-hairline-soft">
        {steps.map((s) => (
          <div key={s.n}>
            <div className="grid gap-4 py-8 md:grid-cols-[4rem_1fr_1.4fr] md:gap-10 md:py-10">
              <em className="font-serif text-lead italic text-accent">{s.n}</em>
              <h3 className="text-h3 font-medium">{s.title}</h3>
              <p className="text-slate">{s.body}</p>
            </div>
            <Hairline soft />
          </div>
        ))}
      </div>

      <p className="mt-16 text-lead">
        Whether you need a high-converting web application, a custom browser tool, or a complete product
        built from scratch, I focus on clean execution and real results.
      </p>
    </SectionShell>
  );
}