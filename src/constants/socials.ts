export type Social = { label: string; href: string; handle: string };

export const socials: Record<"github" | "tiktok" | "instagram" | "linkedin", Social> = {
  github: { label: "GitHub", href: "https://github.com/nullroute007", handle: "@nullroute007" },
  linkedin: {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/ahmadsidhu7/",
    handle: "ahmadsidhu7",
  },
  tiktok: { label: "TikTok", href: "https://www.tiktok.com/@nullroute4", handle: "@nullroute4" },
  instagram: {
    label: "Instagram",
    href: "https://www.instagram.com/nullroute_0/",
    handle: "@nullroute_0",
  },
};

/** Socials with a real URL, in display order. */
export const activeSocials = Object.values(socials).filter((s) => s.href.length > 0);