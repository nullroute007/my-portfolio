import Link from "next/link";
import { SectionShell } from "@/components/ui/section-shell";
import { tools } from "@/constants/tools";
import type { RepoTool } from "@/lib/live-tools";
import { pad2 } from "@/lib/utils";

const card =
  "group flex min-h-[280px] flex-col justify-between bg-obsidian p-6 transition-colors hover:bg-elevated md:p-8";

export function LiveTools({ repoTools = [] }: { repoTools?: RepoTool[] }) {
  const count = tools.length + repoTools.length;

  return (
    <SectionShell
      id="tools"
      index="03"
      label="Live tools"
      title="Free tools that run in your browser"
      railExtra={
        <span>
          <span className="text-accent">{pad2(count)}</span> live
        </span>
      }
    >
      <div className="grid gap-px border border-hairline bg-hairline md:grid-cols-2">
        {tools.map((t, i) => (
          <Link key={t.slug} href={`/tools/${t.slug}`} data-cursor="tool" className={card}>
            <div className="flex items-center justify-between font-mono text-meta text-slate">
              <span className="tabular">{pad2(i + 1)}</span>
              <span className="border border-teal/40 px-2 py-0.5 text-teal">{t.runtime}</span>
            </div>
            <div>
              <h3 className="text-h3 font-medium transition-transform duration-500 ease-out-expo group-hover:translate-x-2">
                {t.short}
              </h3>
              <p className="mt-4 max-w-[46ch] text-slate">{t.summary}</p>
            </div>
            <span className="font-mono text-meta text-slate transition-colors group-hover:text-accent">
              Launch tool ↗
            </span>
          </Link>
        ))}

        {repoTools.map((t, i) => (
          <a
            key={t.slug}
            href={t.homepage ?? t.url}
            target="_blank"
            rel="noopener noreferrer"
            data-cursor="tool"
            className={card}
          >
            <div className="flex items-center justify-between font-mono text-meta text-slate">
              <span className="tabular">{pad2(tools.length + i + 1)}</span>
              <span className="flex gap-2">
                {t.isNew && <span className="border border-accent/60 px-2 py-0.5 text-accent">NEW</span>}
                <span className="border border-teal/40 px-2 py-0.5 text-teal">From GitHub</span>
              </span>
            </div>
            <div>
              <h3 className="text-h3 font-medium transition-transform duration-500 ease-out-expo group-hover:translate-x-2">
                {t.name}
              </h3>
              <p className="mt-4 max-w-[46ch] text-slate">{t.summary}</p>
            </div>
            <span className="font-mono text-meta text-slate transition-colors group-hover:text-accent">
              {t.homepage ? "Open tool ↗" : "View on GitHub ↗"}
            </span>
          </a>
        ))}

        {/* Keeps the grid even when the count is odd */}
        {count % 2 === 1 && <div aria-hidden="true" className="hidden bg-obsidian md:block" />}
      </div>
    </SectionShell>
  );
}