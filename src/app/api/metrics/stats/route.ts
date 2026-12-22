import { NextResponse } from "next/server";
import { getRedis } from "@/lib/redis";

export const runtime = "nodejs";

export async function GET() {
  const redis = getRedis();
  let total = 0;
  let usage: Record<string, number> = {};

  if (redis) {
    try {
      total = Number((await redis.get("tools:total_processed")) ?? 0);
      const raw = (await redis.hgetall("tools:usage")) ?? {};
      usage = Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, Number(v)]));
    } catch {
      // return zeros
    }
  }

  return NextResponse.json(
    { total, usage },
    { headers: { "Cache-Control": "public, s-maxage=10, stale-while-revalidate=30" } },
  );
}