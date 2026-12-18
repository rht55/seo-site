import { readFileSync } from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";

// The picture a link to /family-tree shows when it is shared (the og:image named in
// public/family-tree/index.html). It says nothing about who is on the tree: that page is private.
// The drawing is a fan chart like the one on the page: one person at the centre, each ring a
// generation further back, solid for confirmed, amber for probable, dashed for what is unknown.
// The pattern is made up. The two .ttf files are app/fonts' Instrument Serif, converted from
// woff2 because the image renderer cannot read woff2.
export const dynamic = "force-static";

const W = 1200;
const H = 630;
const cream = "#f3f5f2";
const green = "#6fcaa6";
const amber = "#e0b060";
const muted = "#a9bdb4";

const here = path.join(process.cwd(), "app/family-tree/share.png");
const serif = readFileSync(path.join(here, "instrument-serif.ttf"));
const serifItalic = readFileSync(path.join(here, "instrument-serif-italic.ttf"));
// Passing fonts drops the renderer's built-in sans, so it is loaded again here for the small text.
const sans = readFileSync(path.join(process.cwd(), "node_modules/next/dist/compiled/@vercel/og/Geist-Regular.ttf"));

// Fan chart geometry: centre below the bottom edge, so the chart rises out of the corner.
const cx = 950;
const cy = 648;
const r0 = 70;
const ring = 62;
const gap = 5;
// One letter per segment in each ring: s solid, a amber (probable), o outline (possible), . unknown.
const rings = [
  "ss",
  "ssss",
  "sssassss",
  "ssasssosssassoss",
  "sso.sas.ssoa..sosas.o.ss.oa.s..o",
  "s..o.....a...o....s....o..a.....o....s...a....o......s...o...a..",
];

function segments() {
  const out: { d: string; kind: string; g: number }[] = [];
  rings.forEach((row, i) => {
    const g = i + 1;
    const r1 = r0 + i * ring + gap;
    const r2 = r0 + g * ring;
    const n = row.length;
    const pad = Math.min(0.012, 0.2 / n) + 2.2 / r1;
    for (let k = 0; k < n; k++) {
      const a0 = Math.PI + (k * Math.PI) / n + pad / 2;
      const a1 = Math.PI + ((k + 1) * Math.PI) / n - pad / 2;
      const p = (r: number, a: number) => `${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`;
      out.push({
        d: `M${p(r1, a0)}A${r1} ${r1} 0 0 1 ${p(r1, a1)}L${p(r2, a1)}A${r2} ${r2} 0 0 0 ${p(r2, a0)}Z`,
        kind: row[k],
        g,
      });
    }
  });
  return out;
}

export function GET() {
  const segs = segments();
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: "linear-gradient(120deg, #0b1a15 0%, #10271f 48%, #1a4332 100%)",
          color: cream,
          fontFamily: "Geist",
        }}
      >
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", left: 0, top: 0 }}>
          {segs.map((s, i) =>
            s.kind === "s" ? (
              <path key={i} d={s.d} fill={green} opacity={Math.max(0.3, 0.95 - (s.g - 1) * 0.13)} />
            ) : s.kind === "a" ? (
              <path key={i} d={s.d} fill={amber} opacity={Math.max(0.45, 0.95 - (s.g - 1) * 0.1)} />
            ) : s.kind === "o" ? (
              <path key={i} d={s.d} fill="none" stroke={green} strokeWidth="1.6" opacity="0.55" />
            ) : (
              <path key={i} d={s.d} fill="none" stroke={green} strokeWidth="1.2" strokeDasharray="3 5" opacity="0.22" />
            )
          )}
          <circle cx={cx} cy={cy} r={r0 - 4} fill={cream} />
        </svg>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "64px 0 56px 76px",
            width: 620,
            height: "100%",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14, color: green, fontSize: 22, letterSpacing: 5 }}>
            <svg width="22" height="26" viewBox="0 0 22 26">
              <path d="M5 11V8a6 6 0 0 1 12 0v3" fill="none" stroke={green} strokeWidth="2.4" strokeLinecap="round" />
              <rect x="1.5" y="11" width="19" height="13.5" rx="3.5" fill={green} />
            </svg>
            <span>PRIVATE TO THE FAMILY</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontFamily: "Instrument Serif", fontSize: 138, lineHeight: 0.95, letterSpacing: -2 }}>
              Talbot
            </div>
            <div style={{ display: "flex", fontFamily: "Instrument Serif", fontSize: 138, lineHeight: 0.95, letterSpacing: -2 }}>
              <span style={{ fontStyle: "italic", color: green, marginRight: 26 }}>family</span>
              <span>tree</span>
            </div>
            <div style={{ display: "flex", marginTop: 30, fontSize: 28, lineHeight: 1.35, color: muted, maxWidth: 420 }}>
              Ten generations, from Kerry and Lancashire, the 1760s to today.
            </div>
          </div>
          <div style={{ display: "flex", fontSize: 20, color: "#7f998e", letterSpacing: 0.5 }}>richardhtalbot.co.uk/family-tree</div>
        </div>
      </div>
    ),
    {
      width: W,
      height: H,
      fonts: [
        { name: "Geist", data: sans, weight: 400, style: "normal" },
        { name: "Instrument Serif", data: serif, weight: 400, style: "normal" },
        { name: "Instrument Serif", data: serifItalic, weight: 400, style: "italic" },
      ],
    }
  );
}
