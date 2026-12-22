import type { Config } from "tailwindcss";

// Tailwind v4 is CSS-first: design tokens live in src/app/globals.css (@theme).
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
};

export default config;