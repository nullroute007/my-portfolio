# AHMAD SHABBIR — Portfolio

Swiss-editorial portfolio and browser-side utility tools by Ahmad Shabbir (NULL ROUTE).
Built with Next.js 15 (App Router), TypeScript, Tailwind CSS v4, GSAP and Lenis.

## Run locally

```bash
npm install
cp .env.example .env.local   # fill in what you need; the site runs without any keys
npm run dev
```

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run typecheck` | TypeScript check |
| `npm run lint` | ESLint |

## Features

- Work list synced from GitHub (pinned repos, stars, live demo link, social preview image)
- Free browser-only tools: PDF and image compressor, photo studio (files are never uploaded)
- Contact form that delivers to Telegram, with rate limiting
- Dynamic social cards, sitemap and structured data