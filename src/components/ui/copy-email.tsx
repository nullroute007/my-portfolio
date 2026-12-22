"use client";

import { useEffect, useRef, useState } from "react";

export function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      data-cursor="magnetic"
      aria-live="polite"
      className={`text-left text-h3 font-medium [overflow-wrap:anywhere] transition-colors ${
        copied ? "text-live" : "hover:text-accent"
      }`}
    >
      {copied ? "Copied to clipboard ✓" : email}
    </button>
  );
}