import { ImageResponse } from "next/og";
import { siteConfig } from "@/config/site";
import { getTool } from "@/constants/tools";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function ToolOgImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tool = getTool(slug);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#0a0a0a",
          color: "#f5f5f0",
          padding: 64,
        }}
      >
        <div style={{ display: "flex", fontSize: 26, color: "#888888" }}>
          {siteConfig.name} · FREE TOOL
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 88, fontWeight: 600, lineHeight: 1.05 }}>
            {tool?.name ?? "Free tool"}
          </div>
          <div style={{ display: "flex", fontSize: 30, color: "#888888", marginTop: 28 }}>
            {tool?.summary ?? ""}
          </div>
        </div>
        <div style={{ display: "flex", fontSize: 26, color: "#7c8cff" }}>
          Runs in your browser. Nothing is uploaded.
        </div>
      </div>
    ),
    size,
  );
}