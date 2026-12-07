import { buildEnvelopeBodySvg, buildEnvelopeFlapSvg } from "@/lib/envelope-paper";
import { buildGardenSvg } from "@/lib/garden-scene";
import { buildRivieraBack, buildRivieraCorner, buildRivieraPalm } from "@/lib/riviera-scene";

/**
 * Static template art, prerendered at build time and cached immutably:
 *   /scene/garden-portrait.svg, /scene/garden-medium.svg, /scene/garden-landscape.svg,
 *   /scene/envelope-body.svg,   /scene/envelope-flap.svg
 * Serving these as images (instead of inline SVG) keeps thousands of decorative
 * nodes out of the DOM and lets the browser rasterise filters once.
 */
const FILES: Record<string, () => string> = {
  "garden-portrait.svg": () => buildGardenSvg("portrait"),
  "garden-medium.svg": () => buildGardenSvg("medium"),
  "garden-landscape.svg": () => buildGardenSvg("landscape"),
  "riviera-back-portrait.svg": () => buildRivieraBack("portrait"),
  "riviera-back-landscape.svg": () => buildRivieraBack("landscape"),
  "riviera-palm-a.svg": () => buildRivieraPalm(11),
  "riviera-palm-b.svg": () => buildRivieraPalm(23),
  "riviera-corner.svg": buildRivieraCorner,
  "envelope-body.svg": buildEnvelopeBodySvg,
  "envelope-flap.svg": buildEnvelopeFlapSvg,
};

export function generateStaticParams() {
  return Object.keys(FILES).map((variant) => ({ variant }));
}

export async function GET(_req: Request, ctx: RouteContext<"/scene/[variant]">) {
  const { variant } = await ctx.params;
  const build = FILES[variant];
  if (!build) return new Response("Not found", { status: 404 });
  return new Response(build(), {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
