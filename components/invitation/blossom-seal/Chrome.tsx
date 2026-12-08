"use client";

import { AnimatePresence, motion, useScroll } from "motion/react";
import { useLang } from "./lang";

/** Thin gold reading-progress bar; grows from the start edge (flips in RTL). */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const { dir } = useLang();
  return (
    <motion.div
      aria-hidden="true"
      className="fixed inset-x-0 top-0 z-[65] h-[3px] bg-gradient-to-r from-gold-light via-gold to-gold-deep rtl:bg-gradient-to-l"
      style={{ scaleX: scrollYProgress, transformOrigin: dir === "rtl" ? "100% 50%" : "0% 50%" }}
    />
  );
}

/** Bottom-corner playback control for the invitation's looping background music. */
export function MusicToggle({
  visible,
  playing,
  onToggle,
}: {
  visible: boolean;
  playing: boolean;
  onToggle: () => void;
}) {
  const { u } = useLang();

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          onClick={onToggle}
          aria-pressed={playing}
          aria-label={playing ? u("pauseMusic") : u("playMusic")}
          className="glass fixed bottom-4 end-4 z-[55] flex h-12 w-12 items-center justify-center rounded-full text-gold-deep"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          whileTap={{ scale: 0.92 }}
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M11 5 6 9H3v6h3l5 4V5Z" />
            {playing ? (
              <>
                <path d="M15.5 8.5a5 5 0 0 1 0 7" />
                <path d="M19 5a10 10 0 0 1 0 14" />
              </>
            ) : (
              <path d="m16 9 5 6m0-6-5 6" />
            )}
          </svg>
        </motion.button>
      )}
    </AnimatePresence>
  );
}
