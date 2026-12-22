import { tools } from "@/constants/tools";
import { clientKey, rateLimit } from "@/lib/ratelimit";
import { getRedis } from "@/lib/redis";
import { metricSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function POST(req: Request) {
  if (!(await rateLimit("metrics", clientKey(req), 30, 60))) return new Response(null, { status: 429 });

  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return new Response(null, { status: 400 });
  }
  const parsed = metricSchema.safeParse(json);
  if (!parsed.success || !tools.some((t) => t.slug === parsed.data.slug)) {
    return new Response(null, { status: 400 });
  }

  const redis = getRedis();
  if (!redis) return new Response(null, { status: 204 });

  try {
    const pipe = redis.pipeline();
    pipe.hincrby("tools:usage", parsed.data.slug, 1);
    pipe.incr("tools:total_processed");
    await pipe.exec();
  } catch {
    // counters are best-effort
  }
  return new Response(null, { status: 204 });
}