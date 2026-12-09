"use client";

import Image from "next/image";
import { namesInOrder } from "@/lib/couple";
import { motion, useReducedMotion, useScroll, useTransform, type Variants } from "motion/react";
import { useRef } from "react";
import { ui } from "@/lib/i18n";
import type { InvitationData } from "@/lib/types";
import { T, useLang } from "./lang";
import { RivieraScene } from "./RivieraScene";

const EASE = [0.16, 1, 0.3, 1] as const;

/** Staggered, unhurried reveal: fade + rise + un-blur. */
const reveal: Variants = {
  hidden: { opacity: 0, y: 18, filter: "blur(8px)" },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { delay: 0.9 + i * 0.28, duration: 1.3, ease: EASE },
  }),
};

export function Hero({ data, started }: { data: InvitationData; started: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { dir, lang } = useLang();
  const ur = lang === "ur";
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const textY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 140]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);
  const state = started ? "show" : "hidden";
  const kicker = data.heroKicker ?? data.occasionTitle ?? ui.defaultOccasion;

  // Names are revealed like ink drawn across the line (start → end, mirrored in RTL).
  const clipFrom = dir === "rtl" ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)";
  const nameCls = `font-script ${ur ? "text-[clamp(2.4rem,11vw,4.4rem)]" : "text-[clamp(2.5rem,11vw,6rem)] leading-[1.15]"}`;

  return (
    <header ref={ref} className="relative isolate flex min-h-svh flex-col items-center overflow-hidden">
      {data.heroImage ? (
        <div className="absolute inset-0 -z-10">
          <Image src={data.heroImage} alt="" fill priority sizes="100vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-[rgb(248_242_230/0.75)] via-[rgb(248_242_230/0.35)] to-transparent" />
        </div>
      ) : (
        <RivieraScene started={started} progress={scrollYProgress} />
      )}

      <motion.div
        className="relative z-10 mx-auto flex w-full max-w-[680px] flex-col items-center px-6 pt-[clamp(6rem,19svh,11rem)] text-center"
        style={{ y: textY, opacity: textOpacity }}
      >
        <motion.p
          custom={0}
          variants={reveal}
          initial="hidden"
          animate={state}
          className="font-arabic text-[clamp(1.05rem,4.6vw,1.5rem)] text-[#8f6c2b]"
          lang="ar"
          dir="rtl"
        >
          بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ
        </motion.p>

        <motion.p
          custom={1}
          variants={reveal}
          initial="hidden"
          animate={state}
          className={`mt-3 text-[#8a7658] ${ur ? "text-[clamp(0.95rem,3.8vw,1.2rem)]" : "font-display text-[clamp(0.72rem,2.9vw,0.95rem)] uppercase tracking-[0.42em]"}`}
        >
          <T v={kicker} />
        </motion.p>

        <motion.h1
          className="mt-2 flex w-full max-w-full flex-wrap items-baseline justify-center gap-x-[0.25em] px-2"
          initial={{ clipPath: clipFrom, opacity: 0 }}
          animate={started ? { clipPath: "inset(0 0% 0 0%)", opacity: 1 } : { clipPath: clipFrom, opacity: 0 }}
          transition={{ delay: 1.5, duration: 2, ease: [0.45, 0, 0.2, 1] }}
        >
          <span className={nameCls}>
            <T
              v={namesInOrder(data)[0]}
              className={`text-gold-rich ${ur ? "!leading-[1.6]" : ""}`}
            />
          </span>
          <span
            className={`mx-[0.12em] text-[#a8833f] ${ur ? "font-arabic text-[clamp(1.4rem,6vw,2.2rem)]" : "font-script text-[clamp(1.8rem,8vw,3.4rem)]"}`}
            aria-hidden="true"
          >
            <T k="and" className={ur ? "font-arabic !leading-none" : undefined} />
          </span>
          <span className={nameCls}>
            <T
              v={namesInOrder(data)[1]}
              className={`text-gold-rich ${ur ? "!leading-[1.6]" : ""}`}
            />
          </span>
        </motion.h1>

        {/* divider: rules grow out from a gold diamond */}
        <div className="mt-3 flex items-center gap-3" aria-hidden="true">
          <motion.span
            className="block h-px w-[min(18vw,96px)] origin-right bg-gradient-to-r from-transparent to-[#a8833f]"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: started ? 1 : 0 }}
            transition={{ delay: 2.6, duration: 1.2, ease: EASE }}
          />
          <motion.span
            className="block h-2 w-2 rotate-45 bg-[#c2a165]"
            initial={{ scale: 0, opacity: 0 }}
            animate={started ? { scale: 1, opacity: 1 } : { scale: 0, opacity: 0 }}
            transition={{ delay: 2.4, duration: 0.8, ease: EASE }}
          />
          <motion.span
            className="block h-px w-[min(18vw,96px)] origin-left bg-gradient-to-l from-transparent to-[#a8833f]"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: started ? 1 : 0 }}
            transition={{ delay: 2.6, duration: 1.2, ease: EASE }}
          />
        </div>

        <motion.p
          custom={6}
          variants={reveal}
          initial="hidden"
          animate={state}
          className={`mt-4 text-[#6b5a42] ${ur ? "text-[clamp(1rem,4vw,1.25rem)]" : "font-display text-[clamp(0.85rem,3.4vw,1.1rem)] tracking-[0.32em]"}`}
        >
          <T v={data.mainDateLabel} />
        </motion.p>

        <motion.div
          custom={7}
          variants={reveal}
          initial="hidden"
          animate={state}
          className={`mt-4 max-w-[30rem] text-[#7a6850] ${ur ? "text-[0.92rem]" : "text-[0.9rem] leading-relaxed"}`}
        >
          <T v={data.hostsLine} block />
        </motion.div>
      </motion.div>

      <motion.a
        href="#countdown"
        className="absolute bottom-5 start-1/2 z-10 flex min-h-11 -translate-x-1/2 items-center gap-2 rounded-full border border-gold-light/80 bg-paper/80 px-4 py-2 text-xs uppercase tracking-[0.25em] text-ink backdrop-blur-sm rtl:translate-x-1/2"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: started ? 1 : 0, y: started ? 0 : 10 }}
        transition={{ delay: 3.4, duration: 0.8, ease: EASE }}
      >
        <span aria-hidden="true" className="relative flex h-6 w-4 justify-center rounded-full border border-gold-deep">
          <span className="mouse-wheel mt-1 h-1.5 w-0.5 rounded-full bg-gold-deep" />
        </span>
        <T k="scroll" />
      </motion.a>
    </header>
  );
}
