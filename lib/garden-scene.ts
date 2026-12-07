import { r2, seededRandom } from "./seeded-random";

/*
 * "Emerald & Ivory" Mughal water garden at golden hour.
 *
 * Shared by:
 *  - the static background SVG files (/scene/garden-portrait.svg, /scene/garden-landscape.svg),
 *    built as strings so thousands of decorative nodes never enter the React tree;
 *  - the animated overlays (blossom branches + lanterns, fountain jets) in GardenScene.tsx.
 *
 * A reflecting channel runs in one-point perspective to a vanishing point at (200, 385),
 * which sits behind the arch. Cypress rows, hedges and walkways line the channel;
 * rose and peony beds fill the foreground; blossom branches frame the top.
 *
 * Two compositions share the same perspective:
 *  - portrait  (viewBox 0 0 400 800)     for phones / tall screens
 *  - landscape (viewBox -400 0 1200 800) for wide screens
 * All randomness is seeded so output is identical on every build/render.
 */

export type SceneVariant = "portrait" | "medium" | "landscape";

export interface SceneLayout {
  minX: number;
  width: number;
  /** transforms for the blossom branches (overlay) */
  branches: string[];
  /** transforms for the left / right foreground flower beds */
  beds: string[];
  /** transforms for the top-corner canopy masses */
  canopies: string[];
  seed: number;
}

export const SCENE_LAYOUTS: Record<SceneVariant, SceneLayout> = {
  // phones / tall screens
  portrait: {
    minX: 0,
    width: 400,
    branches: ["translate(-10 -4) scale(0.66)", "translate(410 -2) scale(-0.62 0.62)"],
    beds: ["", "translate(400 0) scale(-1 1)"],
    canopies: ["", "translate(400 0) scale(-1 1)"],
    seed: 20270220,
  },
  // tablets / square-ish desktop windows (aspect 4:5 – 3:2)
  medium: {
    minX: -200,
    width: 800,
    branches: ["translate(-206 -8) scale(1.1)", "translate(606 -8) scale(-1.05 1.05)"],
    beds: ["translate(-210 -160) scale(1.2)", "translate(610 -160) scale(-1.2 1.2)"],
    canopies: ["translate(-210 0) scale(1.3)", "translate(610 0) scale(-1.3 1.3)"],
    seed: 20270224,
  },
  // wide desktop (aspect ≥ 3:2)
  landscape: {
    minX: -400,
    width: 1200,
    branches: ["translate(-410 -10) scale(1.45)", "translate(810 -10) scale(-1.4 1.4)"],
    beds: ["translate(-410 -360) scale(1.45)", "translate(810 -360) scale(-1.45 1.45)"],
    canopies: ["translate(-410 0) scale(1.7)", "translate(810 0) scale(-1.7 1.7)"],
    seed: 20270227,
  },
};

export const viewBoxOf = (l: SceneLayout) => `${l.minX} 0 ${l.width} 800`;

/* ───────────── perspective helpers ───────────── */

const VP_X = 200;
const HORIZON = 385;
/** screen y for depth z (z = 1 at the bottom edge, grows into the distance) */
const yAt = (z: number) => HORIZON + 415 / z;
const xAt = (offset: number, z: number) => VP_X + offset / z;
const FAR = 60;

/** A strip running from the viewer to the vanishing point between two lateral offsets. */
function strip(o1: number, o2: number, fill: string, extra = "") {
  return `<path d="M${xAt(o1, 1)} 800 L${xAt(o2, 1)} 800 L${r2(xAt(o2, FAR))} ${r2(yAt(FAR))} L${r2(xAt(o1, FAR))} ${r2(yAt(FAR))} Z" fill="${fill}"${extra}/>`;
}

/* ───────────── blossom branches + lanterns (overlay) ───────────── */

export const BRANCH_PATHS: [string, number][] = [
  ["M-20 14 C 40 30 90 46 150 60 C 210 74 250 86 300 100", 7.5],
  ["M58 40 C 74 60 86 74 92 90", 3.4],
  ["M140 58 C 150 76 150 92 152 104", 3],
  ["M214 76 C 222 92 226 106 228 120", 2.6],
  ["M262 90 C 268 104 270 116 272 128", 2.2],
  ["M104 50 C 112 36 118 26 124 16", 2.4],
  ["M232 82 C 240 66 246 56 252 46", 2.2],
  ["M16 22 C 14 40 14 54 18 70", 2.6],
  ["M178 68 C 186 54 190 44 194 34", 1.8],
];

export const BLOSSOM_TONES = ["#fffaf4", "#fbeceb", "#f5dbdc", "#efc9cd"];

export const BLOSSOMS = (() => {
  const rand = seededRandom(1402202);
  const rr = (min: number, max: number) => r2(min + rand() * (max - min));
  const points: [number, number, number][] = [
    [26, 26, 1], [52, 42, 0.85], [80, 40, 1.1], [104, 56, 0.95], [130, 52, 1],
    [160, 66, 0.9], [190, 64, 1.1], [218, 82, 0.95], [246, 88, 1], [276, 98, 0.9],
    [298, 104, 0.85], [92, 90, 0.85], [152, 104, 0.9], [228, 120, 0.8], [272, 128, 0.8],
    [18, 70, 0.9], [124, 16, 0.8], [252, 46, 0.75], [194, 34, 0.75], [64, 64, 0.75],
  ];
  return points.flatMap(([x, y, s]) =>
    Array.from({ length: 4 }, () => ({
      x: r2(x + rr(-10, 10)),
      y: r2(y + rr(-8, 8)),
      s: r2(s * rr(0.7, 1.15)),
      rot: rr(0, 72),
      tone: Math.floor(rand() * BLOSSOM_TONES.length),
    })),
  );
})();

/** Lanterns hanging from the branch: [x, y of hook on branch, string length] */
export const LANTERNS: [number, number, number][] = [
  [86, 46, 34],
  [200, 72, 22],
];

/* ───────────── fountain jets in the channel (overlay) ───────────── */

export const WATER_PATHS: [string, number][] = [1.45, 2.1, 3.1, 4.6, 7].flatMap((z) => {
  const x = VP_X;
  const y = yAt(z);
  const h = 46 / z;
  const w = 16 / z;
  const sw = r2(Math.max(0.5, 2 / z));
  return [
    [`M${x} ${r2(y)} C ${r2(x - w * 0.2)} ${r2(y - h)} ${r2(x - w)} ${r2(y - h)} ${r2(x - w * 1.3)} ${r2(y - h * 0.15)}`, sw],
    [`M${x} ${r2(y)} C ${r2(x + w * 0.2)} ${r2(y - h)} ${r2(x + w)} ${r2(y - h)} ${r2(x + w * 1.3)} ${r2(y - h * 0.15)}`, sw],
    [`M${x} ${r2(y)} L${x} ${r2(y - h * 1.15)}`, sw],
  ] as [string, number][];
});

/* ───────────── static background SVG (string) ───────────── */

function blossomStr(x: number, y: number, s: number, tone: string) {
  return `<g transform="translate(${x} ${y}) scale(${s})">${[0, 72, 144, 216, 288]
    .map((a) => `<ellipse cy="-4.4" rx="3.5" ry="4.4" fill="${tone}" transform="rotate(${a})"/>`)
    .join("")}<circle r="1.6" fill="#d9a441"/></g>`;
}

function rose(x: number, y: number, r: number, tone: string, rand: () => number) {
  const rot = r2(rand() * 360);
  return `<g transform="translate(${r2(x)} ${r2(y)}) rotate(${rot})">
<circle r="${r2(r)}" fill="${tone}"/>
<path d="M${r2(-r * 0.7)} 0 A ${r2(r * 0.7)} ${r2(r * 0.7)} 0 0 1 ${r2(r * 0.7)} 0" fill="none" stroke="#d8c3b4" stroke-width="${r2(r * 0.12)}"/>
<path d="M${r2(-r * 0.4)} ${r2(r * 0.1)} A ${r2(r * 0.42)} ${r2(r * 0.42)} 0 0 0 ${r2(r * 0.42)} ${r2(r * 0.1)}" fill="none" stroke="#d8c3b4" stroke-width="${r2(r * 0.1)}"/>
<circle r="${r2(r * 0.18)}" fill="#e8d6c6"/></g>`;
}

function peony(x: number, y: number, r: number) {
  const layers = [
    { k: 1, n: 10, c: "#f7e1e0" },
    { k: 0.72, n: 8, c: "#f1cfd2" },
    { k: 0.46, n: 6, c: "#e7b8bf" },
  ];
  let out = "";
  layers.forEach(({ k, n, c }, li) => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + li * 0.4;
      out += `<circle cx="${r2(x + Math.cos(a) * r * k * 0.6)}" cy="${r2(y + Math.sin(a) * r * k * 0.48)}" r="${r2(r * k * 0.42)}" fill="${c}"/>`;
    }
  });
  return out + `<circle cx="${r2(x)}" cy="${r2(y)}" r="${r2(r * 0.16)}" fill="#d9a441" opacity=".8"/>`;
}

/** Foreground flower bed (drawn for the left side; mirrored for the right). */
function flowerBed(seed: number) {
  const rand = seededRandom(seed);
  const rr = (a: number, b: number) => a + rand() * (b - a);
  let leaves = "";
  for (let i = 0; i < 46; i++) {
    const cx = r2(rr(-20, 150));
    const cy = r2(rr(650, 815));
    leaves += `<ellipse cx="${cx}" cy="${cy}" rx="${r2(rr(12, 24))}" ry="${r2(rr(6, 11))}" fill="${["#2f4a3a", "#3f5d47", "#4f6f52", "#5f8160"][Math.floor(rand() * 4)]}" transform="rotate(${r2(rr(-50, 50))} ${cx} ${cy})"/>`;
  }
  let flowers = "";
  for (let i = 0; i < 22; i++) {
    const x = rr(-10, 140);
    const y = rr(660, 805);
    const depth = (y - 640) / 170; // bigger toward the viewer
    flowers += rand() < 0.55
      ? rose(x, y, 7 + depth * 9, rand() < 0.6 ? "#fffaf2" : "#f8e6e2", rand)
      : peony(x, y, 10 + depth * 12);
  }
  // a mound so the bed reads as one mass
  return `<path d="M-30 820 L-30 660 C 20 630 90 640 150 680 C 175 700 182 760 175 820 Z" fill="#2c4636"/>${leaves}${flowers}`;
}

/** Top-corner canopy (left; mirrored for the right): dark foliage with blossom clusters. */
function canopy(seed: number) {
  const rand = seededRandom(seed);
  const rr = (a: number, b: number) => a + rand() * (b - a);
  let out = "";
  for (let i = 0; i < 16; i++) {
    out += `<circle cx="${r2(rr(-30, 90))}" cy="${r2(rr(-30, 120 - i * 3))}" r="${r2(rr(22, 40))}" fill="${["#2f4a3a", "#3a5843", "#46664d"][Math.floor(rand() * 3)]}"/>`;
  }
  for (let i = 0; i < 40; i++) {
    out += blossomStr(r2(rr(-10, 100)), r2(rr(-10, 130)), r2(rr(0.7, 1.2)), BLOSSOM_TONES[Math.floor(rand() * 4)]);
  }
  return out;
}

/** Flowering tree in perspective: trunk + leafy crown dotted with ivory/blush blossom. */
function blossomTree(offset: number, z: number, rand: () => number) {
  const x = xAt(offset, z);
  const yb = yAt(z);
  const s = 1 / z;
  const crownY = yb - 150 * s;
  let out = `<path d="M${r2(x - 4 * s)} ${r2(yb)} L${r2(x - 2 * s)} ${r2(crownY + 20 * s)} L${r2(x + 2 * s)} ${r2(crownY + 20 * s)} L${r2(x + 4 * s)} ${r2(yb)} Z" fill="#5a4330"/>`;
  out += `<ellipse cx="${r2(x)}" cy="${r2(yb)}" rx="${r2(60 * s)}" ry="${r2(9 * s)}" fill="#3f5a3a" opacity=".25"/>`;
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    out += `<circle cx="${r2(x + Math.cos(a) * 42 * s)}" cy="${r2(crownY + Math.sin(a) * 26 * s)}" r="${r2((30 + rand() * 12) * s)}" fill="${["#4f6f52", "#5f8160", "#46664d"][i % 3]}"/>`;
  }
  for (let i = 0; i < 60; i++) {
    const a = rand() * Math.PI * 2;
    const d = Math.sqrt(rand());
    out += `<circle cx="${r2(x + Math.cos(a) * 62 * d * s)}" cy="${r2(crownY - 6 * s + Math.sin(a) * 38 * d * s)}" r="${r2((3.2 + rand() * 3.4) * s)}" fill="${BLOSSOM_TONES[Math.floor(rand() * 4)]}"/>`;
  }
  return out;
}

function cypress(offset: number, z: number, tone: string) {
  const x = r2(xAt(offset, z));
  const yb = r2(yAt(z));
  const h = r2(250 / z);
  const w = r2(19 / z);
  return `<path d="M${x} ${yb} C ${r2(x - w)} ${r2(yb - h * 0.28)} ${r2(x - w * 0.62)} ${r2(yb - h * 0.82)} ${x} ${r2(yb - h)} C ${r2(x + w * 0.62)} ${r2(yb - h * 0.82)} ${r2(x + w)} ${r2(yb - h * 0.28)} ${x} ${yb} Z" fill="${tone}"/>
<path d="M${x} ${yb} C ${r2(x + w * 0.9)} ${r2(yb - h * 0.3)} ${r2(x + w * 0.5)} ${r2(yb - h * 0.8)} ${x} ${r2(yb - h)} Z" fill="#5b7d5c" opacity=".55"/>`;
}

export function buildGardenSvg(variant: SceneVariant): string {
  const l = SCENE_LAYOUTS[variant];
  const rand = seededRandom(l.seed);
  const rr = (min: number, max: number) => r2(min + rand() * (max - min));
  const x0 = l.minX - 20;
  const x1 = l.minX + l.width + 20;
  const p: string[] = [];

  // sky + golden-hour glow behind the arch
  p.push(`<rect x="${x0}" width="${x1 - x0}" height="800" fill="url(#sky)"/>`);
  p.push(`<ellipse cx="200" cy="360" rx="${l.width * 0.7}" ry="300" fill="url(#sun)"/>`);

  // far misty treeline (soft-edged blobs, no filters)
  let far = "";
  for (let x = x0; x < x1; x += 26) {
    far += `<ellipse cx="${r2(x + rr(-8, 8))}" cy="${rr(350, 372)}" rx="${rr(26, 44)}" ry="${rr(20, 34)}" fill="url(#mist${rand() < 0.5 ? 0 : 1})"/>`;
  }
  p.push(far);
  // nearer, darker treeline
  let mid = "";
  for (let x = x0; x < x1; x += 22) {
    if (Math.abs(x - VP_X) < 40) continue; // keep the vista open at the channel's end
    mid += `<ellipse cx="${r2(x + rr(-6, 6))}" cy="${rr(368, 382)}" rx="${rr(18, 30)}" ry="${rr(14, 24)}" fill="url(#grove)"/>`;
  }
  p.push(mid);

  // lawn
  p.push(`<rect x="${x0}" y="${HORIZON - 4}" width="${x1 - x0}" height="${800 - HORIZON + 24}" fill="url(#lawn)"/>`);
  // grass texture
  let grass = "";
  for (let i = 0; i < l.width * 0.6; i++) {
    const z = 1 + Math.pow(rand(), 1.3) * 10;
    const gx = r2(xAt(rr(-2400, 2400), z));
    const gy = r2(yAt(z));
    grass += `<circle cx="${gx}" cy="${gy}" r="${r2(1.6 / z + 0.2)}" fill="${rand() < 0.5 ? "#5f7b4f" : "#d8e0bd"}" opacity=".35"/>`;
  }
  p.push(grass);

  // hedges, walkways, stone edging, channel (outside → in)
  p.push(strip(-150, -122, "#3b5a44"));
  p.push(strip(122, 150, "#3b5a44"));
  p.push(strip(-150, -144, "#5f8160", ` opacity=".7"`));
  p.push(strip(144, 150, "#2c4636", ` opacity=".7"`));
  p.push(strip(-122, -66, "url(#walk)"));
  p.push(strip(66, 122, "url(#walk)"));
  p.push(strip(-66, -56, "#e9dfcc"));
  p.push(strip(56, 66, "#e9dfcc"));
  p.push(strip(-56, 56, "url(#water)"));
  // sky reflections on the water
  p.push(strip(-30, -18, "#ffffff", ` opacity=".28"`));
  p.push(strip(10, 16, "#ffffff", ` opacity=".2"`));
  // fountain basins (jets are an animated overlay)
  for (const z of [1.45, 2.1, 3.1, 4.6, 7]) {
    p.push(`<ellipse cx="${VP_X}" cy="${r2(yAt(z))}" rx="${r2(20 / z)}" ry="${r2(5 / z)}" fill="#efe6d6"/>`);
    p.push(`<ellipse cx="${VP_X}" cy="${r2(yAt(z))}" rx="${r2(13 / z)}" ry="${r2(3 / z)}" fill="#cfe0dc"/>`);
  }

  // cypress rows (far to near so near ones overlap)
  const zs = [16, 11, 8, 6, 4.6, 3.5, 2.7, 2.1, 1.65];
  for (const z of zs) {
    p.push(cypress(-182, z, "#33503e"));
    p.push(cypress(182, z, "#2f4a3a"));
  }

  // blossom trees on the lawn (far to near)
  const trees: [number, number][] = [];
  for (const z of [6, 4.2, 3, 2.2, 1.6, 1.25]) {
    for (const off of [-300, 300, -470, 470, -680, 680]) trees.push([off * (1 + (rand() - 0.5) * 0.15), z]);
  }
  for (const [off, z] of trees) p.push(blossomTree(off, z, rand));
  for (const z of [9, 6.5, 4.8, 3.5, 2.6]) {
    p.push(cypress(-860, z, "#33503e"));
    p.push(cypress(860, z, "#2f4a3a"));
  }

  // fallen blossom petals on the walkways and lawn
  let petals = "";
  for (let i = 0; i < (variant === "portrait" ? 70 : 150); i++) {
    const z = 1 + Math.pow(rand(), 1.4) * 8;
    const cx = r2(xAt(rr(-900, 900), z));
    const cy = r2(yAt(z) + rr(-4, 4));
    const s = r2(2.6 / Math.sqrt(z));
    petals += `<ellipse cx="${cx}" cy="${cy}" rx="${r2(1.8 * s)}" ry="${r2(1.1 * s)}" fill="${["#fffaf4", "#f5dbdc", "#efc9cd"][Math.floor(rand() * 3)]}" transform="rotate(${rr(0, 180)} ${cx} ${cy})"/>`;
  }
  p.push(petals);

  // foreground flower beds and top canopies
  const bed = flowerBed(99);
  for (const t of l.beds) p.push(`<g transform="${t}">${bed}</g>`);
  const can = canopy(42);
  for (const t of l.canopies) p.push(`<g transform="${t}">${can}</g>`);

  // gentle warm vignette
  p.push(`<rect x="${x0}" width="${x1 - x0}" height="800" fill="url(#vignette)"/>`);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBoxOf(l)}" width="${l.width}" height="800" preserveAspectRatio="xMidYMid slice">
<defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6ecdc"/><stop offset=".32" stop-color="#f9eedd"/><stop offset=".47" stop-color="#f4dcbf"/><stop offset=".5" stop-color="#efd3b4"/></linearGradient>
<radialGradient id="sun"><stop offset="0" stop-color="#fff8ea" stop-opacity=".95"/><stop offset=".5" stop-color="#fdeccd" stop-opacity=".45"/><stop offset="1" stop-color="#fdeccd" stop-opacity="0"/></radialGradient>
<radialGradient id="mist0"><stop offset=".3" stop-color="#c8ccb2" stop-opacity=".8"/><stop offset="1" stop-color="#c8ccb2" stop-opacity="0"/></radialGradient>
<radialGradient id="mist1"><stop offset=".3" stop-color="#d9cdb6" stop-opacity=".8"/><stop offset="1" stop-color="#d9cdb6" stop-opacity="0"/></radialGradient>
<radialGradient id="grove"><stop offset=".55" stop-color="#7d9474"/><stop offset="1" stop-color="#7d9474" stop-opacity="0"/></radialGradient>
<linearGradient id="lawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9c39c"/><stop offset=".35" stop-color="#9fb184"/><stop offset="1" stop-color="#6f8c5f"/></linearGradient>
<linearGradient id="walk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#efe5d2"/><stop offset="1" stop-color="#ddcfb6"/></linearGradient>
<linearGradient id="water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6e6cf"/><stop offset=".25" stop-color="#d9e4dc"/><stop offset="1" stop-color="#a9c6c3"/></linearGradient>
<radialGradient id="vignette" cx=".5" cy=".45" r=".75"><stop offset=".65" stop-color="#3a2a14" stop-opacity="0"/><stop offset="1" stop-color="#3a2a14" stop-opacity=".18"/></radialGradient>
</defs>
${p.join("\n")}
</svg>`;
}
