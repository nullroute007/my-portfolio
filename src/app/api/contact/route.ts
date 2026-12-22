import { NextResponse } from "next/server";
import { clientKey, rateLimit } from "@/lib/ratelimit";
import { escapeHtml, pktStamp, sendTelegram, telegramConfigured } from "@/lib/telegram";
import { contactSchema } from "@/lib/validation";

export const runtime = "nodejs";

async function verifyTurnstile(token: string | undefined): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true; // not configured: skip (local development)
  if (!token) return false;
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: new URLSearchParams({ secret, response: token }),
    });
    const data = (await res.json()) as { success?: boolean };
    return data.success === true;
  } catch {
    return false;
  }
}

export async function POST(req: Request) {
  const allowed = await rateLimit("contact", clientKey(req), 3, 3600);
  if (!allowed) {
    return NextResponse.json({ error: "Too many messages. Please try again later." }, { status: 429 });
  }

  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const parsed = contactSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input." },
      { status: 400 },
    );
  }
  const { name, email, brief, token, company } = parsed.data;

  // Honeypot: bots fill hidden fields. Pretend success.
  if (company) return NextResponse.json({ ok: true });

  if (!(await verifyTurnstile(token))) {
    return NextResponse.json({ error: "Verification failed. Please try again." }, { status: 400 });
  }

  if (!telegramConfigured()) {
    return NextResponse.json(
      { error: "The contact form isn't set up yet. Please email me directly." },
      { status: 503 },
    );
  }

  const ok = await sendTelegram(
    [
      "<b>NEW LEAD — NULL ROUTE</b>",
      `<b>Name:</b> ${escapeHtml(name)}`,
      `<b>Email:</b> ${escapeHtml(email)}`,
      `<b>Brief:</b> ${escapeHtml(brief)}`,
      `<i>${pktStamp()}</i>`,
    ].join("\n"),
  );

  if (!ok) {
    return NextResponse.json({ error: "Couldn't send your message. Please email me directly." }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}