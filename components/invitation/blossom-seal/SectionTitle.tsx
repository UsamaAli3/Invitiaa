"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";

export function DiamondOrnament() {
  return (
    <svg viewBox="0 0 120 14" className="mx-auto h-3.5 w-28 text-gold" aria-hidden="true">
      <path d="M2 7 H48" stroke="currentColor" strokeWidth="0.8" />
      <path d="M72 7 H118" stroke="currentColor" strokeWidth="0.8" />
      <path d="M60 1 L66 7 L60 13 L54 7 Z" fill="none" stroke="currentColor" strokeWidth="1" />
      <path d="M60 4.5 L62.5 7 L60 9.5 L57.5 7 Z" fill="currentColor" />
      <circle cx="49" cy="7" r="1.2" fill="currentColor" />
      <circle cx="71" cy="7" r="1.2" fill="currentColor" />
    </svg>
  );
}

export function SectionTitle({ id, children, sub }: { id?: string; children: ReactNode; sub?: ReactNode }) {
  return (
    <motion.div
      className="mb-8 text-center"
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
      <h2 id={id} className="font-display text-[1.65rem] leading-snug text-[var(--heading-gold)] sm:text-3xl">
        {children}
      </h2>
      <div className="mt-3">
        <DiamondOrnament />
      </div>
      {sub && <p className="mt-3 text-sm text-[var(--text-muted)]">{sub}</p>}
    </motion.div>
  );
}
