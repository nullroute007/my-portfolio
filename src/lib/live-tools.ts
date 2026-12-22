import { z } from "zod";
import { siteConfig } from "@/config/site";

export type RepoTool = {
  slug: string;
  name: string;
  summary: string;
  url: string;
  homepage?: string;
  pushedAt: string;
  isNew: boolean;
};

const schema = z.object({
  items: z.array(
    z.object({
      name: z.string(),
      description: z.string().nullable(),
      html_url: z.string().url(),
      homepage: z.string().nullable(),
      pushed_at: z.string(),
    }),
  ),
});

const NEW_DAYS = 14;

/** Repos under your account tagged with the GitHub topic `live-tool`. Empty list if GitHub is unreachable. */
export async function getRepoTools(): Promise<RepoTool[]> {
  try {
    const q = encodeURIComponent(`user:${siteConfig.github.username} topic:live-tool`);
    const headers: Record<string, string> = {
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
    };
    if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

    const res = await fetch(
      `https://api.github.com/search/repositories?q=${q}&sort=updated&per_page=12`,
      { headers, next: { revalidate: 3600, tags: ["github-tools"] } },
    );
    if (!res.ok) return [];

    const parsed = schema.safeParse(await res.json());
    if (!parsed.success) return [];

    const now = Date.now();
    return parsed.data.items.map((r) => ({
      slug: r.name,
      name: r.name,
      summary: r.description ?? "A free tool.",
      url: r.html_url,
      homepage: r.homepage || undefined,
      pushedAt: r.pushed_at,
      isNew: now - new Date(r.pushed_at).getTime() < NEW_DAYS * 86_400_000,
    }));
  } catch {
    return [];
  }
}