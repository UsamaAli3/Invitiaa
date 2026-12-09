"use client";

import { motion } from "motion/react";
import { namesInOrder } from "@/lib/couple";
import { memo, useState } from "react";
import { ENV_H, FLAP_SIDE_Y, V_Y } from "@/lib/envelope-geometry";
import { SCENE_URLS } from "@/lib/scene-urls";
import type { InvitationData } from "@/lib/types";
import { T, useLang } from "./lang";
import { WaxSeal } from "./WaxSeal";

/*
 * The paper art (embossed floral pattern, grain, vignette, ribbon, shadows) is
 * prerendered as static SVG images — see lib/envelope-paper.ts — so the browser
 * rasterises those filters once instead of on every animation frame.
 */
const W = 360;
const H = ENV_H;

/** Envelope body (the paper behind the flap) */
const EnvelopeBody = memo(function EnvelopeBody() {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- static vector art
    <img
      src={SCENE_URLS.envelopeBody}
      alt=""
      aria-hidden="true"
      fetchPriority="high"
      className="absolute inset-0 h-full w-full object-cover select-none"
      draggable={false}
    />
  );
});

/** Top flap: front face image; back face is the inside of the flap. */
const EnvelopeFlap = memo(function EnvelopeFlap() {
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element -- static vector art */}
      <img
        src={SCENE_URLS.envelopeFlap}
        alt=""
        aria-hidden="true"
        fetchPriority="high"
        className="absolute inset-0 h-full w-full object-cover select-none backface-hidden"
        draggable={false}
      />
      <svg
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full backface-hidden transform-[rotateX(180deg)]"
        aria-hidden="true"
      >
        <path d={`M0 ${H} H${W} V${H - FLAP_SIDE_Y} L${W / 2} ${H - V_Y} L0 ${H - FLAP_SIDE_Y} Z`} fill="#eadfca" />
      </svg>
    </>
  );
});

type Phase = "closed" | "opening";

export function Envelope({
  data,
  onOpenStart,
  onOpened,
}: {
  data: InvitationData;
  onOpenStart?: () => void;
  onOpened: () => void;
}) {
  const { u } = useLang();
  const [phase, setPhase] = useState<Phase>("closed");
  const opening = phase === "opening";

  const open = () => {
    if (opening) return;
    setPhase("opening");
    onOpenStart?.();
  };

  return (
    <motion.div
      className="fixed inset-0 z-[60] flex items-center justify-center overflow-hidden"
      style={{ background: "radial-gradient(ellipse at 50% 40%, #3a2a20 0%, #241812 55%, #140c08 100%)" }}
      initial={{ opacity: 1 }}
      animate={{ opacity: opening ? 0 : 1 }}
      transition={{ delay: opening ? 1.6 : 0, duration: 0.5, ease: "easeInOut" }}
      onAnimationComplete={() => {
        if (opening) onOpened();
      }}
    >
      <motion.div
        className="env-enter env-card relative"
        style={{
          perspective: "1600px",
          containerType: "inline-size",
        }}
        // Entrance is a CSS animation (env-enter) so the card is painted on first load
        // without waiting for JavaScript — keeps LCP fast.
        initial={false}
        animate={{ scale: opening ? 1.04 : 1 }}
        transition={{ delay: opening ? 1.15 : 0, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      >
        {/* paper body */}
        <div className="env-radius absolute inset-0 overflow-hidden rounded-[22px] shadow-[0_40px_80px_-20px_rgb(0_0_0/0.65),0_12px_24px_-8px_rgb(0_0_0/0.45)]">
          <EnvelopeBody />

          {/* names revealed under the flap */}
          <motion.div
            className="absolute inset-x-0 top-[17%] flex flex-col items-center px-[8cqw] text-center"
            initial={false}
            animate={opening ? { opacity: 1, y: 0, filter: "blur(0px)" } : { opacity: 0, y: 12, filter: "blur(6px)" }}
            transition={{ delay: opening ? 0.85 : 0, duration: 0.7, ease: "easeOut" }}
            aria-hidden={!opening}
          >
            <span className="font-script text-[15cqw] leading-tight">
              <T v={namesInOrder(data)[0]} className="text-shimmer" />
            </span>
            <span className="font-script text-gold-deep text-[8cqw] leading-none">
              <T k="and" />
            </span>
            <span className="font-script text-[15cqw] leading-tight">
              <T v={namesInOrder(data)[1]} className="text-shimmer" />
            </span>
            <span className="mt-[3cqw] font-display tracking-[0.25em] text-muted text-[4.2cqw]">
              <T v={data.mainDateLabel} />
            </span>
          </motion.div>

          {/* invite line near the bottom */}
          <div className="absolute inset-x-0 bottom-[11%] flex flex-col items-center gap-[3cqw] px-6 text-center">
            <p className="font-script emboss-text text-[11cqw] leading-tight">
              <T k="youAreInvited" />
            </p>
            <motion.p
              className="soft-pulse font-body text-[3.4cqw] uppercase tracking-[0.3em] text-muted"
              animate={{ opacity: opening ? 0 : 1 }}
              transition={{ duration: 0.3 }}
            >
              <T k="tapSeal" />
            </motion.p>
          </div>
        </div>

        {/* flap (3D rotate on the top hinge) */}
        <motion.div
          className="env-radius pointer-events-none absolute inset-0 overflow-hidden rounded-[22px]"
          style={{ transformOrigin: "50% 0%", zIndex: 3 }}
          initial={false}
          animate={{ rotateX: opening ? 178 : 0 }}
          transition={{ delay: opening ? 0.2 : 0, duration: 1.1, ease: [0.65, 0, 0.35, 1] }}
        >
          <EnvelopeFlap />
        </motion.div>

        {/* wax seal on the V point */}
        <div
          className="absolute z-[4] -translate-x-1/2 -translate-y-1/2"
          style={{ left: "50%", top: `${(V_Y / H) * 100}%`, width: "31%", aspectRatio: "1" }}
        >
          <span aria-hidden="true" className="seal-pulse pointer-events-none absolute inset-[6%] rounded-full border-2 border-gold-light/80" />
          <motion.button
            type="button"
            onClick={open}
            disabled={opening}
            aria-label={`${data.monogram} — ${u("sealAria")}`}
            className="relative block h-full w-full cursor-pointer rounded-full"
            initial={{ scale: 0, rotate: -25, opacity: 0 }}
            animate={opening ? { scale: 1.25, y: -40, opacity: 0, rotate: 0 } : { scale: 1, rotate: 0, opacity: 1, y: 0 }}
            transition={
              opening
                ? { duration: 0.45, ease: "easeIn" }
                : { type: "spring", stiffness: 260, damping: 16, delay: 0.45 }
            }
            whileHover={opening ? undefined : { scale: 1.05 }}
            whileTap={opening ? undefined : { scale: 0.95 }}
          >
            <WaxSeal monogram={data.monogram} />
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
}
