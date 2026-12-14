import { ImageResponse } from "next/og";
import { site } from "@/content/site";

export const alt = `${site.name}: music production lessons in Salisbury`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OG() {
  const bars = Array.from({ length: 120 }, (_, i) => {
    const u = i / 120;
    const v = (0.5 + 0.3 * Math.sin(u * 9) + 0.15 * Math.sin(u * 23)) * (1 - u * 0.5);
    return Math.max(0.05, v);
  });
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#0e0e0d",
          color: "#f3efe8",
          padding: 72,
          position: "relative",
        }}
      >
        <div style={{ display: "flex", fontSize: 30, letterSpacing: -1 }}>{site.name}</div>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 92, lineHeight: 0.95, letterSpacing: -4 }}>
          <span>Music production</span>
          <span style={{ color: "#ff5b2e" }}>lessons in Salisbury</span>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 200, display: "flex", alignItems: "flex-end" }}>
          {bars.map((b, i) => (
            <div key={i} style={{ width: 1, marginLeft: 9, height: b * 200, background: "rgba(243,239,232,0.22)" }} />
          ))}
        </div>
      </div>
    ),
    size,
  );
}
