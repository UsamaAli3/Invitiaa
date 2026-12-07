"use client";

import { AnimatePresence, motion } from "motion/react";
import { namesInOrder } from "@/lib/couple";
import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { fmt } from "@/lib/i18n";
import { isValidPhone } from "@/lib/phone";
import type { InvitationData } from "@/lib/types";
import { Confetti } from "./Confetti";
import { T, useLang } from "./lang";
import { SectionTitle } from "./SectionTitle";

interface Reply {
  name: string;
  phone: string;
  attending: boolean;
  events: string[];
  message: string;
}
type Errors = Partial<Record<"name" | "phone" | "events" | "submit" | "alreadySubmitted", true>>;

const storageKey = (slug: string) => `invitea:rsvp:${slug}`;

const inputCls =
  "block w-full min-h-12 rounded-xl border border-[var(--glass-border)] bg-[var(--field-bg)] px-4 py-3 text-[16px] text-[var(--text)] placeholder:text-[var(--text-muted)]/70 outline-none transition-shadow focus:border-gold focus:shadow-[0_0_0_3px_rgb(194_161_101/0.25)]";

function FieldError({ show, children, shake }: { show?: boolean; children: ReactNode; shake: number }) {
  return (
    <AnimatePresence initial={false}>
      {show && (
        <motion.p
          key={shake}
          role="alert"
          className="mt-1.5 text-sm text-[#b0573f] dark:text-[#f0a48c]"
          initial={{ opacity: 0, x: 0 }}
          animate={{ opacity: 1, x: [0, -7, 7, -4, 4, 0] }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
        >
          {children}
        </motion.p>
      )}
    </AnimatePresence>
  );
}

function Tick({ on }: { on: boolean }) {
  return (
    <span
      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
        on ? "border-gold-deep bg-gold-deep" : "border-gold"
      }`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 16 16" className="h-3 w-3">
        <motion.path
          d="M3.5 8.5 L6.8 11.5 L12.5 4.8"
          fill="none"
          stroke="#fbf7ef"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={false}
          animate={{ pathLength: on ? 1 : 0, opacity: on ? 1 : 0 }}
          transition={{ duration: 0.3 }}
        />
      </svg>
    </span>
  );
}

function DrawnCheck() {
  return (
    <svg viewBox="0 0 64 64" className="mx-auto h-16 w-16" aria-hidden="true">
      <motion.circle
        cx="32"
        cy="32"
        r="29"
        fill="none"
        stroke="#c2a165"
        strokeWidth="2"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.7, ease: "easeInOut" }}
      />
      <motion.path
        d="M20 33 L28.5 41 L44 24"
        fill="none"
        stroke="#a8833f"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ delay: 0.55, duration: 0.45, ease: "easeOut" }}
      />
    </svg>
  );
}

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.7.3-.2.3-.9.9-.9 2.2s.9 2.5 1 2.7c.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.2-.3-.3-.6-.4Z" />
    </svg>
  );
}

export function RsvpForm({ data }: { data: InvitationData }) {
  const { lang, t, u } = useLang();
  const uid = useId();
  const allIds = data.events.map((e) => e.id);

  const [reply, setReply] = useState<Reply>({
    name: "",
    phone: "",
    attending: true,
    events: allIds,
    message: "",
  });
  const [errors, setErrors] = useState<Errors>({});
  const [shake, setShake] = useState(0);
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const [burst, setBurst] = useState(0);
  const nameRef = useRef<HTMLInputElement>(null);

  // A returning guest sees their saved answer.
  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey(data.slug));
      if (saved) {
        const parsed = JSON.parse(saved) as Reply;
        /* eslint-disable react-hooks/set-state-in-effect -- hydrate from localStorage after mount */
        setReply({ ...parsed, events: parsed.events.filter((id) => allIds.includes(id)) });
        setStatus("done");
        /* eslint-enable react-hooks/set-state-in-effect */
      }
    } catch {
      /* ignore */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data.slug]);

  const update = <K extends keyof Reply>(k: K, v: Reply[K]) => {
    setReply((r) => ({ ...r, [k]: v }));
    if (k === "name" || k === "phone" || k === "events") {
      setErrors((e) => ({ ...e, [k]: undefined, submit: undefined, alreadySubmitted: undefined }));
    }
  };

  const toggleEvent = (id: string) =>
    update("events", reply.events.includes(id) ? reply.events.filter((x) => x !== id) : [...reply.events, id]);

  const validate = (): Errors => {
    const e: Errors = {};
    if (!reply.name.trim()) e.name = true;
    const phone = reply.phone.trim();
    if (phone && !isValidPhone(phone)) e.phone = true;
    if (reply.attending && reply.events.length === 0) e.events = true;
    return e;
  };

  const onSubmit = async (ev: FormEvent) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) {
      setShake((s) => s + 1);
      if (e.name) nameRef.current?.focus();
      return;
    }
    setStatus("sending");
    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: data.slug,
          ...reply,
          name: reply.name.trim(),
          events: reply.attending ? reply.events : [],
          lang,
        }),
      });
      if (res.status === 409) {
        setStatus("idle");
        setErrors({ alreadySubmitted: true });
        setShake((s) => s + 1);
        return;
      }
      if (!res.ok) {
        let serverError = "";
        try {
          const payload = (await res.json()) as { error?: string };
          serverError = payload.error ?? "";
        } catch {
          /* ignore non-JSON response */
        }
        throw new Error(serverError || `Request failed (${res.status})`);
      }
      try {
        localStorage.setItem(storageKey(data.slug), JSON.stringify(reply));
      } catch {
        /* ignore */
      }
      setStatus("done");
      setBurst((b) => b + 1);
    } catch {
      setStatus("idle");
      setErrors({ submit: true });
      setShake((s) => s + 1);
    }
  };

  const couple = `${t(namesInOrder(data)[0])} ${u("and")} ${t(namesInOrder(data)[1])}`;
  const shareHref = () => {
    if (typeof window === "undefined") return "#";
    const url = `${window.location.origin}${window.location.pathname}${lang === "ur" ? "?lang=ur" : ""}`;
    return `https://wa.me/?text=${encodeURIComponent(`${fmt(u("shareMessage"), { couple })}\n${url}`)}`;
  };

  return (
    <section id="rsvp" aria-labelledby="rsvp-title" className="mx-auto max-w-[780px] px-5 py-16">
      <SectionTitle id="rsvp-title" sub={<T v={data.rsvpDeadline} />}>
        <T k="rsvpTitle" />
      </SectionTitle>

      <motion.div
        className="glass relative mx-auto max-w-[560px] rounded-[22px] p-5 sm:p-8"
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      >
        <AnimatePresence mode="wait" initial={false}>
          {status === "done" ? (
            <motion.div
              key="done"
              className="relative py-4 text-center"
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.35 }}
              aria-live="polite"
            >
              {burst > 0 && <Confetti key={burst} seed={burst} />}
              <DrawnCheck />
              <p className="mt-2 text-xs uppercase tracking-[0.2em] text-[var(--text-muted)]">
                <T k="replySaved" />
              </p>
              <p className="mx-auto mt-4 max-w-[26rem] font-display text-xl leading-relaxed text-[var(--heading-gold)]">
                <T>{() => fmt(u(reply.attending ? "thanksYes" : "thanksNo"), { name: reply.name.trim() })}</T>
              </p>
              <div className="mt-7 flex flex-col items-stretch gap-3 sm:flex-row sm:justify-center">
                <button
                  type="button"
                  onClick={() => {
                    setErrors({});
                    setStatus("idle");
                  }}
                  className="btn-outline inline-flex min-h-12 items-center justify-center rounded-full px-6"
                >
                  <T k="editReply" />
                </button>
                <a
                  href={shareHref()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-gold inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6"
                >
                  <WhatsAppIcon />
                  <T k="shareWhatsApp" />
                </a>
              </div>
            </motion.div>
          ) : (
            <motion.form
              key="form"
              noValidate
              onSubmit={onSubmit}
              className="space-y-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
            >
              {/* name */}
              <div>
                <label htmlFor={`${uid}-name`} className="mb-1.5 block text-sm text-[var(--text-muted)]">
                  <T k="fullName" />
                </label>
                <input
                  ref={nameRef}
                  id={`${uid}-name`}
                  name="name"
                  autoComplete="name"
                  required
                  maxLength={120}
                  value={reply.name}
                  onChange={(e) => update("name", e.target.value)}
                  placeholder={u("namePlaceholder")}
                  aria-invalid={errors.name || undefined}
                  aria-describedby={errors.name ? `${uid}-name-err` : undefined}
                  className={inputCls}
                />
                <div id={`${uid}-name-err`}>
                  <FieldError show={errors.name} shake={shake}>
                    <T k="errName" />
                  </FieldError>
                </div>
              </div>

              {/* phone */}
              <div>
                <label htmlFor={`${uid}-phone`} className="mb-1.5 block text-sm text-[var(--text-muted)]">
                  <T k="whatsapp" /> <span className="text-xs opacity-75">(<T k="optional" />)</span>
                </label>
                <input
                  id={`${uid}-phone`}
                  name="phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  dir="ltr"
                  maxLength={24}
                  value={reply.phone}
                  onChange={(e) => update("phone", e.target.value)}
                  placeholder="+971 50 123 4567"
                  aria-invalid={errors.phone || undefined}
                  className={`${inputCls} text-start rtl:text-end`}
                />
                <FieldError show={errors.phone} shake={shake}>
                  <T k="errPhone" />
                </FieldError>
              </div>

              {/* attending */}
              <div>
                <p id={`${uid}-att`} className="mb-2 text-sm text-[var(--text-muted)]">
                  <T k="attending" />
                </p>
                <div
                  role="radiogroup"
                  aria-labelledby={`${uid}-att`}
                  className="grid grid-cols-2 rounded-full border border-[var(--glass-border)] bg-[var(--field-bg)] p-1"
                >
                  {[true, false].map((val) => {
                    const active = reply.attending === val;
                    return (
                      <button
                        key={String(val)}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => update("attending", val)}
                        onKeyDown={(e) => {
                          if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) {
                            e.preventDefault();
                            update("attending", !reply.attending);
                          }
                        }}
                        tabIndex={active ? 0 : -1}
                        className={`relative min-h-11 rounded-full px-3 text-sm transition-colors ${
                          active ? "text-paper" : "text-[var(--text)]"
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId={`${uid}-att-pill`}
                            className="btn-gold absolute inset-0 rounded-full"
                            transition={{ type: "spring", stiffness: 420, damping: 34 }}
                          />
                        )}
                        <span className="relative">
                          <T k={val ? "yes" : "no"} />
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* events, only when attending */}
              <AnimatePresence initial={false}>
                {reply.attending && (
                  <motion.div
                    key="attending-extra"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="space-y-6 pb-1">
                      <fieldset>
                        <legend className="mb-2 text-sm text-[var(--text-muted)]">
                          <T k="whichEvents" />
                        </legend>
                        <div className="flex flex-wrap gap-2.5">
                          {data.events.map((ev) => {
                            const on = reply.events.includes(ev.id);
                            return (
                              <motion.button
                                key={ev.id}
                                type="button"
                                role="checkbox"
                                aria-checked={on}
                                onClick={() => toggleEvent(ev.id)}
                                whileTap={{ scale: 0.96 }}
                                className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm transition-colors ${
                                  on
                                    ? "border-gold bg-gold-light/30 text-[var(--text)]"
                                    : "border-[var(--glass-border)] bg-[var(--field-bg)] text-[var(--text-muted)]"
                                }`}
                              >
                                <Tick on={on} />
                                <T v={ev.name} />
                              </motion.button>
                            );
                          })}
                        </div>
                        <FieldError show={errors.events} shake={shake}>
                          <T k="errEvents" />
                        </FieldError>
                      </fieldset>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* message */}
              <div>
                <label htmlFor={`${uid}-msg`} className="mb-1.5 block text-sm text-[var(--text-muted)]">
                  <T k="message" /> <span className="text-xs opacity-75">(<T k="optional" />)</span>
                </label>
                <textarea
                  id={`${uid}-msg`}
                  name="message"
                  rows={3}
                  maxLength={1000}
                  value={reply.message}
                  onChange={(e) => update("message", e.target.value)}
                  placeholder={u("messagePlaceholder")}
                  className={`${inputCls} resize-y`}
                />
              </div>

              <FieldError show={errors.submit || errors.alreadySubmitted} shake={shake}>
                <T k={errors.alreadySubmitted ? "errAlreadySubmitted" : "errSubmit"} />
              </FieldError>

              <motion.button
                type="submit"
                disabled={status === "sending"}
                whileTap={{ scale: 0.98 }}
                className="btn-gold flex min-h-12 w-full items-center justify-center rounded-full px-6 text-base tracking-wide disabled:opacity-70"
              >
                <T k={status === "sending" ? "sending" : "submit"} />
              </motion.button>
            </motion.form>
          )}
        </AnimatePresence>
      </motion.div>
    </section>
  );
}
