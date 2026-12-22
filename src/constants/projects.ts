import type { Project } from "@/types";

const gh = (repo: string) => `https://github.com/nullroute007/${repo}`;

/**
 * Static fallback for the 6 pinned repositories. lib/github.ts overlays live data
 * (stars, last push, GitHub "Website" link, social preview image) when GitHub is reachable.
 */
export const fallbackProjects: Project[] = [
  {
    index: "01", slug: "atmos-pro", name: "Atmos Pro", repo: "atmos-pro",
    summary: "60fps frosted-glass weather and telemetry dashboard with an interactive 3D globe and procedural spatial audio.",
    stack: ["Next.js", "Three.js", "WebAudio"], repoUrl: gh("atmos-pro"),
  },
  {
    index: "02", slug: "ufuq", name: "UFUQ", repo: "weather-app",
    summary: "Hyper-local weather PWA with a live air-quality radar and bilingual (Arabic/English) telemetry.",
    stack: ["TypeScript", "PWA", "Open-Meteo"], repoUrl: gh("weather-app"),
  },
  {
    index: "03", slug: "ghostos", name: "GhostOS", repo: "ghost-os",
    summary: "A web operating system in the browser: desktop, window manager and a virtual file system.",
    stack: ["React", "IndexedDB", "CSS Grid"], repoUrl: gh("ghost-os"),
  },
  {
    index: "04", slug: "clipdash", name: "ClipDash", repo: "clipdash",
    summary: "Video and audio downloader for YouTube, TikTok, Instagram, X and Facebook, up to 4K and 320kbps MP3.",
    stack: ["Edge Streams", "FFmpeg"], repoUrl: gh("clipdash"),
  },
  {
    index: "05", slug: "kibi", name: "Kibi", repo: "kibi",
    summary: "Client-side image and PDF compressor to an exact file size, with a NADRA/PPSC photo studio. Files never leave your device.",
    stack: ["WASM", "pdf-lib", "Canvas"], repoUrl: gh("kibi"),
    liveUrl: "https://kibipdfcompresser.vercel.app/",
  },
  {
    index: "06", slug: "null-route", name: "NULL ROUTE", repo: "my-portfolio",
    summary: "This site: a Swiss-editorial portfolio with automated GitHub sync, edge social cards and live usage counters.",
    stack: ["Next.js 15", "GSAP", "Redis"], repoUrl: gh("my-portfolio"),
  },
];