import { createHash } from "node:crypto";
import { clientKey, rateLimit } from "@/lib/ratelimit";
import { getRedis } from "@/lib/redis";
import { escapeHtml, pktStamp, sendTelegram } from "@/lib/telegram";
import { errorReportSchema } from "@/lib/validation";

export const runtime = "nodejs";

/** Receives client-side crashes from global-error.tsx and forwards them to Telegram (deduplicated). */
export async function POST(req: Request) {
  if (!(await rateLimit("err", clientKey(req), 5, 600))) return new Response(null, { status: 429 });

  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return new Response(null, { status: 400 });
  }
  const parsed = errorReportSchema.safeParse(json);
  if (!parsed.success) return new Response(null, { status: 400 });
  const { message, digest, path } = parsed.data;

  const hash = createHash("sha256").update(`${message}|${digest ?? ""}|${path ?? ""}`).digest("hex").slice(0, 16);
  const redis = getRedis();
  if (redis) {
    try {
      // one alert per identical error every 15 minutes
      const locked = await redis.set(`watchdog:lock:${hash}`, 1, { ex: 900, nx: true });
      if (locked === null) return new Response(null, { status: 204 });
    } catch {
      // continue without dedup
    }
  }

  await sendTelegram(
    [
      "<b>SITE ERROR — NULL ROUTE</b>",
      `<b>Path:</b> ${escapeHtml(path ?? "unknown")}`,
      `<b>Message:</b> ${escapeHtml(message)}`,
      digest ? `<b>Digest:</b> ${escapeHtml(digest)}` : "",
      `<i>${pktStamp()}</i>`,
    ]
      .filter(Boolean)
      .join("\n"),
  );
  return new Response(null, { status: 204 });
}