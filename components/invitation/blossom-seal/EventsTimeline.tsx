"use client";

import { motion, useScroll, useSpring } from "motion/react";
import { useRef } from "react";
import { fmt } from "@/lib/i18n";
import type { InvitationData, InvitationEvent } from "@/lib/types";
import { T, useLang } from "./lang";
import { SectionTitle } from "./SectionTitle";

const mapsUrl = (q: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;

function PinIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </svg>
  );
}

function EventCard({ ev, index }: { ev: InvitationEvent; index: number }) {
  const { dir, t, u } = useLang();
  const fromX = dir === "rtl" ? -48 : 48; // slide in from the end side
  return (
    <li className="relative ps-10 sm:ps-14">
      {/* dot on the rail */}
      <motion.span
        aria-hidden="true"
        className="absolute start-[11px] top-7 h-4 w-4 -translate-x-1/2 rounded-full border-2 border-gold bg-paper shadow-[0_0_0_4px_rgb(230_211_163/0.35)] rtl:translate-x-1/2 sm:start-[19px]"
        initial={{ scale: 0 }}
        whileInView={{ scale: 1 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ type: "spring", stiffness: 500, damping: 18, delay: 0.15 }}
      />
      <motion.article
        className="glass grid gap-4 rounded-[20px] p-5 min-[600px]:grid-cols-[minmax(8.5rem,auto)_1fr] min-[600px]:gap-6 min-[600px]:p-6"
        initial={{ opacity: 0, x: fromX }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.7, delay: index * 0.05, ease: [0.22, 1, 0.36, 1] }}
        whileHover={{ y: -4 }}
      >
        <div className="min-[600px]:border-e min-[600px]:border-[var(--rule)] min-[600px]:pe-5">
          <p className="font-display whitespace-nowrap text-[1.9rem] leading-tight text-[var(--heading-gold)]">
            <T v={ev.timeLabel} />
          </p>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            <T v={ev.dateLabel} />
          </p>
        </div>
        <div>
          <h3 className="font-script text-[2.3rem] leading-tight text-[var(--heading-gold)]">
            <T v={ev.name} />
          </h3>
          {ev.venue && (
            <p className="mt-1 flex items-start gap-2 text-[var(--text)]">
              <span className="mt-1.5 text-gold">
                <PinIcon />
              </span>
              <T v={ev.venue} />
            </p>
          )}
          {ev.note && (
            <p className="mt-3 inline-block rounded-full border border-[var(--glass-border)] bg-gold-light/25 px-3 py-1 text-[0.8rem] text-[var(--text)]">
              <T v={ev.note} />
            </p>
          )}
          {/* no map link until a venue is set */}
          {(ev.mapUrl || ev.mapQuery.trim()) && (
            <div className="mt-4">
              <a
                href={ev.mapUrl || mapsUrl(ev.mapQuery)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={fmt(u("viewOnMapAria"), { venue: t(ev.venue ?? ev.name) })}
                className="btn-outline inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-sm transition-colors hover:bg-gold-light/30"
              >
                <PinIcon />
                <T k="viewOnMap" />
              </a>
            </div>
          )}
        </div>
      </motion.article>
    </li>
  );
}

export function EventsTimeline({ data }: { data: InvitationData }) {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 55%"] });
  const fill = useSpring(scrollYProgress, { stiffness: 120, damping: 28, mass: 0.4 });

  return (
    <section aria-labelledby="events-title" className="mx-auto max-w-[780px] px-5 py-16">
      <SectionTitle id="events-title" sub={<T k="eventsSubtitle" />}>
        <T k="eventsTitle" />
      </SectionTitle>
      <ol ref={ref} className="relative space-y-8">
        {/* rail + growing gold fill */}
        <span aria-hidden="true" className="absolute start-[11px] top-2 bottom-2 w-px bg-[var(--rule)] sm:start-[19px]" />
        <motion.span
          aria-hidden="true"
          className="absolute start-[10px] top-2 bottom-2 w-[3px] origin-top rounded-full bg-gradient-to-b from-gold-light via-gold to-gold-deep sm:start-[18px]"
          style={{ scaleY: fill }}
        />
        {data.events.map((ev, i) => (
          <EventCard key={ev.id} ev={ev} index={i} />
        ))}
      </ol>
    </section>
  );
}
