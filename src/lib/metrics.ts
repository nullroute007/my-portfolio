/** Fire-and-forget usage beacon. Never blocks or throws. */
export function trackUse(slug: string): void {
  try {
    const body = new Blob([JSON.stringify({ slug })], { type: "application/json" });
    const queued = navigator.sendBeacon?.("/api/metrics/increment", body);
    if (!queued) {
      void fetch("/api/metrics/increment", { method: "POST", body, keepalive: true });
    }
  } catch {
    // analytics must never break a tool
  }
}