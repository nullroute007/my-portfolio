import { getRedis } from "./redis";

/** Total files processed across tools, or undefined if Redis isn't configured / reachable. */
export async function getTotalProcessed(): Promise<number | undefined> {
  const redis = getRedis();
  if (!redis) return undefined;
  try {
    return Number((await redis.get("tools:total_processed")) ?? 0);
  } catch {
    return undefined;
  }
}