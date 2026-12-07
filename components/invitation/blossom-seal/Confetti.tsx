"use client";

import { motion } from "motion/react";
import { useMemo } from "react";
import { seededRandom } from "@/lib/seeded-random";

const COLORS = ["#c2a165", "#e6d3a3", "#fbf7ef", "#a8833f", "#f3e4b8"];

/** One-shot confetti burst in gold / champagne / ivory. Re-key it to fire again. */
export function Confetti({ seed = 1, count = 40 }: { seed?: number; count?: number }) {
  const pieces = useMemo(() => {
    const rand = seededRandom(seed * 7919);
    return Array.from({ length: count }, () => {
      const angle = rand() * Math.PI * 2;
      const dist = 70 + rand() * 130;
      return {
        x: Math.cos(angle) * dist,
        up: -40 - rand() * 110,
        fall: 120 + rand() * 120,
        rot: (rand() - 0.5) * 720,
        w: 5 + rand() * 5,
        h: 8 + rand() * 8,
        round: rand() < 0.35,
        color: COLORS[Math.floor(rand() * COLORS.length)],
        dur: 1.6 + rand() * 0.9,
        delay: rand() * 0.12,
      };
    });
  }, [seed, count]);

  return (
    <div className="pointer-events-none absolute inset-x-0 top-16 flex justify-center" aria-hidden="true">
      {pieces.map((p, i) => (
        <motion.span
          key={i}
          className="absolute block"
          style={{
            width: p.w,
            height: p.round ? p.w : p.h,
            background: p.color,
            borderRadius: p.round ? "50%" : 2,
            border: p.color === "#fbf7ef" ? "1px solid #e6d3a3" : undefined,
          }}
          initial={{ x: 0, y: 0, rotate: 0, opacity: 1, scale: 0.6 }}
          animate={{
            x: [0, p.x * 0.8, p.x],
            y: [0, p.up, p.fall],
            rotate: p.rot,
            opacity: [1, 1, 0],
            scale: 1,
          }}
          transition={{ duration: p.dur, delay: p.delay, ease: "easeOut", times: [0, 0.35, 1] }}
        />
      ))}
    </div>
  );
}
