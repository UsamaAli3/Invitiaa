"use client";

import { AnimatePresence, motion, useScroll } from "motion/react";
import { useEffect, useRef, useState } from "react";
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

/** Background music toggle. Audio only loads/plays after the guest taps it. */
export function MusicToggle({ src, visible }: { src: string; visible: boolean }) {
  const { u } = useLang();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => () => audioRef.current?.pause(), []);

  const toggle = async () => {
    if (!audioRef.current) {
      audioRef.current = new Audio(src);
      audioRef.current.loop = true;
      audioRef.current.volume = 0.6;
    }
    const a = audioRef.current;
    if (playing) {
      a.pause();
      setPlaying(false);
    } else {
      try {
        await a.play();
        setPlaying(true);
      } catch {
        setPlaying(false);
      }
    }
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          onClick={toggle}
          aria-pressed={playing}
          aria-label={playing ? u("pauseMusic") : u("playMusic")}
          className="glass fixed bottom-4 end-4 z-[55] flex h-12 w-12 items-center justify-center rounded-full text-gold-deep"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          whileTap={{ scale: 0.92 }}
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
            <path d="M9 18V5l11-2v13" />
            <circle cx="6.5" cy="18" r="2.5" />
            <circle cx="17.5" cy="16" r="2.5" />
            {!playing && <path d="M3 3l18 18" />}
          </svg>
        </motion.button>
      )}
    </AnimatePresence>
  );
}
