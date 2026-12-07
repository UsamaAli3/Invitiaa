"use client";

import { motion } from "motion/react";
import type { Lang } from "@/lib/types";
import { useLang } from "./lang";

const OPTIONS: { lang: Lang; label: string }[] = [
  { lang: "en", label: "English" },
  { lang: "ur", label: "اردو" },
];

const URDU_LABEL_STYLE = {
  fontFamily: 'system-ui, "Segoe UI", Tahoma, "Noto Sans Arabic", sans-serif',
  fontSize: "0.85rem",
  lineHeight: 1,
} as const;

/* Each label keeps its own font whatever the page language (the page-level Urdu rule would otherwise apply). */
const LATIN_LABEL_STYLE = { fontFamily: "var(--font-body)", lineHeight: 1 } as const;

export function LanguageToggle() {
  const { lang, setLang, u } = useLang();
  return (
    <div
      role="group"
      aria-label={u("language")}
      className="fixed top-2.5 end-2.5 z-[70] flex rounded-full border border-gold-light/70 bg-paper/80 p-0.5 shadow-[0_6px_20px_-10px_rgb(74_58_38/0.5)] backdrop-blur-md"
    >
      {OPTIONS.map((o) => {
        const active = o.lang === lang;
        return (
          <button
            key={o.lang}
            type="button"
            aria-pressed={active}
            onClick={() => setLang(o.lang)}
            style={LATIN_LABEL_STYLE}
            className={`relative inline-flex h-7 min-w-[3.25rem] items-center justify-center rounded-full px-2.5 text-[11px] transition-colors after:absolute after:-inset-y-2.5 after:inset-x-0 after:content-[""] ${
              active ? "text-paper" : "text-ink hover:text-gold-deep"
            } ${o.lang === "ur" ? "" : "tracking-wide"}`}
          >
            {active && (
              <motion.span
                layoutId="lang-pill"
                className="btn-gold absolute inset-0 rounded-full"
                transition={{ type: "spring", stiffness: 420, damping: 34 }}
              />
            )}
            {/* System font for "اردو" so English visitors never download Nastaliq (~240KB) */}
            <span lang={o.lang} className="relative" style={o.lang === "ur" ? URDU_LABEL_STYLE : LATIN_LABEL_STYLE}>
              {o.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
