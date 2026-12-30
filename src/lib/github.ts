import { z } from "zod";
import { siteConfig } from "@/config/site";
import { fallbackProjects } from "@/constants/projects";
import type { Project } from "@/types";
import { pad2 } from "@/lib/utils";

const USER = siteConfig.github.username;
const REVALIDATE = 900; // 15 minutes
const TAGS = ["github-tools"];
const MAX_PROJECTS = 40;

/** Put this topic on a GitHub repo to keep it off the site. */
export const HIDE_TOPIC = "no-portfolio";
/** Topics that steer the site and are not shown as tech tags. */
const META_TOPICS = new Set([HIDE_TOPIC, "live-tool", "portfolio", "portfolio-website"]);

type Repo = {
  name: string;
  description: string | null;
  stars: number;
  homepage: string | null;
  pushedAt: string;
  language: string | null;
  url: string;
  topics: string[];
  image?: string;
  fork: boolean;
  archived: boolean;
};

type Listing = { repos: Repo[]; pinned: string[] };

const QUERY = `query($login:String!){
  user(login:$login){
    pinnedItems(first:6,types:REPOSITORY){nodes{... on Repository{name}}}
    repositories(first:100,ownerAffiliations:[OWNER],privacy:PUBLIC,isFork:false,orderBy:{field:PUSHED_AT,direction:DESC}){
      nodes{
        name description stargazerCount homepageUrl pushedAt isFork isArchived url
        primaryLanguage{name}
        openGraphImageUrl usesCustomOpenGraphImage
        repositoryTopics(first:12){nodes{topic{name}}}
      }
    }
  }
}`;

const gqlSchema = z.object({
  data: z.object({
    user: z.object({
      pinnedItems: z.object({ nodes: z.array(z.object({ name: z.string() })) }),
      repositories: z.object({
        nodes: z.array(
          z.object({
            name: z.string(),
            description: z.string().nullable(),
            stargazerCount: z.number(),
            homepageUrl: z.string().nullable(),
            pushedAt: z.string(),
            isFork: z.boolean(),
            isArchived: z.boolean(),
            url: z.string().url(),
            primaryLanguage: z.object({ name: z.string() }).nullable(),
            openGraphImageUrl: z.string(),
            usesCustomOpenGraphImage: z.boolean(),
            repositoryTopics: z.object({
              nodes: z.array(z.object({ topic: z.object({ name: z.string() }) })),
            }),
          }),
        ),
      }),
    }),
  }),
});

const restSchema = z.array(
  z.object({
    name: z.string(),
    description: z.string().nullable(),
    stargazers_count: z.number(),
    homepage: z.string().nullable(),
    pushed_at: z.string(),
    language: z.string().nullable(),
    html_url: z.string().url(),
    fork: z.boolean(),
    archived: z.boolean(),
    private: z.boolean().optional(),
    topics: z.array(z.string()).optional(),
  }),
);

function authHeaders(): Record<string, string> {
  const h: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (process.env.GITHUB_TOKEN) h.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  return h;
}

/** One GraphQL call: every public repo, pinned order and custom social images. Needs GITHUB_TOKEN. */
async function fetchViaGraphQL(): Promise<Listing | null> {
  if (!process.env.GITHUB_TOKEN) return null;
  try {
    const res = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: { ...authHeaders(), "Content-Type": "application/json" },
      body: JSON.stringify({ query: QUERY, variables: { login: USER } }),
      next: { revalidate: REVALIDATE, tags: TAGS },
    });
    if (!res.ok) return null;
    const parsed = gqlSchema.safeParse(await res.json());
    if (!parsed.success) return null;
    const u = parsed.data.data.user;
    return {
      pinned: u.pinnedItems.nodes.map((n) => n.name),
      repos: u.repositories.nodes.map((n) => ({
        name: n.name,
        description: n.description,
        stars: n.stargazerCount,
        homepage: n.homepageUrl,
        pushedAt: n.pushedAt,
        language: n.primaryLanguage?.name ?? null,
        url: n.url,
        topics: n.repositoryTopics.nodes.map((t) => t.topic.name),
        image: n.usesCustomOpenGraphImage ? n.openGraphImageUrl : undefined,
        fork: n.isFork,
        archived: n.isArchived,
      })),
    };
  } catch {
    return null;
  }
}

/** Token-free fallback (60 requests/hour per IP, cached): every public repo, but no pinned order or images. */
async function fetchViaRest(): Promise<Listing | null> {
  try {
    const res = await fetch(
      `https://api.github.com/users/${USER}/repos?type=owner&sort=pushed&per_page=100`,
      { headers: authHeaders(), next: { revalidate: REVALIDATE, tags: TAGS } },
    );
    if (!res.ok) return null;
    const parsed = restSchema.safeParse(await res.json());
    if (!parsed.success) return null;
    return {
      pinned: [],
      repos: parsed.data
        .filter((r) => !r.private)
        .map((r) => ({
          name: r.name,
          description: r.description,
          stars: r.stargazers_count,
          homepage: r.homepage,
          pushedAt: r.pushed_at,
          language: r.language,
          url: r.html_url,
          topics: r.topics ?? [],
          fork: r.fork,
          archived: r.archived,
        })),
    };
  } catch {
    return null;
  }
}

const TOPIC_NAMES: Record<string, string> = {
  nextjs: "Next.js",
  typescript: "TypeScript",
  javascript: "JavaScript",
  react: "React",
  tailwindcss: "Tailwind CSS",
  threejs: "Three.js",
  wasm: "WASM",
  webassembly: "WebAssembly",
  pwa: "PWA",
  nodejs: "Node.js",
  python: "Python",
  gsap: "GSAP",
  ffmpeg: "FFmpeg",
};

const niceTopic = (t: string): string =>
  TOPIC_NAMES[t] ?? t.replace(/[-_]+/g, " ").replace(/^\w/, (c) => c.toUpperCase());

const niceName = (n: string): string => n.replace(/[-_]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

function normalizeUrl(u: string | null | undefined): string | undefined {
  const v = u?.trim();
  if (!v) return undefined;
  return /^https?:\/\//i.test(v) ? v : `https://${v}`;
}

function stackOf(r: Repo): string[] {
  const out: string[] = [];
  if (r.language) out.push(r.language);
  for (const t of r.topics) {
    if (META_TOPICS.has(t)) continue;
    const label = niceTopic(t);
    if (!out.some((x) => x.toLowerCase() === label.toLowerCase())) out.push(label);
  }
  return out.slice(0, 3);
}

const isListed = (r: Repo): boolean =>
  !r.fork &&
  !r.archived &&
  !r.name.startsWith(".") &&
  r.name.toLowerCase() !== USER.toLowerCase() && // the profile README repo
  !r.topics.includes(HIDE_TOPIC);

/**
 * Projects for the Work section: every public, non-fork, non-archived repo on GitHub.
 * Pinned repos come first (in pinned order), then the rest by latest push.
 * Curated copy (name, summary, stack) wins for the original six; everything else is read from GitHub.
 * If GitHub can't be reached, the static fallback list is returned so the section is never empty.
 */
export async function getProjects(): Promise<Project[]> {
  const listing = (await fetchViaGraphQL()) ?? (await fetchViaRest());
  if (!listing) return fallbackProjects;

  const rank = (name: string) => {
    const i = listing.pinned.indexOf(name);
    return i === -1 ? Infinity : i;
  };

  const ordered = listing.repos
    .filter(isListed)
    .sort((a, b) => {
      const ra = rank(a.name);
      const rb = rank(b.name);
      if (ra !== rb) return ra - rb;
      return b.pushedAt.localeCompare(a.pushedAt);
    })
    .slice(0, MAX_PROJECTS);

  const projects = ordered.map((r, i): Project => {
    const base = fallbackProjects.find((f) => f.repo.toLowerCase() === r.name.toLowerCase());
    return {
      index: pad2(i + 1),
      slug: base?.slug ?? r.name.toLowerCase(),
      name: base?.name ?? niceName(r.name),
      repo: r.name,
      summary: base?.summary ?? r.description ?? "A project on GitHub. See the repository for details.",
      stack: base?.stack ?? stackOf(r),
      repoUrl: r.url,
      liveUrl: normalizeUrl(r.homepage) ?? base?.liveUrl,
      image: r.image,
      stars: r.stars,
      pushedAt: r.pushedAt,
    };
  });

  return projects.length ? projects : fallbackProjects;
}

export const latestPush = (projects: Project[]): string | undefined =>
  projects
    .map((p) => p.pushedAt)
    .filter((d): d is string => Boolean(d))
    .sort()
    .at(-1);