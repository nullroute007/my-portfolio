export const siteConfig = {
  /** Display name shown in the header, footer wordmark, metadata and social cards. */
  name: "AHMAD SHABBIR",
  /** The product/brand he founded. */
  brand: "NULL ROUTE",
  handle: "nullroute007",
  role: "Full-Stack Web Developer & UI/UX Designer",
  description:
    "Full-Stack Web Developer & UI/UX Designer building fast web apps and browser tools. Founder @ NULL ROUTE.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://ahmedsidhu.vercel.app",
    email: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "ahmedsidhu97@gmail.com",
  location: "Pakistan",
  timezone: "Asia/Karachi",
  github: { username: process.env.GITHUB_USERNAME ?? "nullroute007" },
  keywords: [
    "Ahmad Shabbir",
    "NULL ROUTE",
    "full-stack developer",
    "UI/UX designer",
    "WebAssembly",
    "Next.js",
    "browser tools",
    "Pakistan",
  ],
  nav: [
    { index: "01", label: "Work", href: "#work" },
    { index: "02", label: "About", href: "#about" },
    { index: "03", label: "Live Tools", href: "#tools" },
    { index: "04", label: "Process", href: "#process" },
    { index: "05", label: "Contact", href: "#contact" },
  ],
} as const;

export type NavItem = (typeof siteConfig.nav)[number];