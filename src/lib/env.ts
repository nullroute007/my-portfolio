import { z } from "zod";

const serverSchema = z.object({
  GITHUB_USERNAME: z.string().default("nullroute007"),
  GITHUB_TOKEN: z.string().optional(),
  GITHUB_WEBHOOK_SECRET: z.string().optional(),
  CRON_SECRET: z.string().optional(),
  UPSTASH_REDIS_REST_URL: z.string().url().optional(),
  UPSTASH_REDIS_REST_TOKEN: z.string().optional(),
  TELEGRAM_BOT_TOKEN: z.string().optional(),
  TELEGRAM_CHAT_ID: z.string().optional(),
  TURNSTILE_SECRET_KEY: z.string().optional(),
});

export function serverEnv() {
  return serverSchema.parse(process.env);
}