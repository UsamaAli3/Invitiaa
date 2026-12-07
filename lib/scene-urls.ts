/** URLs of the prerendered template art (see app/scene/[variant]/route.ts).
 *  Bump the version whenever the art changes: the files are cached immutably. */
const V = 7;
export const SCENE_URLS = {
  gardenPortrait: `/scene/garden-portrait.svg?v=${V}`,
  gardenMedium: `/scene/garden-medium.svg?v=${V}`,
  gardenLandscape: `/scene/garden-landscape.svg?v=${V}`,
  rivieraBackPortrait: `/scene/riviera-back-portrait.svg?v=${V}`,
  rivieraBackLandscape: `/scene/riviera-back-landscape.svg?v=${V}`,
  rivieraPalmA: `/scene/riviera-palm-a.svg?v=${V}`,
  rivieraPalmB: `/scene/riviera-palm-b.svg?v=${V}`,
  rivieraCorner: `/scene/riviera-corner.svg?v=${V}`,
  envelopeBody: `/scene/envelope-body.svg?v=${V}`,
  envelopeFlap: `/scene/envelope-flap.svg?v=${V}`,
} as const;

/** Garden composition by viewport aspect ratio: portrait < 4:5 ≤ medium < 3:2 ≤ landscape. */
export const MEDIUM_SCENE_MEDIA = "(min-aspect-ratio: 4/5)";
export const WIDE_SCENE_MEDIA = "(min-aspect-ratio: 3/2)";

export function gardenUrlForViewport(): string {
  if (window.matchMedia(WIDE_SCENE_MEDIA).matches) return SCENE_URLS.gardenLandscape;
  if (window.matchMedia(MEDIUM_SCENE_MEDIA).matches) return SCENE_URLS.gardenMedium;
  return SCENE_URLS.gardenPortrait;
}

/** Riviera hero: landscape back layer from 1:1 upwards, portrait below. */
export const RIVIERA_WIDE_MEDIA = "(min-aspect-ratio: 1/1)";

/** URLs of the Riviera hero layers needed for this viewport (for prefetching). */
export function rivieraUrlsForViewport(): string[] {
  const back = window.matchMedia(RIVIERA_WIDE_MEDIA).matches ? SCENE_URLS.rivieraBackLandscape : SCENE_URLS.rivieraBackPortrait;
  return [back, SCENE_URLS.rivieraPalmA, SCENE_URLS.rivieraPalmB, SCENE_URLS.rivieraCorner];
}
