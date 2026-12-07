"use client";

import { motion } from "motion/react";
import { namesInOrder } from "@/lib/couple";
import type { InvitationData } from "@/lib/types";
import { T } from "./lang";
import { DiamondOrnament } from "./SectionTitle";

export function Footer({ data }: { data: InvitationData }) {
  return (
    <footer className="mx-auto max-w-[780px] px-5 pt-10 pb-14 text-center">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
      >
        <DiamondOrnament />
        <p className="mt-6 font-script text-shimmer text-[3rem] leading-tight">
          <T v={namesInOrder(data)[0]} /> <T k="and" /> <T v={namesInOrder(data)[1]} />
        </p>
        <p className="mt-3 text-[var(--text-muted)]">
          <T v={data.family} />
        </p>
        <p className="mt-10 text-xs uppercase tracking-[0.25em] text-[var(--text-muted)]/80">
          <T k="madeWith" />
        </p>
      </motion.div>
    </footer>
  );
}
