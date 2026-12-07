import { memo } from "react";
import {
  BLOSSOM_TONES,
  BLOSSOMS,
  BRANCH_PATHS,
  LANTERNS,
  SCENE_LAYOUTS,
  viewBoxOf,
  WATER_PATHS,
  type SceneVariant,
} from "@/lib/garden-scene";
import { MEDIUM_SCENE_MEDIA, SCENE_URLS, WIDE_SCENE_MEDIA } from "@/lib/scene-urls";

/*
 * Mughal water garden at golden hour.
 * The static layers are a prerendered SVG image (see app/scene/[variant]/route.ts),
 * so thousands of decorative shapes stay out of the DOM and are rasterised once.
 * Only the moving parts are inline: the blossom branches with lanterns (each whole
 * <svg> sways, which the compositor handles) and the fountain jets (dash-offset loop).
 * Overlays use the same viewBox + "slice" as the image's object-fit: cover, so they line up.
 */

// Must mirror the media queries in lib/scene-urls.ts
const showOn: Record<SceneVariant, string> = {
  portrait: "[@media(min-aspect-ratio:4/5)]:hidden",
  medium: "hidden [@media(min-aspect-ratio:4/5)]:block [@media(min-aspect-ratio:3/2)]:hidden",
  landscape: "hidden [@media(min-aspect-ratio:3/2)]:block",
};

function SharedDefs() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
      <defs>
        {BLOSSOM_TONES.map((tone, i) => (
          <symbol id={`gs-bl-${i}`} key={tone} overflow="visible">
            {[0, 72, 144, 216, 288].map((a) => (
              <ellipse key={a} cx="0" cy="-4.6" rx="3.7" ry="4.6" fill={tone} transform={`rotate(${a})`} />
            ))}
            <circle r="1.8" fill="#d9a441" />
            <circle r="0.7" fill="#a8833f" />
          </symbol>
        ))}
        <radialGradient id="gs-lantern-glow">
          <stop offset="0" stopColor="#ffe2a0" stopOpacity="0.9" />
          <stop offset="0.45" stopColor="#ffd27a" stopOpacity="0.35" />
          <stop offset="1" stopColor="#ffd27a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="gs-lantern-glass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff3cf" />
          <stop offset="1" stopColor="#f2bd62" />
        </linearGradient>
        <linearGradient id="gs-brass" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8a6524" />
          <stop offset="0.5" stopColor="#d6b46a" />
          <stop offset="1" stopColor="#8a6524" />
        </linearGradient>
        <symbol id="gs-lantern" overflow="visible">
          <circle cx="0" cy="22" r="30" fill="url(#gs-lantern-glow)" className="lantern-glow" />
          <path d="M-5 4 L5 4 L7 9 L-7 9 Z" fill="url(#gs-brass)" />
          <path d="M-7 9 L7 9 L9 30 L-9 30 Z" fill="url(#gs-lantern-glass)" stroke="url(#gs-brass)" strokeWidth="1.2" />
          <path d="M0 9 V30 M-4 9 L-5 30 M4 9 L5 30" stroke="#a8833f" strokeWidth="0.6" opacity="0.6" />
          <path d="M-10 30 L10 30 L7 35 L-7 35 Z" fill="url(#gs-brass)" />
          <circle cx="0" cy="38" r="1.6" fill="#a8833f" />
          <circle cx="0" cy="1.5" r="2.4" fill="none" stroke="#a8833f" strokeWidth="1" />
        </symbol>
      </defs>
    </svg>
  );
}

function Branch() {
  return (
    <>
      {LANTERNS.map(([x, y, len]) => (
        <g key={`l${x}`}>
          <path d={`M${x} ${y} V${y + len}`} stroke="#6b4f2e" strokeWidth="0.8" />
          <use href="#gs-lantern" transform={`translate(${x} ${y + len})`} />
        </g>
      ))}
      <g fill="none" stroke="#4a3528" strokeLinecap="round">
        {BRANCH_PATHS.map(([d, w]) => (
          <path key={d} d={d} strokeWidth={w} />
        ))}
      </g>
      {BLOSSOMS.map((b, i) => (
        <use key={i} href={`#gs-bl-${b.tone}`} transform={`translate(${b.x} ${b.y}) rotate(${b.rot}) scale(${b.s})`} />
      ))}
    </>
  );
}

function Overlays({ variant }: { variant: SceneVariant }) {
  const l = SCENE_LAYOUTS[variant];
  const common = `absolute inset-0 h-full w-full ${showOn[variant]}`;
  return (
    <>
      <svg viewBox={viewBoxOf(l)} preserveAspectRatio="xMidYMid slice" className={common} aria-hidden="true" focusable="false">
        <g fill="none" stroke="#ffffff" strokeLinecap="round" strokeOpacity="0.9">
          {WATER_PATHS.map(([d, w]) => (
            <path key={d} className="water-flow" d={d} strokeWidth={w} />
          ))}
        </g>
      </svg>
      {l.branches.map((t, i) => (
        <svg
          key={i}
          viewBox={viewBoxOf(l)}
          preserveAspectRatio="xMidYMid slice"
          className={`branch-sway ${common}`}
          style={{ transformOrigin: i === 0 ? "0% 0%" : "100% 0%", animationDelay: i === 0 ? undefined : "-5s" }}
          aria-hidden="true"
          focusable="false"
        >
          <g transform={t}>
            <Branch />
          </g>
        </svg>
      ))}
    </>
  );
}

function GardenSceneLayers() {
  return (
    <div className="absolute inset-0" aria-hidden="true">
      <picture>
        <source media={WIDE_SCENE_MEDIA} srcSet={SCENE_URLS.gardenLandscape} />
        <source media={MEDIUM_SCENE_MEDIA} srcSet={SCENE_URLS.gardenMedium} />
        <img
          src={SCENE_URLS.gardenPortrait}
          alt=""
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
        />
      </picture>
      <SharedDefs />
      <Overlays variant="portrait" />
      <Overlays variant="medium" />
      <Overlays variant="landscape" />
    </div>
  );
}

export const GardenScene = memo(GardenSceneLayers);
