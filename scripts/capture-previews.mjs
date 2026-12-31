// Takes a screenshot of every GitHub project's "Website" and saves it to public/images/auto/<repo>.webp.
//  - New repo with a Website  -> a preview is added.
//  - Repo deleted, archived, hidden (topic "no-portfolio") or Website removed -> its preview is deleted.
//  - A preview is re-taken only when the repo was pushed to or its Website changed, so reruns stay quiet.
//
//   node scripts/capture-previews.mjs --plan   cheap: sync the list, delete orphans, say whether captures are needed
//   node scripts/capture-previews.mjs          plan + capture (needs playwright and sharp installed in scripts/)

import { appendFileSync, existsSync } from "node:fs";
import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";

const USER = process.env.GH_USER || "nullroute007";
const TOKEN = process.env.GITHUB_TOKEN;
const FORCE = process.env.FORCE === "true";
const HIDE_TOPIC = "no-portfolio";

// Website to screenshot when a repo has no "Website" set on GitHub (repo name in lower case).
const OVERRIDES = {
  kibi: "https://kibipdfcompresser.vercel.app/",
};

const OUT = join("public", "images", "auto");
const MANIFEST = join(OUT, "manifest.json");
const PLAN_ONLY = process.argv.includes("--plan");

const normalize = (u) => {
  const v = (u ?? "").trim();
  if (!v) return "";
  return /^https?:\/\//i.test(v) ? v : `https://${v}`;
};

async function listTargets() {
  const headers = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "portfolio-previews",
    ...(TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}),
  };
  const res = await fetch(
    `https://api.github.com/users/${USER}/repos?type=owner&sort=pushed&per_page=100`,
    { headers },
  );
  if (!res.ok) throw new Error(`GitHub API answered ${res.status}`);
  const repos = await res.json();

  return repos
    .filter(
      (r) =>
        !r.private &&
        !r.fork &&
        !r.archived &&
        !r.name.startsWith(".") &&
        r.name.toLowerCase() !== USER.toLowerCase() &&
        !(r.topics ?? []).includes(HIDE_TOPIC),
    )
    .map((r) => {
      const name = r.name.toLowerCase();
      return { name, url: normalize(r.homepage) || OVERRIDES[name] || "", pushedAt: r.pushed_at };
    })
    .filter((t) => t.url);
}

async function readManifest() {
  try {
    return JSON.parse(await readFile(MANIFEST, "utf8"));
  } catch {
    return {};
  }
}

async function plan() {
  await mkdir(OUT, { recursive: true });
  const targets = await listTargets();
  const manifest = await readManifest();
  const wanted = new Set(targets.map((t) => t.name));

  // Delete previews of repos that are gone, hidden or no longer have a Website.
  for (const file of await readdir(OUT)) {
    if (!file.endsWith(".webp")) continue;
    const name = file.slice(0, -".webp".length);
    if (!wanted.has(name)) {
      await rm(join(OUT, file));
      console.log(`removed ${file}`);
    }
  }
  for (const name of Object.keys(manifest)) {
    if (!wanted.has(name)) delete manifest[name];
  }

  const toCapture = targets.filter(
    (t) =>
      FORCE ||
      !existsSync(join(OUT, `${t.name}.webp`)) ||
      manifest[t.name]?.pushedAt !== t.pushedAt ||
      manifest[t.name]?.url !== t.url,
  );

  await writeFile(MANIFEST, JSON.stringify(manifest, null, 2) + "\n");
  return { manifest, toCapture };
}

const { manifest, toCapture } = await plan();
console.log(`${toCapture.length} preview(s) to capture`);

if (PLAN_ONLY) {
  if (process.env.GITHUB_OUTPUT) {
    appendFileSync(process.env.GITHUB_OUTPUT, `needed=${toCapture.length > 0}\n`);
  }
  process.exit(0);
}
if (toCapture.length === 0) process.exit(0);

const { chromium } = await import("playwright");
const sharp = (await import("sharp")).default;

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });

for (const t of toCapture) {
  const page = await context.newPage();
  try {
    await page.goto(t.url, { waitUntil: "load", timeout: 45_000 });
    await page.waitForTimeout(4000); // let intros, preloaders and fonts settle
    const png = await page.screenshot({ type: "png" });
    const webp = await sharp(png)
      .resize(960, 600, { fit: "cover", position: "top" })
      .webp({ quality: 72 })
      .toBuffer();
    await writeFile(join(OUT, `${t.name}.webp`), webp);
    manifest[t.name] = { pushedAt: t.pushedAt, url: t.url };
    console.log(`captured ${t.name} (${Math.round(webp.length / 1024)} KB)`);
  } catch (err) {
    console.warn(`failed ${t.name}: ${err instanceof Error ? err.message : err}`);
  } finally {
    await page.close();
  }
}

await browser.close();
await writeFile(MANIFEST, JSON.stringify(manifest, null, 2) + "\n");