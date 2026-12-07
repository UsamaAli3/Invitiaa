"use client";

import { AnimatePresence, motion } from "motion/react";
import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { localizeDigits, ui, type UiKey } from "@/lib/i18n";
import type { Lang, Localized } from "@/lib/types";

const STORAGE_KEY = "invitea:lang";

interface LangCtx {
  lang: Lang;
  dir: "ltr" | "rtl";
  setLang: (l: Lang) => void;
  /** Pick the current language from a Localized value */
  t: (v: Localized) => string;
  /** Fixed UI string */
  u: (k: UiKey) => string;
  num: (v: string | number) => string;
}

const Ctx = createContext<LangCtx | null>(null);

function readPreferredLang(): Lang | null {
  const fromBoot = document.documentElement.getAttribute("data-lang-pref");
  if (fromBoot === "en" || fromBoot === "ur") return fromBoot;
  return null;
}

function applyToDocument(lang: Lang) {
  const d = document.documentElement;
  d.lang = lang;
  d.dir = lang === "ur" ? "rtl" : "ltr";
}

export function LangProvider({ defaultLang, children }: { defaultLang: Lang; children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(defaultLang);

  // Runs before paint after hydration: pick up the language the boot script chose.
  useLayoutEffect(() => {
    const pref = readPreferredLang() ?? defaultLang;
    applyToDocument(pref);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sync with pre-hydration choice
    if (pref !== defaultLang) setLangState(pref);
    document.documentElement.removeAttribute("data-lang-pending");
  }, [defaultLang]);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    applyToDocument(l);
    try {
      localStorage.setItem(STORAGE_KEY, l);
    } catch {
      /* private mode */
    }
  }, []);

  const value = useMemo<LangCtx>(
    () => ({
      lang,
      dir: lang === "ur" ? "rtl" : "ltr",
      setLang,
      t: (v) => v[lang],
      u: (k) => ui[k][lang],
      num: (v) => localizeDigits(v, lang),
    }),
    [lang, setLang],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useLang() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useLang must be used inside <LangProvider>");
  return c;
}

const MOTION_TAGS = { span: motion.span, p: motion.p, div: motion.div } as const;
type TextTag = keyof typeof MOTION_TAGS;

const fade = {
  initial: { opacity: 0, y: 6, filter: "blur(4px)" },
  animate: { opacity: 1, y: 0, filter: "blur(0px)" },
  exit: { opacity: 0, y: -6, filter: "blur(4px)" },
};

/**
 * Cross-fading localized text. Only the text node is keyed by language, so the
 * surrounding page (and any form state) never re-mounts.
 */
export function T({
  v,
  k,
  children,
  as = "span",
  block = false,
  className,
}: {
  v?: Localized;
  k?: UiKey;
  /** Render-prop for computed strings */
  children?: (lang: Lang) => ReactNode;
  as?: TextTag;
  block?: boolean;
  className?: string;
}) {
  const { lang } = useLang();
  const content = children ? children(lang) : v ? v[lang] : k ? ui[k][lang] : null;
  const MotionTag = MOTION_TAGS[as];
  return (
    <AnimatePresence mode="wait" initial={false}>
      <MotionTag
        key={lang}
        lang={lang}
        className={className}
        style={{ display: block ? "block" : "inline-block" }}
        variants={fade}
        initial="initial"
        animate="animate"
        exit="exit"
        transition={{ duration: 0.22, ease: "easeOut" }}
      >
        {content}
      </MotionTag>
    </AnimatePresence>
  );
}
