import { r2, seededRandom } from "./seeded-random";

/*
 * "Riviera" hero art: a vintage, painterly Mediterranean coast.
 * Built as SVG strings and served as static images (app/scene/[variant]/route.ts) in layers,
 * so each layer can be animated independently and cheaply (transform/opacity only):
 *   - back (sky, mountains, sea, headland with cypress + villas, shore): portrait + landscape
 *   - palm A / palm B: fronds hanging from the top corners (sway)
 *   - corner: stone balustrade post with an urn of flowers (bottom corners)
 * All randomness is seeded: identical output on every build.
 */

const PAPER_GRAIN = (() => {
  const rand = seededRandom(7);
  let dots = "";
  for (let i = 0; i < 160; i++) {
    dots += `<rect x="${r2(rand() * 60)}" y="${r2(rand() * 60)}" width="${r2(0.7 + rand())}" height="${r2(0.7 + rand())}" fill="${rand() < 0.65 ? "#6b5636" : "#fff"}" opacity="${r2(0.2 + rand() * 0.4)}"/>`;
  }
  return `<pattern id="grain" width="60" height="60" patternUnits="userSpaceOnUse">${dots}</pattern>`;
})();

const svg = (w: number, h: number, defs: string, body: string, extra = "") =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"${extra}><defs>${defs}</defs>${body}</svg>`;

/** Smooth ridge line through seeded points (for mountains/hills). */
function ridge(rand: () => number, x0: number, x1: number, baseY: number, peaks: [number, number, number][], jitter: number, bottom: number) {
  const step = 18;
  let d = `M${x0} ${bottom} L${x0} ${baseY}`;
  for (let x = x0; x <= x1 + step; x += step) {
    let y = baseY;
    for (const [px, ph, pw] of peaks) {
      const t = (x - px) / pw;
      y -= ph * Math.exp(-t * t);
    }
    y += (rand() - 0.5) * jitter;
    d += ` L${r2(Math.min(x, x1))} ${r2(y)}`;
  }
  return `${d} L${x1} ${bottom} Z`;
}

/* ───────────── back layer ───────────── */

export type RivieraBackVariant = "portrait" | "landscape";

interface BackLayout {
  w: number;
  h: number;
  horizon: number;
  /** x where the headland (cliffs, cypress, villas) starts, and its width */
  headX: number;
  headW: number;
  /** distant mountain peaks: [x, height, width] */
  peaks: [number, number, number][];
  nearPeaks: [number, number, number][];
  shoreY: number;
}

const BACK: Record<RivieraBackVariant, BackLayout> = {
  portrait: {
    w: 600,
    h: 1200,
    horizon: 790,
    headX: 330,
    headW: 300,
    peaks: [[470, 95, 120], [590, 120, 90], [330, 40, 90]],
    nearPeaks: [[540, 70, 110], [420, 35, 70]],
    shoreY: 1010,
  },
  landscape: {
    w: 1600,
    h: 1000,
    horizon: 640,
    headX: 1000,
    headW: 520,
    peaks: [[1180, 110, 170], [1380, 150, 140], [1560, 120, 120], [900, 50, 140], [240, 45, 160]],
    nearPeaks: [[1300, 80, 150], [1480, 95, 120], [160, 40, 120]],
    shoreY: 900,
  },
};

function villa(x: number, y: number, s: number, rand: () => number) {
  const w = r2((14 + rand() * 10) * s);
  const h = r2((10 + rand() * 7) * s);
  const roof = rand() < 0.6;
  return `<rect x="${r2(x)}" y="${r2(y - h)}" width="${w}" height="${h}" fill="#efe3cc"/>
<rect x="${r2(x + w * 0.62)}" y="${r2(y - h)}" width="${r2(w * 0.38)}" height="${h}" fill="#d9c7a6"/>
${roof ? `<path d="M${r2(x - 1.5 * s)} ${r2(y - h)} L${r2(x + w / 2)} ${r2(y - h - 5 * s)} L${r2(x + w + 1.5 * s)} ${r2(y - h)} Z" fill="#b9745a"/>` : `<rect x="${r2(x - s)}" y="${r2(y - h - 1.5 * s)}" width="${r2(w + 2 * s)}" height="${r2(1.5 * s)}" fill="#e6d6b8"/>`}
<rect x="${r2(x + w * 0.2)}" y="${r2(y - h * 0.6)}" width="${r2(2 * s)}" height="${r2(3 * s)}" fill="#7d6b55" opacity=".6"/>`;
}

function cypress(x: number, y: number, h: number, tone = "#3f5a3c") {
  const w = h * 0.12;
  return `<path d="M${r2(x)} ${r2(y)} C ${r2(x - w)} ${r2(y - h * 0.3)} ${r2(x - w * 0.55)} ${r2(y - h * 0.85)} ${r2(x)} ${r2(y - h)} C ${r2(x + w * 0.55)} ${r2(y - h * 0.85)} ${r2(x + w)} ${r2(y - h * 0.3)} ${r2(x)} ${r2(y)} Z" fill="${tone}"/>
<path d="M${r2(x)} ${r2(y)} C ${r2(x + w * 0.85)} ${r2(y - h * 0.3)} ${r2(x + w * 0.45)} ${r2(y - h * 0.82)} ${r2(x)} ${r2(y - h)} Z" fill="#6f8a5e" opacity=".45"/>`;
}

function bush(x: number, y: number, r: number, rand: () => number, tones = ["#6f7f4f", "#86935f", "#5d6c43", "#9aa36f"]) {
  let out = "";
  for (let i = 0; i < 6; i++) {
    out += `<circle cx="${r2(x + (rand() - 0.5) * r * 1.6)}" cy="${r2(y - rand() * r * 0.8)}" r="${r2(r * (0.45 + rand() * 0.4))}" fill="${tones[Math.floor(rand() * tones.length)]}"/>`;
  }
  return out;
}

export function buildRivieraBack(variant: RivieraBackVariant) {
  const L = BACK[variant];
  const { w, h, horizon: hz } = L;
  const rand = seededRandom(variant === "portrait" ? 501 : 502);
  const p: string[] = [];

  // sky with warm haze near the horizon
  p.push(`<rect width="${w}" height="${h}" fill="url(#sky)"/>`);
  p.push(`<ellipse cx="${w * 0.5}" cy="${hz - 40}" rx="${w * 0.8}" ry="${h * 0.22}" fill="url(#haze)"/>`);
  // soft clouds
  for (let i = 0; i < 9; i++) {
    const cx = r2(rand() * w);
    const cy = r2(hz - 60 - rand() * h * 0.18);
    p.push(`<ellipse cx="${cx}" cy="${cy}" rx="${r2(60 + rand() * 120)}" ry="${r2(10 + rand() * 16)}" fill="url(#cloud)"/>`);
  }

  // mountains (far: hazy blue-grey; near: warmer)
  p.push(`<path d="${ridge(rand, 0, w, hz + 2, L.peaks, 4, hz + 4)}" fill="#b8beb9" opacity=".75"/>`);
  p.push(`<path d="${ridge(rand, 0, w, hz + 2, L.nearPeaks, 5, hz + 4)}" fill="#9fa79c" opacity=".8"/>`);
  // mist band on the water line
  p.push(`<rect y="${hz - 10}" width="${w}" height="20" fill="url(#mist)"/>`);

  // sea
  p.push(`<rect y="${hz}" width="${w}" height="${h - hz}" fill="url(#sea)"/>`);
  // light path on the water
  p.push(`<ellipse cx="${w * 0.5}" cy="${hz + (h - hz) * 0.18}" rx="${w * 0.22}" ry="${(h - hz) * 0.35}" fill="url(#glow)" opacity=".45"/>`);
  // painterly wave strokes
  let waves = "";
  for (let i = 0; i < (variant === "portrait" ? 120 : 220); i++) {
    const t = Math.pow(rand(), 1.6);
    const y = r2(hz + 4 + t * (L.shoreY - hz));
    const len = r2(6 + t * 40 + rand() * 10);
    const x = r2(rand() * w);
    waves += `<path d="M${x} ${y} q ${r2(len / 2)} ${r2(-1.2 - t * 2)} ${len} 0" stroke="${rand() < 0.6 ? "#e9f0ea" : "#3f7686"}" stroke-width="${r2(0.6 + t * 1.6)}" fill="none" opacity="${r2(0.25 + rand() * 0.35)}" stroke-linecap="round"/>`;
  }
  p.push(waves);

  // headland: cliffs with cypress, villas and greenery
  const hx = L.headX;
  const hw = L.headW;
  const top = hz - (variant === "portrait" ? 70 : 85);
  p.push(`<path d="M${hx} ${hz + 26} C ${hx + hw * 0.08} ${hz - 6} ${hx + hw * 0.2} ${top + 22} ${hx + hw * 0.36} ${top + 12} C ${hx + hw * 0.55} ${top} ${hx + hw * 0.75} ${top + 4} ${w + 20} ${top - 6} L${w + 20} ${hz + 60} C ${hx + hw * 0.7} ${hz + 70} ${hx + hw * 0.3} ${hz + 50} ${hx} ${hz + 26} Z" fill="#c9a882"/>`);
  p.push(`<path d="M${hx + hw * 0.1} ${hz + 30} C ${hx + hw * 0.3} ${hz + 10} ${hx + hw * 0.5} ${hz + 40} ${w + 20} ${hz + 20} L${w + 20} ${hz + 60} C ${hx + hw * 0.7} ${hz + 70} ${hx + hw * 0.3} ${hz + 52} ${hx + hw * 0.1} ${hz + 30} Z" fill="#a9855f"/>`);
  // greenery on the headland top
  let head = "";
  for (let i = 0; i < 16; i++) head += bush(hx + hw * (0.2 + rand() * 0.85), top + 16 + rand() * 18, 9 + rand() * 8, rand);
  // villas
  for (let i = 0; i < 7; i++) head += villa(hx + hw * (0.3 + rand() * 0.65), top + 20 + rand() * 14, 1 + rand() * 0.3, rand);
  // cypress rows
  for (let i = 0; i < 9; i++) head += cypress(hx + hw * (0.25 + rand() * 0.8), top + 28 + rand() * 10, 40 + rand() * 40);
  p.push(head);
  // rocks in the water near the headland
  for (let i = 0; i < 5; i++) {
    const rx = r2(hx - 30 + rand() * hw * 0.5);
    const ry = r2(hz + 40 + rand() * 50);
    const rr = r2(6 + rand() * 12);
    p.push(`<path d="M${rx - rr} ${ry} C ${rx - rr * 0.6} ${ry - rr} ${rx + rr * 0.4} ${ry - rr * 1.1} ${rx + rr} ${ry} Z" fill="#a17f5d"/><path d="M${rx - rr} ${ry} q ${rr} 3 ${rr * 2} 0" stroke="#eef3ee" stroke-width="1.2" fill="none" opacity=".6"/>`);
  }

  // left shore (small, so the sea stays open)
  p.push(`<path d="M-10 ${hz + 34} C 40 ${hz + 20} ${w * 0.14} ${hz + 30} ${w * 0.2} ${hz + 58} L${w * 0.2} ${hz + 70} L-10 ${hz + 70} Z" fill="#b99a74"/>`);
  let lshore = "";
  for (let i = 0; i < 6; i++) lshore += bush(rand() * w * 0.17, hz + 40 + rand() * 10, 8 + rand() * 7, rand);
  for (let i = 0; i < 3; i++) lshore += cypress(rand() * w * 0.15, hz + 46, 30 + rand() * 24);
  p.push(lshore);

  // sandy beach in front
  p.push(`<path d="M-10 ${L.shoreY} C ${w * 0.25} ${L.shoreY - 22} ${w * 0.7} ${L.shoreY + 10} ${w + 10} ${L.shoreY - 16} L${w + 10} ${h + 10} L-10 ${h + 10} Z" fill="url(#sand)"/>`);
  p.push(`<path d="M-10 ${L.shoreY} C ${w * 0.25} ${L.shoreY - 22} ${w * 0.7} ${L.shoreY + 10} ${w + 10} ${L.shoreY - 16}" stroke="#f6f3ea" stroke-width="3" fill="none" opacity=".75"/>`);

  // vintage paper grain + warm vignette
  p.push(`<rect width="${w}" height="${h}" fill="url(#grain)" opacity=".18"/>`);
  p.push(`<rect width="${w}" height="${h}" fill="url(#vig)"/>`);

  const defs = `
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ece2cf"/><stop offset=".45" stop-color="#f2e9d8"/><stop offset="${r2(hz / h)}" stop-color="#eadcc2"/></linearGradient>
<radialGradient id="haze"><stop offset="0" stop-color="#fbf1dd" stop-opacity=".9"/><stop offset="1" stop-color="#fbf1dd" stop-opacity="0"/></radialGradient>
<radialGradient id="cloud"><stop offset=".2" stop-color="#fffaf0" stop-opacity=".85"/><stop offset="1" stop-color="#fffaf0" stop-opacity="0"/></radialGradient>
<linearGradient id="mist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3eadb" stop-opacity="0"/><stop offset=".5" stop-color="#f3eadb" stop-opacity=".85"/><stop offset="1" stop-color="#f3eadb" stop-opacity="0"/></linearGradient>
<linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9bfba"/><stop offset=".25" stop-color="#7fa8ad"/><stop offset=".7" stop-color="#5a8f9b"/><stop offset="1" stop-color="#6c9ea3"/></linearGradient>
<radialGradient id="glow"><stop offset="0" stop-color="#fff6e4" stop-opacity=".9"/><stop offset="1" stop-color="#fff6e4" stop-opacity="0"/></radialGradient>
<linearGradient id="sand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8d5b2"/><stop offset="1" stop-color="#d6bd93"/></linearGradient>
<radialGradient id="vig" cx=".5" cy=".45" r=".8"><stop offset=".6" stop-color="#4a3518" stop-opacity="0"/><stop offset="1" stop-color="#4a3518" stop-opacity=".22"/></radialGradient>
${PAPER_GRAIN}`;

  return svg(w, h, defs, p.join("\n"), ` preserveAspectRatio="xMidYMid slice"`);
}

/* ───────────── palm fronds (top corners) ───────────── */

/** Palm fronds radiating from a crown just outside the top-left corner (500 × 640). */
export function buildRivieraPalm(seed: number) {
  const rand = seededRandom(seed);
  const crown: [number, number] = [-30, -40];
  const fronds: string[] = [];
  const angles = [8, 22, 36, 50, 62, 74, 86, 30, 56];
  angles.forEach((deg, i) => {
    const back = i >= 7; // two hazier fronds behind
    const a = ((deg + (rand() - 0.5) * 6) * Math.PI) / 180;
    const len = (back ? 380 : 430) + rand() * 120;
    const droop = 0.35 + rand() * 0.25;
    const dir: [number, number] = [Math.cos(a), Math.sin(a)];
    const P = (t: number): [number, number] => [crown[0] + dir[0] * len * t, crown[1] + dir[1] * len * t + droop * len * t * t * 0.55];
    const tan = (t: number): [number, number] => {
      const dx = dir[0] * len;
      const dy = dir[1] * len + droop * len * t * 1.1;
      const m = Math.hypot(dx, dy);
      return [dx / m, dy / m];
    };
    const tones = back ? ["#b7b48a", "#c4bf98", "#aca983"] : ["#7c8048", "#8d9054", "#6c7140", "#a19f63", "#5f653a"];
    let leaves = "";
    const n = 34;
    for (let k = 3; k < n; k++) {
      const t = k / n;
      const [x, y] = P(t);
      const [tx, ty] = tan(t);
      const L = (back ? 95 : 120) * Math.sin(Math.PI * Math.min(1, t * 1.15)) * (1 - 0.35 * t) + 12;
      for (const side of [-1, 1]) {
        const spread = ((48 - t * 16 + (rand() - 0.5) * 10) * Math.PI) / 180;
        const ca = Math.cos(spread * side);
        const sa = Math.sin(spread * side);
        // leaflet direction: tangent rotated, plus gravity
        let lx = tx * ca - ty * sa;
        let ly = tx * sa + ty * ca + 0.9;
        const m = Math.hypot(lx, ly);
        lx /= m;
        ly /= m;
        const ex = x + lx * L;
        const ey = y + ly * L;
        const cx = x + lx * L * 0.5 + 0.18 * L * side * -ty;
        const cy = y + ly * L * 0.5 + 0.12 * L;
        const bw = (back ? 3.2 : 4.6) * (1 - t * 0.4); // blade half-width
        const nx = -ly * bw;
        const ny = lx * bw;
        leaves += `<path d="M${r2(x)} ${r2(y)} Q ${r2(cx + nx)} ${r2(cy + ny)} ${r2(ex)} ${r2(ey)} Q ${r2(cx - nx)} ${r2(cy - ny)} ${r2(x)} ${r2(y)} Z" fill="${tones[Math.floor(rand() * tones.length)]}"/>`;
      }
    }
    // midrib
    const [ex, ey] = P(1);
    const [mx, my] = P(0.5);
    const rib = `<path d="M${crown[0]} ${crown[1]} Q ${r2(mx)} ${r2(my - 20)} ${r2(ex)} ${r2(ey)}" stroke="${back ? "#b3ab84" : "#7a6f45"}" stroke-width="${back ? 2 : 3}" fill="none" stroke-linecap="round"/>`;
    fronds.push(`<g opacity="${back ? 0.7 : 1}">${leaves}${rib}</g>`);
  });
  // back fronds first
  const ordered = [...fronds.slice(7), ...fronds.slice(0, 7)];
  return svg(500, 640, "", ordered.join("\n"), ` preserveAspectRatio="xMinYMin meet"`);
}

/* ───────────── bottom corner: balustrade post with urn and flowers ───────────── */

function flower(x: number, y: number, r: number, tone: string, center: string) {
  let out = "";
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    out += `<circle cx="${r2(x + Math.cos(a) * r * 0.5)}" cy="${r2(y + Math.sin(a) * r * 0.42)}" r="${r2(r * 0.52)}" fill="${tone}"/>`;
  }
  return out + `<circle cx="${r2(x)}" cy="${r2(y)}" r="${r2(r * 0.3)}" fill="${center}"/>`;
}

/** Left corner (400 × 520): stone post with urn, balusters running inward, flowers. Mirror for the right. */
export function buildRivieraCorner() {
  const rand = seededRandom(909);
  const p: string[] = [];
  // balusters + rail running to the right edge
  let bal = "";
  for (let x = 130; x < 420; x += 34) {
    bal += `<path d="M${x} 520 L${x} 470 C ${x - 9} 462 ${x - 9} 446 ${x} 438 C ${x - 6} 428 ${x - 6} 418 ${x} 412 L${x + 18} 412 C ${x + 24} 418 ${x + 24} 428 ${x + 18} 438 C ${x + 27} 446 ${x + 27} 462 ${x + 18} 470 L${x + 18} 520 Z" fill="url(#stone)"/>`;
  }
  p.push(bal);
  p.push(`<rect x="110" y="398" width="320" height="16" fill="url(#stone)"/><rect x="110" y="398" width="320" height="3" fill="#fffaf0" opacity=".6"/>`);
  // post
  p.push(`<rect x="10" y="300" width="120" height="230" fill="url(#stoneDark)"/>`);
  p.push(`<rect x="0" y="286" width="140" height="22" fill="url(#stone)"/><rect x="4" y="276" width="132" height="12" fill="url(#stone)"/>`);
  p.push(`<rect x="26" y="330" width="88" height="160" fill="none" stroke="#cdbb9c" stroke-width="3" opacity=".7"/>`);
  // urn
  p.push(`<path d="M46 276 L94 276 L88 266 L52 266 Z" fill="url(#stoneDark)"/>`);
  p.push(`<path d="M60 266 L80 266 L78 250 L62 250 Z" fill="url(#stone)"/>`);
  p.push(`<path d="M24 204 L116 204 C 114 232 96 250 70 252 C 44 250 26 232 24 204 Z" fill="url(#stone)"/>`);
  p.push(`<rect x="20" y="198" width="100" height="8" rx="3" fill="url(#stoneDark)"/>`);
  // foliage spilling from the urn + bushes at the base
  let leaves = "";
  for (let i = 0; i < 40; i++) {
    const cx = r2(10 + rand() * 140);
    const cy = r2(150 + rand() * 70);
    leaves += `<ellipse cx="${cx}" cy="${cy}" rx="${r2(10 + rand() * 12)}" ry="${r2(5 + rand() * 6)}" fill="${["#6d7a48", "#87925c", "#5b6840", "#a2a76f"][Math.floor(rand() * 4)]}" transform="rotate(${r2(rand() * 180)} ${cx} ${cy})"/>`;
  }
  for (let i = 0; i < 16; i++) {
    const cx = r2(110 + rand() * 30);
    const cy = r2(200 + rand() * 120);
    leaves += `<ellipse cx="${cx}" cy="${cy}" rx="${r2(5 + rand() * 5)}" ry="${r2(3 + rand() * 3)}" fill="#7d8a52" transform="rotate(${r2(40 + rand() * 60)} ${cx} ${cy})"/>`;
  }
  p.push(leaves);
  let flowers = "";
  for (let i = 0; i < 16; i++) {
    const t = rand();
    flowers += flower(20 + rand() * 120, 150 + rand() * 66, 8 + rand() * 7, t < 0.5 ? "#fbf6ec" : t < 0.8 ? "#f2d3c3" : "#e8b9a4", "#d9b35d");
  }
  for (let i = 0; i < 5; i++) flowers += flower(118 + rand() * 20, 220 + rand() * 90, 5 + rand() * 3, "#fbf6ec", "#d9b35d");
  p.push(flowers);
  // shrubs at the base
  let base = "";
  for (let i = 0; i < 10; i++) base += bush(rand() * 260, 530, 18 + rand() * 16, rand);
  for (let i = 0; i < 8; i++) base += flower(rand() * 250, 500 + rand() * 20, 6 + rand() * 4, rand() < 0.5 ? "#fbf6ec" : "#f2d3c3", "#d9b35d");
  p.push(base);

  const defs = `
<linearGradient id="stone" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e9dcc2"/><stop offset=".5" stop-color="#f6eedd"/><stop offset="1" stop-color="#d8c6a5"/></linearGradient>
<linearGradient id="stoneDark" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ddcdaf"/><stop offset=".55" stop-color="#ece1cb"/><stop offset="1" stop-color="#c9b48f"/></linearGradient>
${PAPER_GRAIN}`;
  return svg(400, 540, defs, p.join("\n"), ` preserveAspectRatio="xMinYMax meet"`);
}
