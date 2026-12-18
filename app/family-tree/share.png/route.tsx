import { ImageResponse } from "next/og";

// The picture a link to /family-tree shows when it is shared (the og:image named in
// public/family-tree/index.html). It says nothing about who is on the tree: that page is private.
export const dynamic = "force-static";

const ink = "#14241f";
const muted = "#5a6b64";
const accent = "#1f6b52";
const soft = "#dcebe4";
const line = "#b9c7bf";

function Box({ w, shaded }: { w: number; shaded?: boolean }) {
  return (
    <div
      style={{
        width: w,
        height: 46,
        borderRadius: 10,
        border: `2px solid ${accent}`,
        background: shaded ? soft : "#ffffff",
        display: "flex",
      }}
    />
  );
}

export function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: 80,
          background: "#f3f5f2",
          color: ink,
          fontFamily: "serif",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 22, maxWidth: 620 }}>
          <div style={{ fontSize: 30, color: accent, fontFamily: "sans-serif" }}>Private to the family</div>
          <div style={{ fontSize: 92, fontWeight: 700, letterSpacing: -2, lineHeight: 1.02 }}>Talbot family tree</div>
          <div style={{ fontSize: 34, color: muted, fontFamily: "sans-serif", lineHeight: 1.3 }}>
            Ten generations. Open it with the family password.
          </div>
        </div>
        {/* A small drawing of a chart: one person, their parents, their grandparents. */}
        <div style={{ display: "flex", alignItems: "center", gap: 0 }}>
          <Box w={120} shaded />
          <div style={{ width: 34, height: 2, background: line, display: "flex" }} />
          <div style={{ display: "flex", flexDirection: "column", gap: 96 }}>
            <Box w={110} shaded />
            <Box w={110} shaded />
          </div>
          <div style={{ width: 34, height: 2, background: line, display: "flex" }} />
          <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
            <Box w={100} />
            <Box w={100} shaded />
            <Box w={100} />
            <Box w={100} shaded />
          </div>
        </div>
      </div>
    ),
    { width: 1200, height: 630 }
  );
}
