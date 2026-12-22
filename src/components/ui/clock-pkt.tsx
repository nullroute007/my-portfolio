"use client";

import { useEffect, useState } from "react";

const formatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Karachi",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});

/** Live ticking Asia/Karachi clock. Renders a stable placeholder until mounted (no hydration mismatch). */
export function ClockPkt({ className }: { className?: string }) {
  const [time, setTime] = useState<string>("--:--:--");

  useEffect(() => {
    const tick = () => setTime(formatter.format(new Date()));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <time className={`tabular font-mono ${className ?? ""}`} suppressHydrationWarning>
      PKT {time} <span className="text-faint">UTC+5</span>
    </time>
  );
}