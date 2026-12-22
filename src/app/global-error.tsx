"use client";

import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
    void fetch("/api/report-error", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      keepalive: true,
      body: JSON.stringify({
        message: (error.message || "Unknown error").slice(0, 300),
        digest: error.digest,
        path: window.location.pathname,
      }),
    }).catch(() => {});
  }, [error]);

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100svh",
          display: "grid",
          placeItems: "center",
          background: "#0a0a0a",
          color: "#f5f5f0",
          fontFamily: "Helvetica Neue, Arial, sans-serif",
        }}
      >
        <main style={{ padding: "2rem", maxWidth: 480 }}>
          <p style={{ fontFamily: "monospace", fontSize: 12, color: "#888888" }}>
            ERROR{error.digest ? ` · ${error.digest}` : ""}
          </p>
          <h1 style={{ fontSize: "2rem", fontWeight: 500, margin: "1rem 0" }}>Something went wrong.</h1>
          <p style={{ color: "#888888", lineHeight: 1.6 }}>
            The page failed to load. Try again, and if it keeps happening, reload the site.
          </p>
          <button
            type="button"
            onClick={reset}
            style={{
              marginTop: "1.5rem",
              padding: "0.75rem 1.5rem",
              borderRadius: 999,
              border: 0,
              background: "#e2e2dc",
              color: "#0a0a0a",
              fontFamily: "monospace",
              cursor: "pointer",
            }}
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}