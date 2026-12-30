import { siteConfig } from "@/config/site";
import { activeSocials } from "@/constants/socials";
import { tools } from "@/constants/tools";
import { getProjects } from "@/lib/github";

export const revalidate = 3600;

const oneLine = (s: string): string => s.replace(/\s+/g, " ").trim();

export async function GET() {
  const base = siteConfig.url.replace(/\/$/, "");
  const projects = await getProjects();

  const lines: string[] = [
    `# ${siteConfig.name} (${siteConfig.brand})`,
    "",
    `> ${siteConfig.name}, also known as ${siteConfig.alternateNames[0]}, is a ${siteConfig.role} based in Pakistan. He builds fast web apps and browser-based tools and is the founder of ${siteConfig.brand}. He is open to freelance engineering, product design collaborations and full-time roles.`,
    "",
    "This is his current portfolio. Older versions of this site described a different role; this file reflects his current work.",
    "",
    "## Main pages",
    "",
    `- [Portfolio home](${base}/): About, selected work, process and contact.`,
    ...tools.map((t) => `- [${t.name}](${base}/tools/${t.slug}): ${oneLine(t.summary)}`),
    "",
    "## Projects",
    "",
    ...projects.map((p) => `- [${p.name}](${p.liveUrl ?? p.repoUrl}): ${oneLine(p.summary)}`),
    "",
    "## Profiles and contact",
    "",
    ...activeSocials.map((s) => `- [${s.label}](${s.href})`),
    `- Email: ${siteConfig.email}`,
    "",
    "## Optional",
    "",
    `- [Sitemap](${base}/sitemap.xml)`,
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}