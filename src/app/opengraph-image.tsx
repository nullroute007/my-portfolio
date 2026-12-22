import { ImageResponse } from "next/og";
import { siteConfig } from "@/config/site";

export const alt = `${siteConfig.name} — ${siteConfig.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#09090a",
          color: "#f5f5f0",
          padding: 64,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 26, color: "#888888" }}>
          <div style={{ display: "flex" }}>Founder @ {siteConfig.brand}</div>
          <div style={{ display: "flex" }}>Pakistan</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 132, fontWeight: 700, lineHeight: 1 }}>
          <div style={{ display: "flex" }}>AHMAD</div>
          <div style={{ display: "flex", color: "#d6ff2e" }}>SHABBIR</div>
        </div>
        <div style={{ display: "flex", fontSize: 30, color: "#888888" }}>
          Full-Stack Web Developer &amp; UI/UX Designer
        </div>
      </div>
    ),
    size,
  );
}