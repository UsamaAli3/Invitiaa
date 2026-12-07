"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState, useSyncExternalStore } from "react";
import type { UiKey } from "@/lib/i18n";
import type { InvitationData } from "@/lib/types";
import { T, useLang } from "./lang";
import { SectionTitle } from "./SectionTitle";

type Parts = { days: number; hours: number; minutes: number; seconds: number };

function partsUntil(target: number): Parts | null {
  const diff = target - Date.now();
  if (diff <= 0) return null;
  const s = Math.floor(diff / 1000);
  return {
    days: Math.floor(s / 86400),
    hours: Math.floor((s % 86400) / 3600),
    minutes: Math.floor((s % 3600) / 60),
    seconds: s % 60,
  };
}

const subscribeNoop = () => () => {};
/** true only on the client after hydration — avoids rendering time-dependent markup on the server */
function useMounted() {
  return useSyncExternalStore(subscribeNoop, () => true, () => false);
}

function RollingDigit({ char }: { char: string }) {
  return (
    <span className="relative inline-flex h-[1.15em] w-[0.62em] justify-center overflow-hidden">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={char}
          className="absolute inset-0 flex items-center justify-center"
          initial={{ y: "-100%", opacity: 0 }}
          animate={{ y: "0%", opacity: 1 }}
          exit={{ y: "100%", opacity: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          {char}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

const CELLS: { key: keyof Parts; label: UiKey }[] = [
  { key: "days", label: "days" },
  { key: "hours", label: "hours" },
  { key: "minutes", label: "minutes" },
  { key: "seconds", label: "seconds" },
];

export function Countdown({ data }: { data: InvitationData }) {
  const { num, u, dir } = useLang();
  const mounted = useMounted();
  const target = Date.parse(data.countdownTarget);
  const [parts, setParts] = useState<Parts | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const tick = () => {
      const p = partsUntil(target);
      setParts(p);
      setDone(p === null && !Number.isNaN(target));
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [target]);

  return (
    <section id="countdown" aria-labelledby="countdown-title" className="mx-auto max-w-[780px] scroll-mt-6 px-5 py-20">
      <SectionTitle id="countdown-title">
        <T v={data.countdownLabel} />
      </SectionTitle>

      {done ? (
        <p className="text-center font-display text-xl text-[var(--heading-gold)]">
          <T k="countdownDone" />
        </p>
      ) : (
        <div
          className="grid grid-cols-4 gap-2.5 sm:gap-4"
          role="timer"
          aria-live="off"
          aria-label={
            parts ? `${num(parts.days)} ${u("days")}, ${num(parts.hours)} ${u("hours")}` : undefined
          }
        >
          {CELLS.map((c, i) => {
            const value = parts ? parts[c.key] : 0;
            const text = num(String(value).padStart(2, "0"));
            return (
              <motion.div
                key={c.key}
                className="glass flex aspect-[4/5] flex-col items-center justify-center rounded-[18px] px-1 sm:aspect-square"
                initial={{ opacity: 0, y: 24, scale: 0.96 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ delay: i * 0.1, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                whileHover={{ y: -4 }}
              >
                <span
                  className="font-display flex text-[2rem] leading-none text-[var(--heading-gold)] tabular-nums sm:text-5xl"
                  dir="ltr"
                  aria-hidden="true"
                >
                  {mounted && parts
                    ? text.split("").map((ch, idx) => <RollingDigit key={idx} char={ch} />)
                    : <span className="opacity-30">{num("00")}</span>}
                </span>
                <span className="mt-2 text-[0.7rem] uppercase tracking-[0.18em] text-[var(--text-muted)] sm:text-xs" dir={dir}>
                  <T k={c.label} />
                </span>
              </motion.div>
            );
          })}
        </div>
      )}

      <motion.div
        className="mx-auto mt-12 max-w-[34rem] text-center text-[1.02rem] leading-relaxed text-[var(--text)]"
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.8 }}
      >
        <T v={data.inviteText} block as="p" />
      </motion.div>
    </section>
  );
}
