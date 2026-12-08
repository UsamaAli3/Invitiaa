"use client";

import dynamic from "next/dynamic";
import { AnimatePresence, MotionConfig } from "motion/react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { rivieraUrlsForViewport } from "@/lib/scene-urls";
import type { InvitationData } from "@/lib/types";
import { MusicToggle, ScrollProgress } from "./Chrome";
import { Envelope } from "./Envelope";
import { LangProvider } from "./lang";
import { LanguageToggle } from "./LanguageToggle";

/*
 * Loading strategy: the guest first sees only the envelope, and it cannot be opened
 * without JavaScript, so nothing behind it is server-rendered or hydrated on load.
 * The page's code and the garden art are prefetched while the browser is idle,
 * then mounted the moment the seal is tapped. The hero is needed ~1.5s later.
 */
const loadHero = () => import("./Hero");
const loadCountdown = () => import("./Countdown");
const loadEvents = () => import("./EventsTimeline");
const loadRsvp = () => import("./RsvpForm");
const loadFooter = () => import("./Footer");

const Hero = dynamic(() => loadHero().then((m) => m.Hero), { ssr: false });
const Countdown = dynamic(() => loadCountdown().then((m) => m.Countdown), { ssr: false });
const EventsTimeline = dynamic(() => loadEvents().then((m) => m.EventsTimeline), { ssr: false });
const RsvpForm = dynamic(() => loadRsvp().then((m) => m.RsvpForm), { ssr: false });
const Footer = dynamic(() => loadFooter().then((m) => m.Footer), { ssr: false });

function prefetchContent(heroImage?: string) {
  void Promise.all([loadHero(), loadCountdown(), loadEvents(), loadRsvp(), loadFooter()]).catch(() => {});
  for (const src of heroImage ? [heroImage] : rivieraUrlsForViewport()) {
    const img = new Image();
    img.decoding = "async";
    img.src = src;
  }
}

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

function Invitation({ data }: { data: InvitationData }) {
  const [sealed, setSealed] = useState(true);
  const [contentMounted, setContentMounted] = useState(false);
  const [heroStarted, setHeroStarted] = useState(false);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const audioRef = useRef<HTMLAudioElement>(null);
  const musicSrc = data.musicUrl ?? "/music/Beauty(chosic.com).mp3";

  const startMusic = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    void audio.play().catch((error: unknown) => {
      setMusicPlaying(false);
      console.warn("Background music could not start", error);
    });
  }, []);

  const toggleMusic = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) startMusic();
    else audio.pause();
  }, [startMusic]);

  // Lock page scroll while the envelope is shown.
  useIsoLayoutEffect(() => {
    const el = document.documentElement;
    if (sealed) {
      el.style.overflow = "hidden";
      window.scrollTo(0, 0);
    } else {
      el.style.overflow = "";
    }
    return () => {
      el.style.overflow = "";
    };
  }, [sealed]);

  // Prefetch (download only) once the envelope has settled.
  useEffect(() => {
    const ric = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 1200));
    const cancel = window.cancelIdleCallback ?? window.clearTimeout;
    const id = ric(() => prefetchContent(data.heroImage), { timeout: 3000 });
    return () => cancel(id);
  }, [data.heroImage]);

  useEffect(
    () => () => {
      window.clearTimeout(timer.current);
      audioRef.current?.pause();
    },
    [],
  );

  const onOpenStart = useCallback(() => {
    setContentMounted(true);
    startMusic();
    // The Bismillah font isn't needed until the hero shows; fetch it now.
    const amiri = getComputedStyle(document.documentElement).getPropertyValue("--font-amiri").trim();
    if (amiri && document.fonts) document.fonts.load(`16px ${amiri}`, "بسم").catch(() => {});
    // Start drawing the arch while the envelope cover fades out.
    timer.current = window.setTimeout(() => setHeroStarted(true), 1450);
  }, [startMusic]);
  const onOpened = useCallback(() => {
    setSealed(false);
    setHeroStarted(true);
  }, []);

  return (
    <div className="bs-root relative overflow-x-clip">
      <audio
        ref={audioRef}
        src={musicSrc}
        loop
        preload="none"
        onPlay={() => setMusicPlaying(true)}
        onPause={() => setMusicPlaying(false)}
      />
      <ScrollProgress />
      <LanguageToggle />
      <AnimatePresence>
        {sealed && <Envelope key="envelope" data={data} onOpenStart={onOpenStart} onOpened={onOpened} />}
      </AnimatePresence>

      {contentMounted && (
        <div
          aria-hidden={sealed || undefined}
          inert={sealed || undefined}
          style={{ visibility: sealed && !heroStarted ? "hidden" : undefined }}
        >
          <Hero data={data} started={heroStarted} />
          <main>
            <Countdown data={data} />
            <EventsTimeline data={data} />
            <RsvpForm data={data} />
          </main>
          <Footer data={data} />
        </div>
      )}

      <MusicToggle visible={!sealed} playing={musicPlaying} onToggle={toggleMusic} />
    </div>
  );
}

/** "Blossom Seal" invitation template. Everything it shows comes from `data`. */
export function BlossomSeal({ data }: { data: InvitationData }) {
  return (
    <MotionConfig reducedMotion="user">
      <LangProvider defaultLang={data.defaultLang}>
        <Invitation data={data} />
      </LangProvider>
    </MotionConfig>
  );
}
