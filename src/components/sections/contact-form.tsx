"use client";

import { useCallback, useState, type FormEvent } from "react";
import { Turnstile } from "@/components/ui/turnstile";
import { Field, Notice, fieldCls, primaryBtn } from "@/components/tools/tool-ui";

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";

type Status = "idle" | "sending" | "sent" | "error";

export function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const [token, setToken] = useState("");
  const [tsKey, setTsKey] = useState(0);
  const onToken = useCallback((t: string) => setToken(t), []);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    setStatus("sending");
    setMessage("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          email: data.get("email"),
          brief: data.get("brief"),
          company: data.get("company"),
          token,
        }),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(json.error ?? "Something went wrong.");
      form.reset();
      setStatus("sent");
      setMessage("Thanks. Your message is on its way, and I'll reply by email.");
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setToken("");
      setTsKey((k) => k + 1); // Turnstile tokens are single-use
    }
  }

  const needsToken = SITE_KEY.length > 0 && token === "";

  return (
    <form onSubmit={submit} className="grid gap-8">
      <div className="grid gap-8 md:grid-cols-2">
        <Field label="Name">
          <input name="name" required maxLength={80} autoComplete="name" className={fieldCls} />
        </Field>
        <Field label="Email">
          <input name="email" type="email" required maxLength={120} autoComplete="email" className={fieldCls} />
        </Field>
      </div>

      <Field label="Project brief">
        <textarea name="brief" required minLength={10} maxLength={2000} rows={4} className={`${fieldCls} resize-none`} />
      </Field>

      {/* Honeypot: hidden from people, filled by bots */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Company
          <input name="company" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {SITE_KEY && <Turnstile key={tsKey} siteKey={SITE_KEY} onToken={onToken} />}

      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={status === "sending" || needsToken} className={primaryBtn}>
          {status === "sending" ? "Sending…" : "Send message"}
        </button>
      </div>

      {message && (
        <div role="status">
          <Notice tone={status === "error" ? "error" : "info"}>{message}</Notice>
        </div>
      )}
    </form>
  );
}