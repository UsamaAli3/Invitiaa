"use client";

import {
  motion,
  MotionConfig,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import Link from "next/link";
import { namesInOrder } from "@/lib/couple";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { ENV_H, ENV_W, V_Y } from "@/lib/envelope-geometry";
import { SCENE_URLS } from "@/lib/scene-urls";
import type { InvitationData, Localized } from "@/lib/types";
import { LangProvider, T, useLang } from "./lang";
import { LanguageToggle } from "./LanguageToggle";
import { WaxSeal } from "./WaxSeal";

/*
 * Exploded view of the Blossom Seal envelope, driven by scroll (scrolling up plays it backwards).
 *
 *   0.00–0.20  assembled, front view → tilts into a 3/4 view
 *   0.18–0.48  explodes: seal lifts, flap lifts, card slides out and floats between them
 *   0.48–0.58  hold, every part labelled
 *   0.58–0.86  reassembles in sequence: card tucks back in, flap closes, seal stamps down
 *   0.86–0.97  tilts back to the front view: the exact starting composition
 *
 * Everything animates transform/opacity only.
 */

const TILT_X = 56; // deg, scene rotateX at full tilt
const TILT_Z = -32; // deg, scene rotateZ at full tilt

const COPY = {
  title: { en: "Anatomy of an invitation", ur: "ایک دعوت نامے کی بناوٹ" },
  intro: {
    en: "Scroll to take the envelope apart, layer by layer, and watch it come back together.",
    ur: "اسکرول کریں اور دیکھیں لفافہ تہہ در تہہ کیسے کھلتا اور پھر جڑتا ہے۔",
  },
  scroll: { en: "Scroll", ur: "اسکرول کریں" },
  open: { en: "Open the invitation", ur: "دعوت نامہ کھولیں" },
  again: { en: "Scroll up to replay", ur: "دوبارہ دیکھنے کے لیے اوپر اسکرول کریں" },
  steps: [
    { at: 0, text: { en: "Sealed with love", ur: "محبت سے مہر بند" } },
    { at: 0.17, text: { en: "Taking it apart", ur: "تہہ در تہہ کھلتے ہوئے" } },
    { at: 0.48, text: { en: "Every layer, crafted", ur: "ہر تہہ محبت سے تیار" } },
    { at: 0.58, text: { en: "Coming together", ur: "دوبارہ جڑتے ہوئے" } },
    { at: 0.86, text: { en: "Ready to send", ur: "بھیجنے کے لیے تیار" } },
  ],
  parts: {
    seal: { en: "Wax seal", ur: "موم کی مہر" },
    flap: { en: "Flap", ur: "فلیپ" },
    card: { en: "Invitation card", ur: "دعوتی کارڈ" },
    body: { en: "Envelope", ur: "لفافہ" },
  },
} satisfies Record<string, unknown>;

/** Label that always faces the camera: undoes the scene's rotateX(a) rotateZ(b) with rotateZ(-b) rotateX(-a). */
function PartLabel({
  tiltX,
  tiltZ,
  opacity,
  text,
  sub,
  top = "50%",
}: {
  tiltX: MotionValue<number>;
  tiltZ: MotionValue<number>;
  opacity: MotionValue<number>;
  text: Localized;
  sub?: ReactNode;
  top?: string;
}) {
  const transform = useTransform(() => `translateY(-50%) rotateZ(${-tiltZ.get()}deg) rotateX(${-tiltX.get()}deg)`);
  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none absolute start-full flex items-center"
      style={{ top, opacity, transform, transformOrigin: "0% 50%", transformStyle: "preserve-3d" }}
    >
      <span className="h-px w-[clamp(1.5rem,6vw,4rem)] bg-gradient-to-r from-gold-light/0 to-gold-light rtl:bg-gradient-to-l" />
      <span className="ms-1 size-1.5 shrink-0 rounded-full bg-gold-light" />
      <span className="ms-2 whitespace-nowrap">
        <span className="block font-display text-[clamp(0.8rem,2.2vw,1.05rem)] tracking-[0.12em] text-gold-light">
          <T v={text} />
        </span>
        {sub && <span className="block text-[0.7rem] tracking-[0.2em] text-[#d9c9a8]/70 uppercase">{sub}</span>}
      </span>
    </motion.div>
  );
}

function Scene({ data, progress }: { data: InvitationData; progress: MotionValue<number> }) {
  const p = progress;

  // camera: front → 3/4 view → front
  const tilt = useTransform(p, [0.05, 0.2, 0.86, 0.97], [0, 1, 1, 0]);
  const tiltX = useTransform(tilt, (t) => t * TILT_X);
  const tiltZ = useTransform(tilt, (t) => t * TILT_Z);
  // Depth offsets are designed for a 450px-tall card and scaled to the real size,
  // so the exploded stack keeps the same proportions on a phone and on desktop.
  const cardRef = useRef<HTMLDivElement>(null);
  const size = useMotionValue({ w: 213, h: 450 });
  useLayoutEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => size.set({ w: el.offsetWidth, h: el.offsetHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, [size]);
  const unit = (raw: MotionValue<number>) => () => raw.get() * (size.get().h / 450);

  // How "open" the stack is: shrink it a little and recentre it, because lifted layers rise on
  // screen and their labels stick out on the end side.
  const { dir } = useLang();
  const open = useTransform(p, [0.18, 0.4, 0.7, 0.85], [0, 1, 1, 0]);
  // narrow (phone) stages shrink a little more so the stack and its labels fit the width
  const sceneScale = useTransform(
    () => (1 - 0.14 * tilt.get()) * (1 - (size.get().w < 260 ? 0.2 : 0.1) * open.get()),
  );
  const sceneY = useTransform(() => open.get() * size.get().h * 0.16);
  const sceneX = useTransform(() => open.get() * size.get().w * -0.12 * (dir === "rtl" ? -1 : 1));

  // seal: lifts first, stamps down last (with a small press)
  const sealZRaw = useTransform(p, [0.18, 0.32, 0.76, 0.83], [3, 175, 175, 3]);
  const sealZ = useTransform(unit(sealZRaw));
  const sealScale = useTransform(p, [0.18, 0.32, 0.76, 0.81, 0.83, 0.85], [1, 1.08, 1.08, 1, 0.94, 1]);
  const sealSpin = useTransform(p, [0.18, 0.32, 0.76, 0.83], [0, -18, -18, 0]);

  // flap: lifts second, closes second-to-last
  const flapZRaw = useTransform(p, [0.24, 0.38, 0.69, 0.77], [2, 118, 118, 2]);
  const flapZ = useTransform(unit(flapZRaw));

  // card: slides out of the envelope, floats up between body and flap, then tucks back in
  const cardY = useTransform(p, [0.29, 0.37, 0.43, 0.48, 0.58, 0.63, 0.67, 0.72], [0, -112, -112, 0, 0, -112, -112, 0]);
  const cardZRaw = useTransform(p, [0.37, 0.43, 0.63, 0.67], [-2, 60, 60, -2]);
  const cardZ = useTransform(unit(cardZRaw));
  const cardYPct = useTransform(cardY, (v) => `${v}%`);

  // labels appear as each part settles and leave as reassembly starts
  const sealLabel = useTransform(p, [0.3, 0.34, 0.74, 0.77], [0, 1, 1, 0]);
  const flapLabel = useTransform(p, [0.36, 0.4, 0.67, 0.7], [0, 1, 1, 0]);
  const cardLabel = useTransform(p, [0.46, 0.5, 0.58, 0.61], [0, 1, 1, 0]);
  const bodyLabel = useTransform(p, [0.4, 0.45, 0.6, 0.64], [0, 1, 1, 0]);

  // soft shadow under the stack grows as it opens
  const shadowOpacity = useTransform(p, [0.18, 0.4, 0.7, 0.85], [0.35, 0.6, 0.6, 0.35]);

  const layer = "absolute inset-0 transform-3d will-change-transform";

  return (
    <div ref={cardRef} className="ev-card relative" style={{ perspective: "1900px", containerType: "inline-size" }}>
      <motion.div
        className="absolute inset-0 transform-3d"
        style={{ x: sceneX, y: sceneY, rotateX: tiltX, rotateZ: tiltZ, scale: sceneScale }}
      >
        {/* ground shadow */}
        <motion.div
          aria-hidden="true"
          className="absolute inset-[4%] rounded-[22px] bg-black blur-2xl"
          style={{ opacity: shadowOpacity, z: -40 }}
        />

        {/* 4 — envelope body (the base everything returns to) */}
        <div className={layer}>
          <div className="absolute inset-0 overflow-hidden rounded-[18px] shadow-[0_30px_60px_-20px_rgb(0_0_0/0.6)]">
            {/* eslint-disable-next-line @next/next/no-img-element -- static vector art */}
            <img src={SCENE_URLS.envelopeBody} alt="" className="h-full w-full object-cover select-none" draggable={false} />
            <div className="absolute inset-x-0 bottom-[11%] text-center">
              <p className="font-script emboss-text text-[11cqw] leading-tight">
                <T k="youAreInvited" />
              </p>
            </div>
          </div>
          <PartLabel tiltX={tiltX} tiltZ={tiltZ} opacity={bodyLabel} text={COPY.parts.body} top="80%" />
        </div>

        {/* 3 — invitation card, tucked inside the envelope */}
        <motion.div className={layer} style={{ y: cardYPct, z: cardZ }}>
          <div className="absolute inset-x-[7%] top-[5%] h-[60%] overflow-hidden rounded-[10px] border border-gold-light bg-paper shadow-[0_18px_40px_-16px_rgb(0_0_0/0.55)]">
            <div className="absolute inset-[4cqw] rounded-[6px] border border-gold-light/70" />
            <div className="relative flex h-full flex-col items-center justify-center px-[6cqw] text-center">
              <span className="font-display text-[3.6cqw] tracking-[0.3em] text-muted uppercase">
                <T v={data.occasionTitle ?? { en: "Wedding Invitation", ur: "دعوتِ شادی" }} />
              </span>
              <span className="mt-[3cqw] font-script text-shimmer text-[13cqw] leading-tight">
                <T v={namesInOrder(data)[0]} />
              </span>
              <span className="font-script text-[7cqw] leading-none text-gold-deep">
                <T k="and" />
              </span>
              <span className="font-script text-shimmer text-[13cqw] leading-tight">
                <T v={namesInOrder(data)[1]} />
              </span>
              <span className="mt-[3cqw] font-display text-[3.8cqw] tracking-[0.25em] text-muted">
                <T v={data.mainDateLabel} />
              </span>
            </div>
          </div>
          <PartLabel tiltX={tiltX} tiltZ={tiltZ} opacity={cardLabel} text={COPY.parts.card} top="52%" />
        </motion.div>

        {/* 2 — flap */}
        <motion.div className={layer} style={{ z: flapZ }}>
          <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[18px]">
            {/* eslint-disable-next-line @next/next/no-img-element -- static vector art */}
            <img src={SCENE_URLS.envelopeFlap} alt="" className="h-full w-full object-cover select-none" draggable={false} />
          </div>
          <PartLabel tiltX={tiltX} tiltZ={tiltZ} opacity={flapLabel} text={COPY.parts.flap} top="47%" />
        </motion.div>

        {/* 1 — wax seal on the flap's point */}
        <motion.div className={layer} style={{ z: sealZ }}>
          <motion.div
            className="absolute -translate-x-1/2 -translate-y-1/2"
            style={{ left: "50%", top: `${(V_Y / ENV_H) * 100}%`, width: "31%", aspectRatio: "1", scale: sealScale, rotate: sealSpin }}
          >
            <WaxSeal monogram={data.monogram} idPrefix="ev-seal" />
          </motion.div>
          {/* label anchored at the seal's top edge (seal is 31% wide, so its radius is 15.5% of the width) */}
          <div
            className="absolute size-0 transform-3d"
            style={{ insetInlineStart: "65.5%", top: `${(V_Y / ENV_H) * 100 - (15.5 * ENV_W) / ENV_H}%` }}
          >
            <PartLabel tiltX={tiltX} tiltZ={tiltZ} opacity={sealLabel} text={COPY.parts.seal} sub={data.monogram} />
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}

function StepCaption({ progress }: { progress: MotionValue<number> }) {
  const [step, setStep] = useState(0);
  useMotionValueEvent(progress, "change", (v) => {
    let i = 0;
    COPY.steps.forEach((s, idx) => {
      if (v >= s.at) i = idx;
    });
    setStep(i);
  });
  return (
    <div className="flex flex-col items-center gap-3">
      <p className="min-h-[1.6em] font-display text-[clamp(1rem,3.2vw,1.35rem)] tracking-[0.18em] text-gold-light" aria-live="polite">
        <T v={COPY.steps[step].text} />
      </p>
      <ol className="flex gap-2" aria-hidden="true">
        {COPY.steps.map((s, i) => (
          <li
            key={s.at}
            className={`h-1.5 rounded-full transition-all duration-500 ${i === step ? "w-6 bg-gold-light" : "w-1.5 bg-gold-light/35"}`}
          />
        ))}
      </ol>
    </div>
  );
}

function Exploded({ data }: { data: InvitationData }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  // light smoothing so wheel steps glide instead of jumping
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.35, restDelta: 0.0005 });
  const hintOpacity = useTransform(scrollYProgress, [0, 0.05], [1, 0]);
  const endOpacity = useTransform(scrollYProgress, [0.93, 1], [0, 1]);
  const endPointer = useTransform(endOpacity, (o) => (o > 0.5 ? "auto" : "none"));

  return (
    <main
      className="relative min-h-svh text-[#efe3c8]"
      style={{ background: "radial-gradient(ellipse at 50% 35%, #3a2a20 0%, #241812 55%, #140c08 100%)" }}
    >
      <LanguageToggle />

      {/* tall track; the stage sticks while the animation plays */}
      <div ref={ref} className="relative h-[520svh]">
        <div className="sticky top-0 flex h-svh flex-col items-center justify-between overflow-hidden px-5 pt-14 pb-8">
          <header className="text-center">
            <h1 className="font-script text-shimmer text-[clamp(2.2rem,8vw,3.6rem)] leading-tight">
              <T v={COPY.title} />
            </h1>
            <motion.p style={{ opacity: hintOpacity }} className="mx-auto mt-1 max-w-[34ch] text-sm text-[#d9c9a8]/80">
              <T v={COPY.intro} />
            </motion.p>
          </header>

          <div className="ev-stage flex flex-1 items-center justify-center">
            <Scene data={data} progress={progress} />
          </div>

          <div className="flex flex-col items-center">
            <StepCaption progress={progress} />
            <div className="mt-3 grid min-h-16 place-items-center">
            <motion.div
              style={{ opacity: hintOpacity }}
              className="flex flex-col items-center gap-1 text-[0.7rem] tracking-[0.3em] text-[#d9c9a8]/70 uppercase [grid-area:1/1]"
              aria-hidden="true"
            >
              <T v={COPY.scroll} />
              <motion.span
                className="block h-6 w-px bg-gradient-to-b from-gold-light to-transparent"
                animate={{ scaleY: [0.4, 1, 0.4], opacity: [0.4, 1, 0.4] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
                style={{ originY: 0 }}
              />
            </motion.div>
            <motion.div
              style={{ opacity: endOpacity, pointerEvents: endPointer }}
              className="flex flex-col items-center gap-2 [grid-area:1/1]"
            >
              <Link
                href={`/invite/${data.slug}`}
                className="rounded-full border border-gold-light/70 bg-gold-light/10 px-6 py-2.5 font-display text-sm tracking-[0.15em] text-gold-light backdrop-blur transition-colors hover:bg-gold-light/20"
              >
                <T v={COPY.open} />
              </Link>
              <span className="text-[0.7rem] tracking-[0.2em] text-[#d9c9a8]/60">
                <T v={COPY.again} />
              </span>
            </motion.div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export function ExplodedView({ data }: { data: InvitationData }) {
  return (
    <MotionConfig reducedMotion="user">
      <LangProvider defaultLang={data.defaultLang}>
        <Exploded data={data} />
      </LangProvider>
    </MotionConfig>
  );
}
