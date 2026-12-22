import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { MaskedReveal } from "@/components/motion/masked-reveal";
import { ToolLoader } from "@/components/tools/tool-loader";
import { siteConfig } from "@/config/site";
import { getTool, tools } from "@/constants/tools";

export const dynamicParams = false;

export function generateStaticParams() {
  return tools.map((t) => ({ slug: t.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const tool = getTool(slug);
  if (!tool) return {};
  return {
    title: tool.name,
    description: tool.summary,
    alternates: { canonical: `/tools/${tool.slug}` },
    openGraph: { title: tool.name, description: tool.summary, url: `${siteConfig.url}/tools/${tool.slug}` },
  };
}

export default async function ToolPage({ params }: Props) {
  const { slug } = await params;
  const tool = getTool(slug);
  if (!tool) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: tool.name,
    description: tool.summary,
    url: `${siteConfig.url}/tools/${tool.slug}`,
    operatingSystem: "Web Browser",
    applicationCategory: "UtilitiesApplication",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    author: { "@type": "Person", name: siteConfig.name },
  };

  return (
    <>
      <Header />
      <main className="pb-[var(--section-pad)] pt-32">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
        <div className="swiss-grid">
          <div className="col-span-4 md:col-span-8 xl:col-span-10 xl:col-start-3">
            <Link href="/#tools" className="font-mono text-meta text-slate transition-colors hover:text-accent">
              ← All tools
            </Link>
            <MaskedReveal as="h1" className="mt-8 text-h2 font-medium" start="top 100%">
              {tool.name}
            </MaskedReveal>
            <p className="mt-6 text-lead text-slate">{tool.summary}</p>
            <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 font-mono text-meta text-slate">
              {tool.points.map((p) => (
                <li key={p}>+ {p}</li>
              ))}
            </ul>
            <div className="mt-12">
              <ToolLoader slug={tool.slug} />
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}