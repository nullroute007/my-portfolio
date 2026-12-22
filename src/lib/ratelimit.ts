import { Ratelimit } from "@upstash/ratelimit";
import { createHash } from "node:crypto";
import { getRedis } from "./redis";

const memory = new Map<string, number[]>();
const limiters = new Map<string, Ratelimit>();

/** Hashed client IP, so raw addresses are never stored. */
export function clientKey(req: Request): string {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown";
  return createHash("sha256").update(ip).digest("hex").slice(0, 32);
}

/** Sliding-window limit. Uses Redis when configured, otherwise an in-memory fallback. Returns true if allowed. */
export async function rateLimit(
  name: string,
  key: string,
  limit: number,
  windowSec: number,
): Promise<boolean> {
  const redis = getRedis();
  if (redis) {
    const id = `${name}:${limit}:${windowSec}`;
    let limiter = limiters.get(id);
    if (!limiter) {
      limiter = new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(limit, `${windowSec} s`),
        prefix: `rl:${name}`,
      });
      limiters.set(id, limiter);
    }
    try {
      return (await limiter.limit(key)).success;
    } catch {
      // fall through to the in-memory limiter
    }
  }

  const k = `${name}:${key}`;
  const now = Date.now();
  const hits = (memory.get(k) ?? []).filter((t) => now - t < windowSec * 1000);
  if (hits.length >= limit) {
    memory.set(k, hits);
    return false;
  }
  hits.push(now);
  memory.set(k, hits);
  return true;
}