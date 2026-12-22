import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { DotName } from "@/components/motion/dot-name";
import { MaskedReveal } from "@/components/motion/masked-reveal";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: false },
};

const LINES = ["404"];

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="flex min-h-svh flex-col justify-center pb-16 pt-32">
        <div className="swiss-grid gap-y-10">
          <div className="col-span-4 md:col-span-8 xl:col-span-7">
            <p className="mb-8 font-mono text-[12px] text-slate">Error · Page not found</p>

            <h1>
              <span className="sr-only">404</span>
              <DotName lines={LINES} />
            </h1>

            <MaskedReveal as="p" className="mt-10 text-h3 font-medium" start="top 100%" delay={0.4}>
              This page *drifted* off the route.
            </MaskedReveal>
            <p className="mt-4 text-lead text-slate">
              The link may be broken, or the page may have moved.
            </p>

            <div className="mt-10 flex flex-wrap gap-3">
              <Link
                href="/"
                data-cursor="magnetic"
                className="rounded-full bg-accent px-6 py-3 font-mono text-meta font-medium text-obsidian transition-opacity hover:opacity-85"
              >
                Back to home
              </Link>
              <Link
                href="/#tools"
                data-cursor="magnetic"
                className="rounded-full border border-hairline px-6 py-3 font-mono text-meta text-ink transition-colors hover:border-accent hover:text-accent"
              >
                Live tools
              </Link>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}