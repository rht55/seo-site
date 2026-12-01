import { ImageResponse } from "next/og";

export const alt = "Richard Talbot, founder and director of Totally Digital";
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
          padding: 72,
          background: "linear-gradient(135deg, #09090b 0%, #121216 60%, #0b1200 100%)",
          color: "#f4f4f5",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          {/* Same drawing as app/icon.svg. */}
          <svg width="56" height="56" viewBox="0 0 32 32">
            <rect width="32" height="32" rx="7" fill="#f4f4f5" />
            <g fill="none" stroke="#09090b" strokeWidth="2.5" strokeLinejoin="round">
              <path d="M4 21.5V13M4 17C4 14.4 5.5 13.2 8.2 13.2" />
              <path d="M11.2 8V21.5M11.2 17C11.2 14.5 12.6 13.2 14.4 13.2C16.3 13.2 17.4 14.4 17.4 16.6V21.5" />
              <path d="M21.3 9.5V18.4C21.3 20 22.1 20.6 23.6 20.6H24.4M18.9 13.4H24.4" />
            </g>
            <rect x="25.8" y="11.6" width="3.7" height="10" fill="#09090b" />
          </svg>
          <div style={{ fontSize: 28, color: "#a1a1aa" }}>richardhtalbot.co.uk</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ fontSize: 76, fontWeight: 700, letterSpacing: -3, lineHeight: 1.02 }}>
            Richard Talbot
          </div>
          <div style={{ fontSize: 36, color: "#c6f04b", letterSpacing: -1 }}>
            SEO, AI, search, data, software
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 24, color: "#a1a1aa" }}>
          <span>Founder and Director, Totally Digital</span>
          <span>London</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
