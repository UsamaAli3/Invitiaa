"use client";
/* eslint-disable @next/next/no-img-element -- layers are static SVG art; next/image adds nothing for vectors */

import { motion, useReducedMotion, useTransform, type MotionValue } from "motion/react";
import { memo } from "react";
import { RIVIERA_WIDE_MEDIA, SCENE_URLS } from "@/lib/scene-urls";

/*
 * Layered Riviera background. Every layer is a static image (lib/riviera-scene.ts)
 * animated with transform/opacity only, so motion stays smooth on phones:
 *  - back: slow settle-in zoom, then parallax on scroll
 *  - palms: ease in from the corners, then a gentle continuous sway (CSS)
 *  - balustrade corners: rise in, move a little faster than the page on scroll
 *  - sea glints + gliding birds: tiny CSS loops
 */

const EASE = [0.16, 1, 0.3, 1] as const;

const GLINTS = [
  [18, 70, 0], [34, 73, 1.1], [52, 69.5, 2.3], [63, 75, 0.6], [77, 71, 1.7],
  [44, 78, 2.9], [27, 80, 0.4], [70, 82, 2.1], [56, 86, 1.3], [12, 76, 3.2],
] as const;

const BIRDS = [
  { top: "14%", dur: 46, delay: -8, scale: 1 },
  { top: "19%", dur: 58, delay: -30, scale: 0.75 },
  { top: "11%", dur: 64, delay: -48, scale: 0.6 },
];

function Bird() {
  return (
    <svg viewBox="0 0 24 10" className="bird-flap block h-2.5 w-6" aria-hidden="true">
      <path d="M1 6 C 5 1 9 2 12 6 C 15 2 19 1 23 6" fill="none" stroke="#7d6e58" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

function RivieraSceneLayers({ started, progress }: { started: boolean; progress: MotionValue<number> }) {
  const reduce = useReducedMotion();
  const backY = useTransform(progress, [0, 1], ["0%", reduce ? "0%" : "14%"]);
  const palmY = useTransform(progress, [0, 1], [0, reduce ? 0 : -110]);
  const cornerY = useTransform(progress, [0, 1], [0, reduce ? 0 : -60]);

  return (
    // The artwork never mirrors: lay it out LTR even on Urdu pages.
    <div dir="ltr" className="absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
      {/* sky, sea, coast */}
      <motion.div className="absolute inset-x-0 -top-[3%] h-[106%]" style={{ y: backY }}>
        <motion.picture
          className="absolute inset-0 block"
          initial={{ scale: 1.12, opacity: 0.6 }}
          animate={started ? { scale: 1, opacity: 1 } : { scale: 1.12, opacity: 0.6 }}
          transition={{ duration: 3.4, ease: EASE }}
        >
          <source media={RIVIERA_WIDE_MEDIA} srcSet={SCENE_URLS.rivieraBackLandscape} />
          <img
            src={SCENE_URLS.rivieraBackPortrait}
            alt=""
            fetchPriority="high"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover"
          />
        </motion.picture>

        {/* glints on the water */}
        {GLINTS.map(([x, y, d], i) => (
          <span
            key={i}
            className="sea-glint absolute h-[1.5px] w-4 rounded-full bg-white/60"
            style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${d}s` }}
          />
        ))}
      </motion.div>

      {/* birds gliding across the sky */}
      {started &&
        BIRDS.map((b, i) => (
          <span
            key={i}
            className="bird-glide absolute start-0"
            style={{ top: b.top, animationDuration: `${b.dur}s`, animationDelay: `${b.delay}s`, scale: b.scale }}
          >
            <Bird />
          </span>
        ))}

      {/* palm fronds, top corners */}
      <motion.div className="absolute inset-x-0 top-0" style={{ y: palmY }}>
        <motion.div
          className="absolute -start-[6%] -top-[7%] w-[min(54vw,560px)] [@media(min-aspect-ratio:1/1)]:w-[min(42vw,620px)]"
          initial={{ x: "-18%", y: "-10%", rotate: -8, opacity: 0 }}
          animate={started ? { x: 0, y: 0, rotate: 0, opacity: 1 } : undefined}
          transition={{ duration: 2.4, ease: EASE, delay: 0.1 }}
          style={{ transformOrigin: "0% 0%" }}
        >
          <img src={SCENE_URLS.rivieraPalmA} alt="" className="palm-sway block w-full origin-top-left" decoding="async" />
        </motion.div>
        <motion.div
          className="absolute -end-[6%] -top-[8%] w-[min(50vw,520px)] [@media(min-aspect-ratio:1/1)]:w-[min(40vw,600px)]"
          initial={{ x: "18%", y: "-10%", rotate: 8, opacity: 0 }}
          animate={started ? { x: 0, y: 0, rotate: 0, opacity: 1 } : undefined}
          transition={{ duration: 2.4, ease: EASE, delay: 0.25 }}
          style={{ transformOrigin: "100% 0%" }}
        >
          <div className="-scale-x-100">
            <img
              src={SCENE_URLS.rivieraPalmB}
              alt=""
              className="palm-sway palm-sway-alt block w-full origin-top-left"
              decoding="async"
            />
          </div>
        </motion.div>
      </motion.div>

      {/* balustrade corners */}
      <motion.div className="absolute inset-x-0 bottom-0" style={{ y: cornerY }}>
        <motion.div
          className="absolute -start-[2%] bottom-0 w-[min(44vw,360px)] [@media(min-aspect-ratio:1/1)]:w-[min(26vw,400px)]"
          initial={{ y: 60, opacity: 0 }}
          animate={started ? { y: 0, opacity: 1 } : undefined}
          transition={{ duration: 2, ease: EASE, delay: 0.35 }}
        >
          <img src={SCENE_URLS.rivieraCorner} alt="" className="block w-full" decoding="async" />
        </motion.div>
        <motion.div
          className="absolute -end-[2%] bottom-0 w-[min(44vw,360px)] [@media(min-aspect-ratio:1/1)]:w-[min(26vw,400px)]"
          initial={{ y: 60, opacity: 0 }}
          animate={started ? { y: 0, opacity: 1 } : undefined}
          transition={{ duration: 2, ease: EASE, delay: 0.45 }}
        >
          <img src={SCENE_URLS.rivieraCorner} alt="" className="block w-full -scale-x-100" decoding="async" />
        </motion.div>
      </motion.div>

      {/* soft light behind the text so it reads on any crop */}
      <div
        className="absolute inset-x-0 top-[12%] h-[48%]"
        style={{ background: "radial-gradient(ellipse 55% 50% at 50% 50%, rgb(248 242 230 / 0.75), rgb(248 242 230 / 0) 70%)" }}
      />
    </div>
  );
}

export const RivieraScene = memo(RivieraSceneLayers);
