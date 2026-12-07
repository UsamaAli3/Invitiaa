import { r2, seededRandom } from "./seeded-random";

/*
 * Envelope paper art (360 × 760), built as static SVG files so the embossed
 * pattern, grain filter and shadows are rasterised once by the browser instead
 * of being re-filtered on every animation frame.
 * Served by app/scene/[variant]/route.ts as /scene/envelope-body.svg and /scene/envelope-flap.svg.
 */

import { ENV_H, ENV_W, FLAP_SIDE_Y, V_Y } from "./envelope-geometry";

const W = ENV_W;
const H = ENV_H;
const FLAP_PATH = `M0 0 H${W} V${FLAP_SIDE_Y} L${W / 2} ${V_Y} L0 ${FLAP_SIDE_Y} Z`;
const V_EDGE = `M-4 ${FLAP_SIDE_Y - 2} L${W / 2} ${V_Y} L${W + 4} ${FLAP_SIDE_Y - 2}`;

/* Embossed floral line-art motif (drawn twice: white highlight + tan shadow) */
const petal = "M0 0 C-5 -7 -5.5 -15 0 -19 C5.5 -15 5 -7 0 0";
const flower = (x: number, y: number, s: number, rot = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${[0, 72, 144, 216, 288]
    .map((a) => `<path d="${petal}" transform="rotate(${a})"/>`)
    .join("")}<circle r="3.2"/><circle r="6.5" stroke-dasharray="1 2.4"/></g>`;
const leaf = (x: number, y: number, rot: number, s = 1) =>
  `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path d="M0 0 C5 -6 13 -7 19 -4 C14 2 6 4 0 0 Z"/><path d="M2 -0.6 L15 -3.6"/></g>`;

const MOTIF = `<g id="motif">
<path d="M-4 112 C18 96 26 70 30 50"/><path d="M30 50 C40 70 66 62 80 82 S102 116 124 104"/>
<path d="M58 0 C62 14 76 20 90 28"/><path d="M90 28 C100 34 104 44 102 56"/>
${flower(30, 30, 1, 10)}${flower(92, 98, 0.72, -12)}${flower(102, 60, 0.45, 30)}
<path d="M90 28 c-2 -5 0 -9 4 -10 c2 4 1 8 -4 10z"/><path d="M12 98 c-5 -1 -8 -5 -7 -9 c4 0 8 3 7 9z"/>
${leaf(44, 64, -20)}${leaf(64, 70, 160, 0.9)}${leaf(16, 84, -70, 0.8)}${leaf(110, 108, 200, 0.8)}${leaf(70, 14, 20, 0.75)}
<circle cx="60" cy="40" r="1.2"/><circle cx="112" cy="20" r="1"/><circle cx="8" cy="40" r="1"/>
</g>`;

/* Paper grain: a seeded speckle tile (much cheaper to rasterise than feTurbulence). */
const GRAIN_PATTERN = (() => {
  const rand = seededRandom(31);
  let dots = "";
  for (let i = 0; i < 140; i++) {
    const dark = rand() < 0.6;
    dots += `<rect x="${r2(rand() * 48)}" y="${r2(rand() * 48)}" width="${r2(0.6 + rand() * 0.8)}" height="${r2(0.6 + rand() * 0.8)}" fill="${dark ? "#735a33" : "#fff"}" opacity="${r2(0.25 + rand() * 0.5)}"/>`;
  }
  return `<pattern id="grain" width="48" height="48" patternUnits="userSpaceOnUse">${dots}</pattern>`;
})();

const PAPER_DEFS = `
<linearGradient id="paper" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#fbf7ef"/><stop offset=".55" stop-color="#f2e9d9"/><stop offset="1" stop-color="#f7f0e4"/></linearGradient>
<radialGradient id="vignette" cx=".5" cy=".45" r=".75"><stop offset=".6" stop-color="#8a6a3a" stop-opacity="0"/><stop offset="1" stop-color="#8a6a3a" stop-opacity=".2"/></radialGradient>
<pattern id="hi" width="120" height="120" patternUnits="userSpaceOnUse"><use href="#motif" stroke="#fff" stroke-opacity=".95" fill="none" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/></pattern>
<pattern id="lo" width="120" height="120" patternUnits="userSpaceOnUse"><use href="#motif" stroke="#a8916a" stroke-opacity=".3" fill="none" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/></pattern>
${GRAIN_PATTERN}`;

const PAPER_LAYERS = `
<rect width="${W}" height="${H}" fill="url(#paper)"/>
<rect x="1" y="1" width="${W}" height="${H}" fill="url(#lo)"/>
<rect x="-1" y="-1" width="${W}" height="${H}" fill="url(#hi)"/>
<rect width="${W}" height="${H}" fill="url(#grain)" opacity=".35"/>
<rect width="${W}" height="${H}" fill="url(#vignette)"/>`;

const svg = (body: string, extra = "") =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W * 2}" height="${H * 2}" preserveAspectRatio="xMidYMid slice"${extra}>${body}</svg>`;

/** Envelope body: embossed paper + faint folds of the lower pocket. */
export function buildEnvelopeBodySvg() {
  return svg(`<defs>${MOTIF}${PAPER_DEFS}</defs>${PAPER_LAYERS}
<path d="M0 ${H} L${W / 2} 470 L${W} ${H}" fill="none" stroke="#a8916a" stroke-opacity=".18" stroke-width="1.2"/>
<path d="M0 ${H - 1.5} L${W / 2} 471.5 L${W} ${H - 1.5}" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1"/>`);
}

/** Top flap: same paper clipped to a V, drop shadow, cream ribbon with highlight. */
export function buildEnvelopeFlapSvg() {
  return svg(`<defs>${MOTIF}${PAPER_DEFS}
<clipPath id="flapClip"><path d="${FLAP_PATH}"/></clipPath>
<filter id="flapShadow" x="-10%" y="-10%" width="120%" height="140%"><feDropShadow dx="0" dy="8" stdDeviation="8" flood-color="#5b4325" flood-opacity=".38"/></filter>
<filter id="ribbonShadow" x="-10%" y="-10%" width="120%" height="140%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#5b4325" flood-opacity=".3"/></filter>
</defs>
<path d="${FLAP_PATH}" fill="#f6efe2" filter="url(#flapShadow)"/>
<g clip-path="url(#flapClip)">${PAPER_LAYERS}<rect width="${W}" height="${V_Y}" fill="#fff" opacity=".12"/></g>
<g filter="url(#ribbonShadow)"><path d="${V_EDGE}" fill="none" stroke="#ece0c7" stroke-width="16"/></g>
<path d="${V_EDGE}" fill="none" stroke="#d9c7a2" stroke-width=".8" transform="translate(0 7.5)"/>
<path d="${V_EDGE}" fill="none" stroke="#fffaf0" stroke-width="1.2" stroke-opacity=".95" transform="translate(0 -5)"/>`);
}
