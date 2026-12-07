import { memo } from "react";
import { r2, seededRandom } from "@/lib/seeded-random";

/** Closed smooth path (Catmull-Rom → cubic Bézier) through an irregular ring of points. */
function blobPath(cx: number, cy: number, radius: number, wobble: number, points: number, seed: number) {
  const rand = seededRandom(seed);
  const pts = Array.from({ length: points }, (_, i) => {
    const a = (i / points) * Math.PI * 2;
    const r = radius + (rand() - 0.5) * 2 * wobble + (i % 3 === 0 ? wobble * 0.6 : 0);
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  });
  let d = `M${r2(pts[0][0])} ${r2(pts[0][1])}`;
  for (let i = 0; i < points; i++) {
    const p0 = pts[(i - 1 + points) % points];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % points];
    const p3 = pts[(i + 2) % points];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${r2(c1[0])} ${r2(c1[1])} ${r2(c2[0])} ${r2(c2[1])} ${r2(p2[0])} ${r2(p2[1])}`;
  }
  return d + "Z";
}

const OUTER = blobPath(100, 100, 90, 4.5, 26, 7);
const RIM = blobPath(100, 100, 80, 2.5, 22, 11);

function WaxSealSvg({ monogram, idPrefix = "seal" }: { monogram: string; idPrefix?: string }) {
  const id = (s: string) => `${idPrefix}-${s}`;
  return (
    <svg viewBox="0 0 200 200" className="block h-full w-full overflow-visible" aria-hidden="true">
      <defs>
        <radialGradient id={id("wax")} cx="38%" cy="32%" r="75%">
          <stop offset="0%" stopColor="#fbebb8" />
          <stop offset="35%" stopColor="#e2c47e" />
          <stop offset="70%" stopColor="#b8913f" />
          <stop offset="100%" stopColor="#86611f" />
        </radialGradient>
        <radialGradient id={id("disc")} cx="62%" cy="66%" r="70%">
          <stop offset="0%" stopColor="#f3dc9e" />
          <stop offset="55%" stopColor="#cfab5f" />
          <stop offset="100%" stopColor="#9a7430" />
        </radialGradient>
        <linearGradient id={id("engrave")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7a5719" />
          <stop offset="100%" stopColor="#5f430f" />
        </linearGradient>
        {/* gradients instead of SVG filters: cheap to repaint while animating */}
        <radialGradient id={id("shadow")} cx="50%" cy="50%" r="50%">
          <stop offset="0.6" stopColor="#2a1c0a" stopOpacity="0.45" />
          <stop offset="1" stopColor="#2a1c0a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={id("gloss")} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#fffbe9" stopOpacity="0.85" />
          <stop offset="1" stopColor="#fffbe9" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* wax body with irregular poured edge */}
      <ellipse cx="100" cy="110" rx="100" ry="96" fill={`url(#${id("shadow")})`} />
      <path d={OUTER} fill={`url(#${id("wax")})`} />
      <path d={RIM} fill="none" stroke="#fff3cf" strokeOpacity="0.35" strokeWidth="1.5" />

      {/* pressed inner disc */}
      <circle cx="100" cy="100" r="66" fill={`url(#${id("disc")})`} />
      <circle cx="100" cy="100" r="66" fill="none" stroke="#7d5a1c" strokeOpacity="0.55" strokeWidth="2.2" />
      <circle cx="100" cy="101.5" r="66" fill="none" stroke="#fff1c4" strokeOpacity="0.5" strokeWidth="1" />
      {/* double rings */}
      <circle cx="100" cy="100" r="58" fill="none" stroke="#8a6524" strokeOpacity="0.7" strokeWidth="1.2" />
      <circle cx="100" cy="100" r="53.5" fill="none" stroke="#8a6524" strokeOpacity="0.55" strokeWidth="0.8" strokeDasharray="1.5 3" />

      {/* engraved monogram: light edge below, dark cut above */}
      <text
        x="100"
        y="114"
        textAnchor="middle"
        fontSize="46"
        fill="#fff0c2"
        fillOpacity="0.7"
        style={{ fontFamily: "var(--font-great-vibes), cursive" }}
      >
        {monogram}
      </text>
      <text
        x="100"
        y="112.5"
        textAnchor="middle"
        fontSize="46"
        fill={`url(#${id("engrave")})`}
        style={{ fontFamily: "var(--font-great-vibes), cursive" }}
      >
        {monogram}
      </text>

      {/* glossy highlight */}
      <ellipse cx="72" cy="58" rx="30" ry="15" fill={`url(#${id("gloss")})`} opacity="0.75" transform="rotate(-28 72 58)" />
      <ellipse cx="140" cy="150" rx="22" ry="8" fill={`url(#${id("gloss")})`} opacity="0.35" transform="rotate(-35 140 150)" />
    </svg>
  );
}

export const WaxSeal = memo(WaxSealSvg);
