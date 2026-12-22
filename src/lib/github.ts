import { z } from "zod";
import { siteConfig } from "@/config/site";
import { fallbackProjects } from "@/constants/projects";
import type { Project } from "@/types";
import { pad2 } from "@/lib/utils";

const USER = siteConfig.github.username;
const REVALIDATE = 3600;
const TAGS = ["github-tools"];
const CUSTOM_IMAGE_HOST = "repository-images.githubusercontent.com";

type Live = {
  name: string;
  description: string | null;
  stars: number;
  homepage: string | null;
  pushedAt: string;
  language: string | null;
  url: string;
  image?: string;
};

const repoSchema = z.object({
  name: z.string(),
  description: z.string().nullable(),
  stargazers_count: z.number(),
  homepage: z.string().nullable(),
  pushed_at: z.string(),
  language: z.string().nullable(),
  html_url: z.string().url(),
});

const pinnedSchema = z.object({
  data: z.object({
    user: z.object({
      pinnedItems: z.object({
        nodes: z.array(
          z.object({
            name: z.string(),
            description: z.string().nullable(),
            stargazerCount: z.number(),
            homepageUrl: z.string().nullable(),
            pushedAt: z.string(),
            primaryLanguage: z.object({ name: z.string() }).nullable(),
            url: z.string().url(),
            openGraphImageUrl: z.string(),
            usesCustomOpenGraphImage: z.boolean(),
          }),
        ),
      }),
    }),
  }),
});

function authHeaders(): Record<string, string> {
  const h: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (process.env.GITHUB_TOKEN) h.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  return h;
}

/** Pinned repositories (GraphQL needs a token; REST has no "pinned" concept). */
async function fetchPinned(): Promise<Live[] | null> {
  if (!process.env.GITHUB_TOKEN) return null;
  try {
    const res = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: { ...authHeaders(), "Content-Type": "application/json" },
      body: JSON.stringify({
        query: `query($login:String!){user(login:$login){pinnedItems(first:6,types:REPOSITORY){nodes{... on Repository{name description stargazerCount homepageUrl pushedAt primaryLanguage{name} url openGraphImageUrl usesCustomOpenGraphImage}}}}}`,
        variables: { login: USER },
      }),
      next: { revalidate: REVALIDATE, tags: TAGS },
    });
    if (!res.ok) return null;
    const parsed = pinnedSchema.safeParse(await res.json());
    if (!parsed.success) return null;
    return parsed.data.data.user.pinnedItems.nodes.map((n) => ({
      name: n.name,
      description: n.description,
      stars: n.stargazerCount,
      homepage: n.homepageUrl,
      pushedAt: n.pushedAt,
      language: n.primaryLanguage?.name ?? null,
      url: n.url,
      image: n.usesCustomOpenGraphImage ? n.openGraphImageUrl : undefined,
    }));
  } catch {
    return null;
  }
}

/** Token-free fallback: reads the repo page's og:image and keeps it only if it is a custom social preview. */
async function fetchCustomImage(name: string): Promise<string | undefined> {
  try {
    const res = await fetch(`https://github.com/${USER}/${name}`, {
      headers: { Accept: "text/html", "User-Agent": "Mozilla/5.0 (compatible; portfolio-sync)" },
      next: { revalidate: REVALIDATE, tags: TAGS },
    });
    if (!res.ok) return undefined;
    const html = await res.text();
    const m = /<meta[^>]+property="og:image"[^>]+content="([^"]+)"/i.exec(html);
    const url = m?.[1]?.replace(/&amp;/g, "&");
    return url && url.includes(CUSTOM_IMAGE_HOST) ? url : undefined;
  } catch {
    return undefined;
  }
}

async function fetchRepo(name: string): Promise<Live | null> {
  try {
    const res = await fetch(`https://api.github.com/repos/${USER}/${name}`, {
      headers: authHeaders(),
      next: { revalidate: REVALIDATE, tags: TAGS },
    });
    if (!res.ok) return null;
    const parsed = repoSchema.safeParse(await res.json());
    if (!parsed.success) return null;
    const d = parsed.data;
    return {
      name: d.name,
      description: d.description,
      stars: d.stargazers_count,
      homepage: d.homepage,
      pushedAt: d.pushed_at,
      language: d.language,
      url: d.html_url,
      image: await fetchCustomImage(name),
    };
  } catch {
    return null;
  }
}

/**
 * Projects for Section 01.
 * - With GITHUB_TOKEN: your real pinned repos, in pinned order.
 * - Without: the 6 curated slugs, in curated order.
 * Curated copy (summary, stack) wins; GitHub adds stars, last push, the repo's "Website" link
 * (as the live demo) and the custom social preview image.
 * If GitHub is unreachable, the static fallback is returned unchanged.
 */
export async function getProjects(): Promise<Project[]> {
  const pinned = await fetchPinned();
  const names = pinned?.length ? pinned.map((p) => p.name) : fallbackProjects.map((p) => p.repo);

  const liveByName = new Map<string, Live>();
  if (pinned?.length) {
    pinned.forEach((p) => liveByName.set(p.name, p));
  } else {
    const results = await Promise.all(names.map(fetchRepo));
    results.forEach((r) => r && liveByName.set(r.name, r));
  }

  const projects: Project[] = [];
  names.forEach((name) => {
    const base = fallbackProjects.find((f) => f.repo === name);
    const live = liveByName.get(name);
    if (!base && !live) return;

    projects.push({
      index: pad2(projects.length + 1),
      slug: base?.slug ?? name,
      name: base?.name ?? name,
      repo: name,
      summary: base?.summary ?? live?.description ?? "",
      stack: base?.stack ?? (live?.language ? [live.language] : []),
      repoUrl: live?.url ?? `https://github.com/${USER}/${name}`,
      liveUrl: live?.homepage || base?.liveUrl || undefined,
      image: live?.image,
      stars: live?.stars,
      pushedAt: live?.pushedAt,
    });
  });

  return projects.length ? projects : fallbackProjects;
}

export const latestPush = (projects: Project[]): string | undefined =>
  projects
    .map((p) => p.pushedAt)
    .filter((d): d is string => Boolean(d))
    .sort()
    .at(-1);